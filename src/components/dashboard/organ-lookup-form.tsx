"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React, { useState } from 'react';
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
import { lookupOrgan } from "@/app/actions";
import { Loader2 } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

const formSchema = z.object({
  donorId: z.string().min(1, "Donor ID is required"),
});

export function OrganLookupForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<any | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      donorId: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    setError(null);
    setSuccessData(null);

    const result = await lookupOrgan(values);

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
  
  const resetForm = () => {
      setSuccessData(null);
      setError(null);
      form.reset();
  }

  if (successData) {
    return (
      <div className="space-y-4 text-center">
        <Alert variant="default" className="text-left">
          <AlertTitle>Organ Found!</AlertTitle>
          <AlertDescription className="break-all space-y-1 text-xs">
            <p><strong>Donor Name:</strong> {successData.ipfsData.name}</p>
            <p><strong>Organ:</strong> {successData.ipfsData.organ}</p>
            <p><strong>Blood Group:</strong> {successData.ipfsData.bloodGroup}</p>
            <p><strong>Location:</strong> {successData.ipfsData.location}</p>
            <p><strong>Donor ID:</strong> {successData.donorId}</p>
            <p><strong>CID:</strong> {successData.cid}</p>
            <p><strong>Tx Hash:</strong> {successData.txHash}</p>
          </AlertDescription>
        </Alert>

        <div className="flex flex-col sm:flex-row gap-2 justify-center">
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
          name="donorId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Donor ID</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 123" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Search Organ
        </Button>
      </form>
    </Form>
  );
}
