'use server';
/**
 * @fileOverview An AI agent that summarizes key details from a PDF invoice.
 *
 * - generateAiInvoiceSummary - A function that handles the AI invoice summary process.
 * - AiInvoiceSummaryInput - The input type for the generateAiInvoiceSummary function.
 * - AiInvoiceSummaryOutput - The return type for the generateAiInvoiceSummary function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiInvoiceSummaryInputSchema = z.object({
  invoiceTextContent: z
    .string()
    .describe(
      'The extracted text content of a PDF invoice from which to summarize key details.'
    ),
});
export type AiInvoiceSummaryInput = z.infer<typeof AiInvoiceSummaryInputSchema>;

const AiInvoiceSummaryOutputSchema = z.object({
  invoiceNumber: z
    .string()
    .nullable()
    .describe('The identified invoice number. Null if not found.'),
  totalAmount: z
    .string()
    .nullable()
    .describe('The identified total amount due on the invoice. Null if not found.'),
  vendor: z
    .string()
    .nullable()
    .describe('The identified vendor or sender of the invoice. Null if not found.'),
  invoiceDate: z
    .string()
    .nullable()
    .describe('The identified date of the invoice (e.g., "YYYY-MM-DD" or "Month Day, Year"). Null if not found.'),
  summaryText: z
    .string()
    .describe('A concise summary of the invoice, including any other relevant details not captured by specific fields.'),
});
export type AiInvoiceSummaryOutput = z.infer<typeof AiInvoiceSummaryOutputSchema>;

export async function generateAiInvoiceSummary(
  input: AiInvoiceSummaryInput
): Promise<AiInvoiceSummaryOutput> {
  return aiInvoiceSummaryFlow(input);
}

const aiInvoiceSummaryPrompt = ai.definePrompt({
  name: 'aiInvoiceSummaryPrompt',
  input: { schema: AiInvoiceSummaryInputSchema },
  output: { schema: AiInvoiceSummaryOutputSchema },
  prompt: `You are an expert at extracting key information from invoice documents.
Your task is to analyze the provided invoice text content and extract the following details: invoice number, total amount, vendor, and invoice date.
Additionally, provide a concise summary of the invoice.

If a specific detail (invoice number, total amount, vendor, invoice date) cannot be found, return null for that field.
Ensure the total amount includes the currency symbol if present, or infer USD if not specified.
The invoice date should be in a clear, readable format.

Invoice Text Content:
{{{invoiceTextContent}}}`,
});

const aiInvoiceSummaryFlow = ai.defineFlow(
  {
    name: 'aiInvoiceSummaryFlow',
    inputSchema: AiInvoiceSummaryInputSchema,
    outputSchema: AiInvoiceSummaryOutputSchema,
  },
  async (input) => {
    const { output } = await aiInvoiceSummaryPrompt(input);
    return output!;
  }
);
