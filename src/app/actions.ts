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
        let errorBody = await response.text();
        try {
            const errorJson = JSON.parse(errorBody);
            errorBody = errorJson.error || errorBody;
        } catch {
            // It's not JSON, use the raw text
        }
        throw new Error(errorBody || `HTTP ${response.status}: Registration failed`);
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
    const errorMessage = error.message.includes('fetch') 
        ? 'Could not connect to the MedLedger service. Please try again later.'
        : error.message;
    return {
      message: errorMessage || "An unexpected error occurred during registration.",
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
        let errorBody = await response.text();
        try {
            const errorJson = JSON.parse(errorBody);
            errorBody = errorJson.error || `Failed to find record. Status: ${response.status}`;
        } catch {
             // Not JSON, use the raw text
        }
        throw new Error(errorBody);
    }

    const data = await response.json();
    
    // The batch endpoint returns an object with `cid` and `ipfsData`.
    // The cid endpoint returns the IPFS data directly.
    // We normalize this to always return a consistent object.
    const finalData = isCid ? { ...data, cid: query } : { ...data.ipfsData, cid: data.cid };
    
    return {
      message: "Medicine found successfully!",
      type: "success",
      data: finalData,
    };
  } catch (error: any) {
    console.error("Medicine Lookup Error:", error);
    const errorMessage = error.message.includes('fetch') 
        ? 'Could not connect to the MedLedger service. The service may be starting up. Please try again in a moment.'
        : error.message;
    return {
      message: errorMessage || "An unexpected error occurred during lookup.",
      type: "error",
    };
  }
}


const organSchema = z.object({
  name: z.string().min(1, "Donor name is required"),
  organ: z.string().min(1, "Organ type is required"),
  bloodGroup: z.string().min(1, "Blood group is required"),
  location: z.string().min(1, "Location is required"),
});

type RegisterOrganState = {
  message: string;
  type: "success" | "error";
  data?: {
    cid: string;
    donorId: string;
    txHash: string;
  };
};

export async function registerOrgan(
  values: z.infer<typeof organSchema>
): Promise<RegisterOrganState> {
  const validatedFields = organSchema.safeParse(values);

  if (!validatedFields.success) {
    return {
      message: validatedFields.error.errors[0].message,
      type: "error",
    };
  }

  try {
    const response = await fetch('https://medledger.onrender.com/api/organ', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedFields.data)
    });

    if (!response.ok) {
        let errorBody = await response.text();
        try {
            const errorJson = JSON.parse(errorBody);
            errorBody = errorJson.error || `Failed to fetch from the organ registration endpoint. Status: ${response.status}`;
        } catch {
            // Not JSON
        }
        throw new Error(errorBody);
    }

    const data = await response.json();
    return {
      message: "Organ registered successfully!",
      type: "success",
      data: data
    };
  } catch (error: any) {
    const errorMessage = error.message.includes('fetch') 
        ? 'Could not connect to the MedLedger service. Please try again later.'
        : error.message;
    return {
      message: errorMessage || "An unexpected error occurred.",
      type: "error",
    };
  }
}


const organLookupSchema = z.object({
  donorId: z.string().min(1, "Donor ID is required"),
});

type OrganLookupState = {
    message: string;
    type: "success" | "error";
    data?: any;
};

export async function lookupOrgan(
  values: z.infer<typeof organLookupSchema>
): Promise<OrganLookupState> {
  const validatedFields = organLookupSchema.safeParse(values);

  if (!validatedFields.success) {
    const firstError = validatedFields.error.errors[0];
    return {
      message: `${firstError.path[0]}: ${firstError.message}`,
      type: "error",
    };
  }
    
  const { donorId } = validatedFields.data;
  const url = `https://medledger.onrender.com/api/organ/${donorId}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
        let errorBody = await response.text();
        try {
            const errorJson = JSON.parse(errorBody);
            errorBody = errorJson.error || `Failed to fetch from ${url}. Status: ${response.status}`;
        } catch {
           // Not JSON
        }
        throw new Error(errorBody);
    }

    const data = await response.json();
    
    return {
      message: "Organ found successfully!",
      type: "success",
      data: data,
    };
  } catch (error: any) {
    console.error("Organ Lookup Error:", error);
    const errorMessage = error.message.includes('fetch') 
        ? 'Could not connect to the MedLedger service. Please try again later.'
        : error.message;
    return {
      message: errorMessage || "An unexpected error occurred during lookup.",
      type: "error",
    };
  }
}


const donorSchema = z.object({
  name: z.string().min(1, "Donor name is required"),
  age: z.string().min(1, "Age is required"),
  bloodGroup: z.string().min(1, "Blood group is required"),
  location: z.string().min(1, "Location is required"),
});


type RegisterDonorState = {
  message: string;
  type: "success" | "error";
  data?: {
    cid: string;
    txHash: string;
  };
};

export async function registerDonor(
  values: z.infer<typeof donorSchema>
): Promise<RegisterDonorState> {
  const validatedFields = donorSchema.safeParse(values);

  if (!validatedFields.success) {
    return {
      message: validatedFields.error.errors[0].message,
      type: "error",
    };
  }

  try {
    const response = await fetch('https://medledger.onrender.com/api/donor', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedFields.data)
    });

    if (!response.ok) {
        let errorBody = await response.text();
        try {
            const errorJson = JSON.parse(errorBody);
            errorBody = errorJson.error || `Failed to fetch from the donor registration endpoint. Status: ${response.status}`;
        } catch {
           // Not JSON
        }
        throw new Error(errorBody);
    }

    const data = await response.json();
    return {
      message: "Donor registered successfully!",
      type: "success",
      data: data
    };
  } catch (error: any) {
    const errorMessage = error.message.includes('fetch') 
        ? 'Could not connect to the MedLedger service. Please try again later.'
        : error.message;
    return {
      message: errorMessage || "An unexpected error occurred.",
      type: "error",
    };
  }
}


const donorLookupSchema = z.object({
  donorId: z.string().min(1, "Donor ID is required"),
});

type DonorLookupState = {
    message: string;
    type: "success" | "error";
    data?: any;
};

export async function lookupDonor(
  values: z.infer<typeof donorLookupSchema>
): Promise<DonorLookupState> {
  const validatedFields = donorLookupSchema.safeParse(values);

  if (!validatedFields.success) {
    const firstError = validatedFields.error.errors[0];
    return {
      message: `${firstError.path[0]}: ${firstError.message}`,
      type: "error",
    };
  }
    
  const { donorId } = validatedFields.data;
  const url = `https://medledger.onrender.com/api/donor/${donorId}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
        let errorBody = await response.text();
        try {
            const errorJson = JSON.parse(errorBody);
            errorBody = errorJson.error || `Failed to fetch from ${url}. Status: ${response.status}`;
        } catch {
            // Not JSON
        }
        throw new Error(errorBody);
    }

    const data = await response.json();
    
    return {
      message: "Donor found successfully!",
      type: "success",
      data: data,
    };
  } catch (error: any) {
    console.error("Donor Lookup Error:", error);
    const errorMessage = error.message.includes('fetch') 
        ? 'Could not connect to the MedLedger service. Please try again later.'
        : error.message;
    return {
      message: errorMessage || "An unexpected error occurred during lookup.",
      type: "error",
    };
  }
}
