import { z } from "zod";

const stages = [
  "qualification",
  "presentation",
  "proposal",
  "contracting",
  "closed_won",
] as const;
export type OpportunityStage = (typeof stages)[number];

export const opportunityFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  accountId: z.string().uuid("Invalid account ID"),
  primaryContactId: z
    .string()
    .uuid("Invalid contact ID")
    .optional()
    .or(z.literal("")),
  ownerUserId: z.string().uuid("Invalid user ID").optional(),
  stage: z.enum(stages),
  totalValue: z.string().optional(),
  expectedCloseDate: z.string().optional(),
  closeDate: z.string().optional(),
  metadata: z.record(z.string(), z.any()),
});

export type OpportunityFormValues = z.infer<typeof opportunityFormSchema>;
