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
import { registerOrgan } from "@/app/actions";
import { Loader2 } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { QRCodeCanvas } from "qrcode.react";
import html2canvas from 'html2canvas';

const formSchema = z.object({
  name: z.string().min(1, "Donor name is required"),
  organ: z.string().min(1, "Organ type is required"),
  bloodGroup: z.string().min(1, "Blood group is required"),
  location: z.string().min(1, "Location is required"),
});

type SuccessData = {
  cid: string;
  donorId: string;
  txHash: string;
};

export function RegisterOrganForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<SuccessData | null>(null);
  const qrRef = useRef<HTMLDivElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      organ: "",
      bloodGroup: "",
      location: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    setError(null);
    setSuccessData(null);

    const result = await registerOrgan(values);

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
      link.download = `Organ-CID-${successData.cid}.png`;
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
          <AlertTitle>Organ Registered Successfully!</AlertTitle>
          <AlertDescription className="break-all">
            <p><strong>CID:</strong> {successData.cid}</p>
            <p><strong>Donor ID:</strong> {successData.donorId}</p>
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
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Donor Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="organ"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Organ Type</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Heart, Kidney" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="bloodGroup"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Blood Group</FormLabel>
              <FormControl>
                <Input placeholder="e.g., O+" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input placeholder="e.g., New York, USA" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Register Organ
        </Button>
      </form>
    </Form>
  );
}
