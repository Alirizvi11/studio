"use server";

import { z } from "zod";
import { categorizeInquiry } from "@/ai/flows/contact-form-inquiry-categorization";

const formSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  message: z.string().min(10),
});

type FormState = {
  message: string;
  type: "success" | "error";
  data?: { category: string; reason: string };
};

export async function submitInquiry(
  values: z.infer<typeof formSchema>
): Promise<FormState> {
  const validatedFields = formSchema.safeParse(values);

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
