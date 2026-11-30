import { z } from 'npm:zod@3.23.8';

const visitDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  });

export const leadSubmissionSchema = z.object({
  fullName: z.string().trim().min(1).max(100),
  phone: z
    .string()
    .trim()
    .min(8)
    .max(24)
    .refine((value) => {
      if (!/^\+?[\d\s().-]+$/.test(value)) return false;
      const digits = value.replace(/\D/g, '');
      return digits.length >= 8 && digits.length <= 15;
    }),
  email: z.union([z.string().trim().email().max(254), z.literal('')]).optional(),
  inquiryType: z.enum(['buy', 'sell', 'general']),
  plotSizeSqYards: z.number().int().min(1).max(100000).nullable().optional(),
  preferredVisitDate: z.union([visitDateSchema, z.literal('')]).nullable().optional(),
  monthlyUpdatesOptIn: z.boolean().default(false),
  festivalGreetingsOptIn: z.boolean().default(false),
  website: z.string().max(200).optional(),
});

export type LeadSubmissionInput = z.infer<typeof leadSubmissionSchema>;