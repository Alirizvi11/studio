"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React, { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { registerMedicine } from "@/app/actions";
import { Loader2 } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { QRCodeCanvas } from "qrcode.react";
import html2canvas from 'html2canvas';


const formSchema = z.object({
  name: z.string().min(1, "Medicine Name is required"),
  manufacturer: z.string().min(1, "Manufacturer is required"),
  batchNumber: z.string().min(1, "Batch Number is required"),
  expiryDate: z.string().min(1, "Expiry Date is required"),
  dosage: z.string().min(1, "Dosage is required"),
  description: z.string().min(1, "Description is required"),
});

type SuccessData = {
  cid: string;
  txHash: string;
};

export function RegisterMedicineForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<SuccessData | null>(null);
  const qrRef = useRef<HTMLDivElement>(null);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      manufacturer: "",
      batchNumber: "",
      expiryDate: "",
      dosage: "",
      description: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    setError(null);
    setSuccessData(null);

    const result = await registerMedicine(values);

    setIsSubmitting(false);

    if (result.type === "success") {
      toast({
        title: "Success!",
        description: result.message,
      });
      setSuccessData(result.data!);
      form.reset();
    } else {
      setError(result.message);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: result.message,
      });
    }
  }

  const handleDownloadQR = async () => {
    if (!qrRef.current || !successData) return;
    try {
      const canvas = await html2canvas(qrRef.current, { backgroundColor: null });
      const dataURL = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataURL;
      link.download = `Medicine-CID-${successData.cid}.png`;
      link.click();
    } catch (error) {
      console.error('Error downloading QR:', error);
      toast({
        variant: 'destructive',
        title: 'QR Download Failed',
        description: 'Could not download the QR code.',
      });
    }
  };

  if (successData) {
    return (
      <div className="space-y-4 text-center">
        <Alert variant="default" className="text-left">
          <AlertTitle>Medicine Registered Successfully!</AlertTitle>
          <AlertDescription className="break-all">
            <p><strong>CID:</strong> {successData.cid}</p>
            <p><strong>Tx Hash:</strong> {successData.txHash}</p>
          </AlertDescription>
        </Alert>

        <div ref={qrRef} className="mt-4 inline-block bg-white p-4 rounded-lg shadow-md">
           <QRCodeCanvas
             value={`https://gateway.pinata.cloud/ipfs/${successData.cid}`}
             size={128}
             level="M"
             includeMargin={true}
           />
        </div>

        <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <Button onClick={handleDownloadQR}>Download QR</Button>
            <Button variant="outline" onClick={() => setSuccessData(null)}>Register Another</Button>
        </div>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {error && (
            <Alert variant="destructive">
                <AlertTitle>Registration Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Medicine Name</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., Paracetamol" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="manufacturer"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Manufacturer</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., MedCorp" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="batchNumber"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Batch Number</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., BATCH123" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="expiryDate"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Expiry Date</FormLabel>
                <FormControl>
                    <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>

        <FormField
            control={form.control}
            name="dosage"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Dosage</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., 500mg" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="e.g., For fever and pain relief"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Register Medicine
        </Button>
      </form>
    </Form>
  );
}
