import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QrCode, ShieldCheck, Database, Fingerprint } from "lucide-react";
import React from "react";

const features = [
  {
    icon: <QrCode className="h-8 w-8 text-primary" />,
    title: "QR-Based Verification",
    description: "Instantly access patient data by scanning a QR code, which fetches the record's unique Content Identifier (CID) for verification.",
  },
  {
    icon: <ShieldCheck className="h-8 w-8 text-primary" />,
    title: "Blockchain Integrity",
    description: "Every record's hash is stored on a secure blockchain. The app verifies the data from IPFS against the on-chain hash to guarantee immutability.",
  },
  {
    icon: <Database className="h-8 w-8 text-primary" />,
    title: "Decentralized Storage",
    description: "Patient records are encrypted and stored on the InterPlanetary File System (IPFS), ensuring data is censorship-resistant and highly available.",
  },
    {
    icon: <Fingerprint className="h-8 w-8 text-primary" />,
    title: "Wallet Authentication",
    description: "Secure access to the platform using a MetaMask wallet, putting users in control of their digital identity without traditional passwords.",
    }
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-24 sm:py-32 bg-card">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            A New Paradigm for Medical Records
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground">
            MedLedger combines cutting-edge Web3 technologies to deliver a tamper-proof and patient-centric healthcare data solution.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature) => (
            <Card key={feature.title} className="bg-background/50 border-border/50 text-center flex flex-col items-center">
              <CardHeader className="items-center">
                {feature.icon}
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
