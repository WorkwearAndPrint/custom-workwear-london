import { z } from "zod"

export const quoteContactSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(9, "Please enter a valid phone number"),
  company: z.string().optional(),
  city: z.string().min(1, "City is required"),
  postcode: z.string().min(4, "Postcode is required"),
  note: z.string().optional(),
  gdprConsent: z.boolean().refine((v) => v === true, {
    message: "You must agree to the processing of your data",
  }),
})

export type QuoteContactInput = z.infer<typeof quoteContactSchema>
