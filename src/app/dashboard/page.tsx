"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Html5Qrcode } from 'html5-qrcode';
import { useToast } from "@/hooks/use-toast";
import Header, { useRoleStore } from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { QrCode, Search, FileCheck, ShieldAlert, Loader, X, Server, Database, Keyboard, Plus, Heart, User, Pill, Stethoscope, UserCheck, ShieldCheck, Camera, Upload, Home } from 'lucide-react';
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
import { lookupMedicine } from '@/app/actions';
import { QRCodeCanvas } from 'qrcode.react';
import { cn } from '@/lib/utils';
import ShootingStars from '@/components/layout/shooting-stars';


type VerificationStatus = 'idle' | 'verifying' | 'verified' | 'error';
type VerificationResult = {
  status: VerificationStatus;
  data: any;
  message: string;
};

const VerificationResultDisplay = ({ result }: { result: VerificationResult | null }) => {
  if (!result || result.status === 'idle') return null;

  const { status, data, message } = result;

  const getStatusContent = () => {
    switch (status) {
      case 'verifying':
        return (
          <>
            <Loader className="h-8 w-8 text-primary animate-spin" />
            <AlertTitle className="text-xl">Verifying Record...</AlertTitle>
            <AlertDescription>
              Checking the integrity and authenticity of the record on the blockchain. This might take a moment.
            </AlertDescription>
            <Progress value={50} className="w-full mt-4" />
          </>
        );
      case 'verified':
        return (
          <>
            <FileCheck className="h-8 w-8 text-green-500" />
            <AlertTitle className="text-xl">Record Verified!</AlertTitle>
            <AlertDescription className='text-left break-all'>
              <p className="mb-2">{message}</p>
              <div className="bg-muted p-4 rounded-md text-xs space-y-1">
                <p><strong>Name:</strong> {data.name}</p>
                <p><strong>Manufacturer:</strong> {data.manufacturer}</p>
                <p><strong>Batch Number:</strong> {data.batchNumber}</p>
                <p><strong>Expiry Date:</strong> {data.expiryDate}</p>
                <p><strong>CID:</strong> {data.cid}</p>
              </div>
            </AlertDescription>
            <div className="mt-4 bg-white p-2 rounded-lg inline-block">
                <QRCodeCanvas
                    value={`https://gateway.pinata.cloud/ipfs/${data.cid}`}
                    size={100}
                    level="M"
                />
            </div>
          </>
        );
      case 'error':
        return (
          <>
            <ShieldAlert className="h-8 w-8 text-destructive" />
            <AlertTitle className="text-xl">Verification Failed!</AlertTitle>
            <AlertDescription>
              {message}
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
  const role = useRoleStore((state) => state.role);
  const router = useRouter();

  const [cid, setCid] = useState('');
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  
  const [isScanning, setIsScanning] = useState(false);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const qrReaderId = "qr-camera-reader";
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Redirect to login if not authenticated
    const isLoggedIn = useRoleStore.getState().isLoggedIn;
    if (!isLoggedIn) {
      router.push('/login');
    }
  }, [router]);

  const getHtml5QrCodeInstance = () => {
    if (!html5QrCodeRef.current) {
        // We need a dummy div for the initial instance if it doesn't exist
        let dummyDiv = document.getElementById(qrReaderId);
        if (!dummyDiv) {
            dummyDiv = document.createElement('div');
            dummyDiv.id = qrReaderId;
            dummyDiv.style.display = 'none';
            document.body.appendChild(dummyDiv);
        }
        html5QrCodeRef.current = new Html5Qrcode(qrReaderId, { verbose: false });
    }
    return html5QrCodeRef.current;
  }
  
  // Cleanup camera on component unmount
  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current?.isScanning) {
        html5QrCodeRef.current.stop().catch(err => console.error("Failed to stop QR scanner on unmount.", err));
      }
    };
  }, []);

  const onScanSuccess = (decodedText: string) => {
    let extractedCid = decodedText;
    try {
        const url = new URL(decodedText);
        if (url.hostname === 'gateway.pinata.cloud' && url.pathname.startsWith('/ipfs/')) {
            extractedCid = url.pathname.split('/ipfs/')[1];
        }
    } catch (_) {
        // Not a valid URL, assume it's a CID or batch number
    }

    toast({ title: "QR Code Scanned!", description: `Found value: ${extractedCid}` });
    setCid(extractedCid);
    if (isScanning) {
      stopCameraScan();
    }
    handleVerify(extractedCid);
  };

  const handleVerify = async (value: string) => {
    if (!value) {
      toast({ variant: 'destructive', title: "Input is empty", description: "Please enter a value or scan a QR code." });
      return;
    }
    setIsVerifying(true);
    setVerificationResult({ status: 'verifying', data: null, message: '' });
    
    const result = await lookupMedicine({ query: value });

    if (result.type === "success") {
        setVerificationResult({ status: 'verified', data: result.data, message: result.message });
        toast({ title: "Verification Successful", description: "Record is authentic." });
    } else {
        setVerificationResult({ status: 'error', data: null, message: result.message });
        toast({ variant: 'destructive', title: "Verification Failed", description: result.message });
    }
    setIsVerifying(false);
  };
  
  const startCameraScan = () => {
    const qrReaderElem = document.getElementById(qrReaderId);
    if (!qrReaderElem) {
        toast({variant: 'destructive', title: 'Error', description: 'QR Reader element not found.'});
        return;
    }
    
    // Make it visible for the scanner
    qrReaderElem.style.display = 'block';

    const html5QrCode = getHtml5QrCodeInstance();

    setVerificationResult(null); 
    setIsScanning(true);

    html5QrCode.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        onScanSuccess,
        (errorMessage) => { /* console.log(errorMessage) */ }
    ).catch(err => {
        toast({ variant: 'destructive', title: "Camera Error", description: "Could not start camera. Please check permissions." });
        console.error("Camera start error:", err);
        setIsScanning(false);
    });
  }

  const stopCameraScan = () => {
    if (html5QrCodeRef.current?.isScanning) {
      html5QrCodeRef.current.stop()
        .then(() => {
          const qrReaderElem = document.getElementById(qrReaderId);
          if (qrReaderElem) {
              qrReaderElem.style.display = 'none';
          }
          setIsScanning(false)
        })
        .catch(err => console.error("Failed to stop QR scanner.", err));
    } else {
      setIsScanning(false);
    }
  }
  
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setVerificationResult(null);

    const html5QrCode = getHtml5QrCodeInstance();

    try {
        const decodedText = await html5QrCode.scanFile(file, false);
        onScanSuccess(decodedText);
    } catch (err) {
        toast({ variant: 'destructive', title: "Scan Failed", description: "Could not find a QR code in the uploaded image." });
        console.error("File scan error:", err);
    }
    
    if(event.target) event.target.value = '';
  }


  return (
    <div className="relative min-h-screen">
      <div className="absolute top-0 left-0 w-full h-full -z-10 overflow-hidden">
        <ShootingStars />
        <div className="absolute inset-0 bg-grid-white/[0.07] [mask-image:linear-gradient(to_bottom,white_10%,transparent_90%)]"></div>
        <div 
          className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 rounded-full bg-primary/10 blur-3xl animate-pulse"
          style={{ animationDelay: '0s' }}
        ></div>
        <div 
          className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 rounded-full bg-secondary/10 blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        ></div>
          <div 
          className="absolute -top-1/4 -right-1/4 w-1/3 h-1/3 rounded-full bg-accent/10 blur-3xl animate-pulse"
          style={{ animationDelay: '4s' }}
        ></div>
      </div>
      <Header />
      <main className="container mx-auto px-4 md:px-6 py-24 sm:py-32 bg-transparent">
        <div className="max-w-5xl mx-auto">
          <div className="text-center space-y-4 mb-8">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              MedLedger Dashboard
            </h1>
            <p className="text-lg text-muted-foreground">
              Verify records, manage assets, and interact with the decentralized healthcare ecosystem.
            </p>
          </div>
          <div className="text-center mb-16">
            <Link href="/">
              <Button variant="outline">
                <Home className="mr-2 h-4 w-4" />
                Back to Welcome Page
              </Button>
            </Link>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck />
                Patient Record Verification
              </CardTitle>
              <CardDescription>
                Use one of the methods below to verify a record's authenticity on the blockchain.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="manual" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="manual"><Keyboard className="mr-2"/>Manual</TabsTrigger>
                  <TabsTrigger value="qr"><QrCode className="mr-2"/>Scan</TabsTrigger>
                   <TabsTrigger value="upload"><Upload className="mr-2"/>Upload</TabsTrigger>
                </TabsList>
                <TabsContent value="manual" className="pt-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Manual Entry</h3>
                    <p className="text-sm text-muted-foreground">Enter the record's Batch Number or Content Identifier (CID).</p>
                    <div className="flex gap-2">
                      <Input
                        type="text"
                        placeholder="Enter Batch Number or CID..."
                        value={cid}
                        onChange={(e) => setCid(e.target.value)}
                        className="text-base"
                        disabled={isVerifying}
                      />
                      <Button onClick={() => handleVerify(cid)} disabled={isVerifying}>
                        {isVerifying ? <Loader className="animate-spin" /> : 'Verify'}
                      </Button>
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="qr" className="pt-6">
                   <div className="space-y-4 text-center">
                    <h3 className="text-lg font-semibold">Scan with Camera</h3>
                     <p className="text-sm text-muted-foreground">Use your device's camera to scan a QR code.</p>
                    {!isScanning ? (
                      <Button onClick={startCameraScan} variant="outline" className="w-full md:w-auto">
                        <Camera className="mr-2"/> Start Camera Scan
                      </Button>
                    ) : (
                      <Button onClick={stopCameraScan} variant="destructive" className="w-full md:w-auto">
                        <X className="mr-2"/> Stop Scanning
                      </Button>
                    )}
                    <div id={qrReaderId} className={cn("w-full max-w-sm mx-auto mt-4 rounded-lg", isScanning ? "border-2 border-dashed border-primary/50 p-2" : "p-2 h-0")}></div>
                  </div>
                </TabsContent>
                <TabsContent value="upload" className="pt-6">
                  <div className="space-y-4 text-center">
                    <h3 className="text-lg font-semibold">Upload QR Image</h3>
                     <p className="text-sm text-muted-foreground">Select a QR code image from your device.</p>
                    <Input 
                      type="file" 
                      accept="image/*" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      className="hidden" 
                    />
                    <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="w-full md:w-auto" disabled={isVerifying}>
                        <Upload className="mr-2"/> Choose Image
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
              
              <VerificationResultDisplay result={verificationResult} />

            </CardContent>
          </Card>
          
          {role === 'admin' && (
            <>
              <div className="text-center space-y-4 my-16">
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
            </>
          )}


            <div className="text-center mt-24">
                <h3 className="text-2xl font-bold mb-4">How it Works</h3>
                <div className="grid md:grid-cols-3 gap-8 text-left">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3"><QrCode className="text-primary"/> 1. Scan</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">The process starts by scanning a QR code, which contains a unique Content Identifier (CID) or batch number for a medical record.</p>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3"><Server className="text-primary"/> 2. Fetch</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">The identifier is used to retrieve the encrypted data from the InterPlanetary File System (IPFS), a decentralized storage network.</p>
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
    </div>
  );
};

export default DashboardPage;
