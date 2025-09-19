"use server";

import { z } from "zod";
import { categorizeInquiry } from "@/ai/flows/contact-form-inquiry-categorization";

const contactFormSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  message: z.string().min(10),
});

type ContactFormState = {
  message: string;
  type: "success" | "error";
  data?: { category: string; reason: string };
};

export async function submitInquiry(
  values: z.infer<typeof contactFormSchema>
): Promise<ContactFormState> {
  const validatedFields = contactFormSchema.safeParse(values);

  if (!validatedFields.success) {
    const firstError = validatedFields.error.errors[0];
    return {
      message: `${firstError.path[0]}: ${firstError.message}`,
      type: "error",
    };
  }

  try {
    const result = await categorizeInquiry({
      inquiryText: validatedFields.data.message,
    });
    console.log("AI Categorization Result:", result);
    return {
      message: `Your inquiry has been categorized as '${result.category}'. We will get back to you shortly.`,
      type: "success",
      data: result,
    };
  } catch (error) {
    console.error("AI Categorization Error:", error);
    return {
      message: "An error occurred while processing your request. Please try again later.",
      type: "error",
    };
  }
}

const medicineSchema = z.object({
  name: z.string().min(1, "Medicine Name is required"),
  manufacturer: z.string().min(1, "Manufacturer is required"),
  batchNumber: z.string().min(1, "Batch Number is required"),
  expiryDate: z.string().min(1, "Expiry Date is required"),
  dosage: z.string().min(1, "Dosage is required"),
  description: z.string().min(1, "Description is required"),
});

type RegisterMedicineState = {
  message: string;
  type: "success" | "error";
  data?: {
    cid: string;
    txHash: string;
  };
};

export async function registerMedicine(
  values: z.infer<typeof medicineSchema>
): Promise<RegisterMedicineState> {
  const validatedFields = medicineSchema.safeParse(values);

  if (!validatedFields.success) {
    const firstError = validatedFields.error.errors[0];
    return {
      message: `${firstError.path[0]}: ${firstError.message}`,
      type: "error",
    };
  }

  try {
    const response = await fetch('https://medledger.onrender.com/api/medicine', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedFields.data)
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Registration failed with status ' + response.status }));
        throw new Error(errorData.error || `HTTP ${response.status}: Registration failed`);
    }

    const data = await response.json();
    console.log("Registration successful:", data);
    return {
      message: "Medicine registered successfully!",
      type: "success",
      data: {
        cid: data.cid,
        txHash: data.txHash
      }
    };
  } catch (error: any) {
    console.error("Medicine Registration Error:", error);
    return {
      message: error.message || "An unexpected error occurred during registration.",
      type: "error",
    };
  }
}


const medicineLookupSchema = z.object({
  query: z.string().min(1, "Search query is required"),
});

type MedicineLookupState = {
    message: string;
    type: "success" | "error";
    data?: any;
};

export async function lookupMedicine(
  values: z.infer<typeof medicineLookupSchema>
): Promise<MedicineLookupState> {
  const validatedFields = medicineLookupSchema.safeParse(values);

  if (!validatedFields.success) {
    const firstError = validatedFields.error.errors[0];
    return {
      message: `${firstError.path[0]}: ${firstError.message}`,
      type: "error",
    };
  }
    
  const { query } = validatedFields.data;
  const isCid = query.startsWith('baf') || query.startsWith('Qm');
  const url = isCid
    ? `https://medledger.onrender.com/api/medicine/cid/${query}`
    : `https://medledger.onrender.com/api/medicine/batch/${query}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Search failed' }));
        throw new Error(errorData.error || `HTTP ${response.status}: Medicine not found`);
    }

    const data = await response.json();
    let finalData = data;

    if (!isCid) {
       finalData = { ...data.ipfsData, cid: data.cid };
    } else {
       finalData = { ...data, cid: query };
    }
    
    return {
      message: "Medicine found successfully!",
      type: "success",
      data: finalData,
    };
  } catch (error: any) {
    console.error("Medicine Lookup Error:", error);
    return {
      message: error.message || "An unexpected error occurred during lookup.",
      type: "error",
    };
  }
}
