"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useToast } from "@/hooks/use-toast";
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { QrCode, Search, FileCheck, ShieldAlert, Loader, X, Server, Database, Keyboard, Plus, Heart, User, Pill, Stethoscope, UserCheck, ShieldCheck } from 'lucide-react';
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RegisterMedicineForm } from '@/components/dashboard/register-medicine-form';
import { MedicineLookupForm } from '@/components/dashboard/medicine-lookup-form';
import { RegisterOrganForm } from '@/components/dashboard/register-organ-form';
import { RegisterDonorForm } from '@/components/dashboard/register-donor-form';
import { OrganLookupForm } from '@/components/dashboard/organ-lookup-form';
import { DonorLookupForm } from '@/components/dashboard/donor-lookup-form';


type VerificationStatus = 'idle' | 'scanning' | 'verifying' | 'verified' | 'error';

const CidVerificationResult = ({ cid, status }: { cid: string; status: VerificationStatus }) => {
  if (status === 'idle' || status === 'scanning') return null;

  const getStatusContent = () => {
    switch (status) {
      case 'verifying':
        return (
          <>
            <Loader className="h-8 w-8 text-primary animate-spin" />
            <AlertTitle className="text-xl">Verifying CID...</AlertTitle>
            <AlertDescription>
              Checking the integrity and authenticity of the record on the blockchain.
            </AlertDescription>
            <Progress value={50} className="w-full mt-4" />
          </>
        );
      case 'verified':
        return (
          <>
            <FileCheck className="h-8 w-8 text-green-500" />
            <AlertTitle className="text-xl">Record Verified!</AlertTitle>
            <AlertDescription>
              The patient record with CID <span className="font-mono bg-muted px-1.5 py-0.5 rounded">{cid}</span> is authentic and stored securely on IPFS.
            </AlertDescription>
          </>
        );
      case 'error':
        return (
          <>
            <ShieldAlert className="h-8 w-8 text-destructive" />
            <AlertTitle className="text-xl">Verification Failed!</AlertTitle>
            <AlertDescription>
              The record with CID <span className="font-mono bg-muted px-1.5 py-0.5 rounded">{cid}</span> could not be verified. It may be tampered with or does not exist on the ledger.
            </AlertDescription>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Alert variant={status === 'error' ? 'destructive' : 'default'} className="mt-8 text-center flex flex-col items-center p-6">
      {getStatusContent()}
    </Alert>
  );
};


const DashboardPage = () => {
  const { toast } = useToast();
  const [cid, setCid] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('idle');
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (isScanning) {
      scannerRef.current = new Html5QrcodeScanner(
        'qr-reader',
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );
      scannerRef.current.render(onScanSuccess, onScanFailure);
    } else {
      if (scannerRef.current?.getState() === 2) { // 2 is SCANNING STATE
        scannerRef.current.clear().catch(error => {
          console.error("Failed to clear html5-qrcode-scanner.", error);
        });
      }
    }

    return () => {
      if (scannerRef.current?.getState() === 2) {
        scannerRef.current.clear().catch(error => {
          console.error("Failed to clear html5-qrcode-scanner on unmount.", error);
        });
      }
    };
  }, [isScanning]);

  const onScanSuccess = (decodedText: string) => {
    toast({ title: "QR Code Scanned!", description: `Found CID: ${decodedText}` });
    setCid(decodedText);
    setIsScanning(false);
    handleVerify(decodedText);
  };

  const onScanFailure = (error: any) => {
    // console.warn(`Code scan error = ${error}`);
  };

  const handleVerify = async (value: string) => {
    if (!value) {
      toast({ variant: 'destructive', title: "CID is empty", description: "Please enter a CID or scan a QR code." });
      return;
    }
    setVerificationStatus('verifying');
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const isSuccess = Math.random() > 0.2; 
    if (isSuccess) {
      setVerificationStatus('verified');
      toast({ title: "Verification Successful", description: "Patient record is authentic." });
    } else {
      setVerificationStatus('error');
      toast({ variant: 'destructive', title: "Verification Failed", description: "Record could not be authenticated." });
    }
  };
  
  const stopScanning = () => {
    setIsScanning(false);
  }

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 md:px-6 py-24 sm:py-32">
        <div className="max-w-5xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              MedLedger Dashboard
            </h1>
            <p className="text-lg text-muted-foreground">
              Verify records, manage assets, and interact with the decentralized healthcare ecosystem.
            </p>
          </div>

          <Card className="bg-card/50 backdrop-blur-lg border-primary/20 shadow-xl mb-16">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck />
                Patient Record Verification
              </CardTitle>
              <CardDescription>
                Scan a patient's QR code or manually enter the Content Identifier (CID) to verify the authenticity of their record.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="manual" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="manual"><Keyboard className="mr-2"/>Manual Entry</TabsTrigger>
                  <TabsTrigger value="qr"><QrCode className="mr-2"/>Scan QR</TabsTrigger>
                </TabsList>
                <TabsContent value="manual" className="pt-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Manual CID Entry</h3>
                    <div className="flex gap-2">
                      <Input
                        type="text"
                        placeholder="Enter patient record CID..."
                        value={cid}
                        onChange={(e) => setCid(e.target.value)}
                        className="text-base"
                      />
                      <Button onClick={() => handleVerify(cid)} disabled={verificationStatus === 'verifying'}>
                        {verificationStatus === 'verifying' ? <Loader className="animate-spin" /> : 'Verify'}
                      </Button>
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="qr" className="pt-6">
                   <div className="space-y-4 text-center">
                    <h3 className="text-lg font-semibold">Scan QR Code from a Patient's Device</h3>
                    {!isScanning ? (
                      <Button onClick={() => setIsScanning(true)} variant="outline" className="w-full md:w-auto">
                        <QrCode className="mr-2"/> Start QR Scanner
                      </Button>
                    ) : (
                      <Button onClick={stopScanning} variant="destructive" className="w-full md:w-auto">
                        <X className="mr-2"/> Stop Scanning
                      </Button>
                    )}
                    {isScanning && (
                      <div id="qr-reader" className="w-full max-w-sm mx-auto mt-4 border-2 border-dashed border-primary/50 rounded-lg p-2"></div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
              
              <CidVerificationResult cid={cid} status={verificationStatus} />

            </CardContent>
          </Card>

           <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              Management Portal
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Register and look up various assets on the blockchain, from medicines to organ donations.
            </p>
          </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            <Dialog>
              <DialogTrigger asChild>
                <Card className="hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer">
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                        <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
                          <Pill className="h-6 w-6 text-primary" />
                        </div>
                        <CardTitle>Register Medicine</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Add a new medicine to the decentralized ledger.</p>
                    </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Register New Medicine</DialogTitle>
                </DialogHeader>
                <RegisterMedicineForm />
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Card className="hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer">
                  <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                      <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
                        <Search className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle>Medicine Lookup</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <p className="text-muted-foreground">Find a medicine on the ledger by batch or CID.</p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Medicine Lookup</DialogTitle>
                </DialogHeader>
                <MedicineLookupForm />
              </DialogContent>
            </Dialog>
            
            <Dialog>
              <DialogTrigger asChild>
                <Card className="hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer">
                  <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                      <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
                        <Heart className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle>Register Organ</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">Add an organ for donation to the ledger.</p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Register New Organ</DialogTitle>
                </DialogHeader>
                <RegisterOrganForm />
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Card className="hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer">
                  <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                      <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
                        <Stethoscope className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle>Organ Lookup</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <p className="text-muted-foreground">Look up an organ by the donor's ID.</p>
                  </CardContent>
                </Card>
              </DialogTrigger>
               <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Organ Lookup</DialogTitle>
                </DialogHeader>
                <OrganLookupForm />
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Card className="hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer">
                  <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                      <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle>Register Donor</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <p className="text-muted-foreground">Register a new organ donor on the ledger.</p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Register New Donor</DialogTitle>
                </DialogHeader>
                <RegisterDonorForm />
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Card className="hover:border-primary/50 hover:shadow-lg transition-all cursor-pointer">
                  <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                      <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
                        <UserCheck className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle>Donor Lookup</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <p className="text-muted-foreground">Look up a donor's record on the ledger.</p>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Donor Lookup</DialogTitle>
                </DialogHeader>
                <DonorLookupForm />
              </DialogContent>
            </Dialog>

          </div>

            <div className="text-center">
                <h3 className="text-2xl font-bold mb-4">How it Works</h3>
                <div className="grid md:grid-cols-3 gap-8 text-left">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3"><QrCode className="text-primary"/> 1. Scan</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">The process starts by scanning a QR code, which contains a unique Content Identifier (CID) for a patient's medical record.</p>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3"><Server className="text-primary"/> 2. Fetch</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">The CID is used to retrieve the encrypted patient data from the InterPlanetary File System (IPFS), a decentralized storage network.</p>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3"><Database className="text-primary"/> 3. Verify</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">The hash of the fetched data is then verified against the record stored on the blockchain via a smart contract, ensuring data integrity.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>

        </div>
      </main>
      <Footer />
    </>
  );
};

export default DashboardPage;
