import { z } from "zod";

const activityTypes = ["note", "task"] as const;
const activityStatuses = ["not_started", "completed"] as const;
const activityStages = [
  "qualification",
  "presentation",
  "proposal",
  "contracting",
  "closed_won",
] as const;

export const activityFormSchema = z.object({
  opportunityId: z.string().uuid("Invalid opportunity ID"),
  stage: z.enum(activityStages).optional(),
  type: z.enum(activityTypes),
  description: z.string().min(1, "Description is required"),
  status: z.enum(activityStatuses),
  assignedTo: z.string().optional(),
});

export type ActivityFormValues = z.infer<typeof activityFormSchema>;
