'use server';

/**
 * @fileOverview Classifies contact form inquiries using AI.
 *
 * - classifyContactFormInquiry - A function that classifies the contact form inquiry.
 * - ClassifyContactFormInquiryInput - The input type for the classifyContactFormInquiry function.
 * - ClassifyContactFormInquiryOutput - The return type for the classifyContactFormInquiry function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClassifyContactFormInquiryInputSchema = z.object({
  message: z
    .string()
    .describe('The message content from the contact form inquiry.'),
});
export type ClassifyContactFormInquiryInput = z.infer<typeof ClassifyContactFormInquiryInputSchema>;

const ClassifyContactFormInquiryOutputSchema = z.object({
  classification: z
    .string()
    .describe(
      'The classification of the contact form inquiry. Examples: Job Offer, Collaboration, General Question, Spam, Other.'
    ),
  reason: z
    .string()
    .describe(
      'A short explanation of why the inquiry was classified this way.'
    ),
});
export type ClassifyContactFormInquiryOutput = z.infer<typeof ClassifyContactFormInquiryOutputSchema>;

export async function classifyContactFormInquiry(
  input: ClassifyContactFormInquiryInput
): Promise<ClassifyContactFormInquiryOutput> {
  return classifyContactFormInquiryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'classifyContactFormInquiryPrompt',
  input: {schema: ClassifyContactFormInquiryInputSchema},
  output: {schema: ClassifyContactFormInquiryOutputSchema},
  prompt: `You are an AI assistant specializing in classifying contact form inquiries.

  Given the following message from the contact form, determine the most appropriate classification and provide a brief explanation for your classification.

  Message: {{{message}}}

  {
    "classification": "The classification of the contact form inquiry.",
    "reason": "The reason why the inquiry was classified this way."
  }`,
});

const classifyContactFormInquiryFlow = ai.defineFlow(
  {
    name: 'classifyContactFormInquiryFlow',
    inputSchema: ClassifyContactFormInquiryInputSchema,
    outputSchema: ClassifyContactFormInquiryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
