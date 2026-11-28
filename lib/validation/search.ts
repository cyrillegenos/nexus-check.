import { z } from "zod";

const normalizedText = z.string().trim().min(1).max(320);

export const phoneSearchSchema = z.object({
  query: z.string().trim().min(5).max(32).regex(/^[+\d\s().-]+$/, "Format de numéro invalide."),
  country: z.string().length(2).regex(/^[A-Z]{2}$/).optional(),
});

export const emailSearchSchema = z.object({
  query: z.email().max(254),
});

export const websiteSearchSchema = z.object({
  query: z.url().max(2048).refine((value) => {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  }, "Seules les URL HTTP et HTTPS sont acceptées."),
});

export const businessSearchSchema = z.object({
  query: normalizedText,
});

export type PhoneSearchInput = z.infer<typeof phoneSearchSchema>;
export type EmailSearchInput = z.infer<typeof emailSearchSchema>;
export type WebsiteSearchInput = z.infer<typeof websiteSearchSchema>;
export type BusinessSearchInput = z.infer<typeof businessSearchSchema>;
