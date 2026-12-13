import { z } from "zod";

export const leadStatusEnum = z.enum(["NEW", "CONTACTED", "CONVERTED", "CLOSED"]);

export const reraEnquirySourceEnum = z.enum([
  "CONTACT_FORM",
  "CALLBACK",
  "PROPERTY_ENQUIRY",
  "POST_PROPERTY",
  "SITE_VISIT",
]);

export const reraInterestEnum = z.enum(["BUY", "SELL", "RENT", "OTHER"]);

export const updateEnquiryStatusSchema = z.object({
  id: z.string().min(1, "Enquiry ID is required"),
  status: leadStatusEnum,
});

export const updateEnquiryNotesSchema = z.object({
  id: z.string().min(1, "Enquiry ID is required"),
  notes: z.string().nullable().optional(),
});

export const updateEnquirySchema = z.object({
  id: z.string().min(1, "Enquiry ID is required"),
  status: leadStatusEnum,
  notes: z.string().nullable().optional(),
});

export const updateEnquiryContactSchema = z.object({
  id: z.string().min(1, "Enquiry ID is required"),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .max(30, "Phone number is too long")
    .refine((phone) => {
      const digits = phone.replace(/\D/g, "");
      return /^[+\d\s().-]+$/.test(phone) && digits.length >= 8 && digits.length <= 15;
    }, "Enter a valid phone number"),
  email: z.preprocess(
    (email) => (typeof email === "string" ? email.trim() : email),
    z.union([z.string().email("Enter a valid email address"), z.literal("")])
  ),
});

export type UpdateEnquiryInput = z.infer<typeof updateEnquirySchema>;

