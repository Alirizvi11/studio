'use server';

/**
 * @fileOverview Categorizes contact form inquiries using AI.
 *
 * - categorizeInquiry - A function that categorizes the inquiry.
 * - CategorizeInquiryInput - The input type for the categorizeInquiry function.
 * - CategorizeInquiryOutput - The return type for the categorizeInquiry function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CategorizeInquiryInputSchema = z.object({
  inquiryText: z
    .string()
    .describe('The text content of the contact form inquiry.'),
});
export type CategorizeInquiryInput = z.infer<typeof CategorizeInquiryInputSchema>;

const CategorizeInquiryOutputSchema = z.object({
  category: z
    .string()
    .describe(
      'The category of the inquiry.  Examples: "Job Offer", "New Project", "General Inquiry", "Technical Question", "Spam", "Other".'
    ),
  reason: z
    .string()
    .describe(
      'A short explanation of why the inquiry was categorized this way.'
    ),
});
export type CategorizeInquiryOutput = z.infer<typeof CategorizeInquiryOutputSchema>;

export async function categorizeInquiry(
  input: CategorizeInquiryInput
): Promise<CategorizeInquiryOutput> {
  return categorizeInquiryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'categorizeInquiryPrompt',
  input: {schema: CategorizeInquiryInputSchema},
  output: {schema: CategorizeInquiryOutputSchema},
  prompt: `You are an AI assistant specializing in categorizing contact form inquiries.

  Given the following inquiry text, determine the most appropriate category and provide a brief explanation for your categorization.

  Inquiry Text: {{{inquiryText}}}
  {
    "category": "The category of the inquiry.",
    "reason": "The reason why the inquiry was categorized this way."
  }`,
});

const categorizeInquiryFlow = ai.defineFlow(
  {
    name: 'categorizeInquiryFlow',
    inputSchema: CategorizeInquiryInputSchema,
    outputSchema: CategorizeInquiryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
