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
import { useToast } from "@/hooks/use-toast";
import { lookupMedicine } from "@/app/actions";
import { Loader2 } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { QRCodeCanvas } from "qrcode.react";
import html2canvas from 'html2canvas';

const formSchema = z.object({
  query: z.string().min(1, "Batch number or CID is required"),
});

export function MedicineLookupForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<any | null>(null);
  const qrRef = useRef<HTMLDivElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      query: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    setError(null);
    setSuccessData(null);

    const result = await lookupMedicine(values);

    setIsSubmitting(false);

    if (result.type === "success") {
      toast({
        title: "Success!",
        description: result.message,
      });
      setSuccessData(result.data);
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

  const resetForm = () => {
      setSuccessData(null);
      setError(null);
      form.reset();
  }

  if (successData) {
    return (
      <div className="space-y-4 text-center">
        <Alert variant="default" className="text-left">
          <AlertTitle>Medicine Found!</AlertTitle>
          <AlertDescription className="break-all space-y-1 text-xs">
            <p><strong>Name:</strong> {successData.name}</p>
            <p><strong>Manufacturer:</strong> {successData.manufacturer}</p>
            <p><strong>Batch Number:</strong> {successData.batchNumber}</p>
            <p><strong>Expiry Date:</strong> {successData.expiryDate}</p>
            <p><strong>Dosage:</strong> {successData.dosage}</p>
            <p><strong>CID:</strong> {successData.cid}</p>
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
            <Button variant="outline" onClick={resetForm}>Search Again</Button>
        </div>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {error && (
            <Alert variant="destructive">
                <AlertTitle>Lookup Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}
        <FormField
          control={form.control}
          name="query"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Batch Number or CID</FormLabel>
              <FormControl>
                <Input placeholder="e.g., BATCH123 or bafy..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Search Medicine
        </Button>
      </form>
    </Form>
  );
}
