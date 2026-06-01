import { z } from "zod";

export const contactFormSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  jobTitle: z.string().optional(),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  mobilePhone: z.string().optional(),
  businessPhone: z.string().optional(),
  accountId: z.string().uuid("Invalid account ID"),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
