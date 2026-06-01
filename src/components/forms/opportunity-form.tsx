"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { createOpportunity } from "@/actions/opportunities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  opportunityFormSchema,
  type OpportunityFormValues,
} from "@/schemas/opportunity";

interface OpportunityFormProps {
  accounts: Array<{ id: string; name: string }>;
  onSuccess?: () => void;
}

const stages = [
  { value: "qualification", label: "Qualification" },
  { value: "presentation", label: "Presentation" },
  { value: "proposal", label: "Proposal" },
  { value: "contracting", label: "Contracting" },
  { value: "closed_won", label: "Closed Won" },
] as const;

export function OpportunityForm({ accounts, onSuccess }: OpportunityFormProps) {
  const accountOptions = accounts.map((a) => ({
    value: a.id,
    label: a.name,
  }));

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<OpportunityFormValues>({
    resolver: zodResolver(opportunityFormSchema),
    defaultValues: {
      stage: "qualification" as const,
      metadata: {},
    },
  });

  const onSubmit = async (data: OpportunityFormValues) => {
    const result = await createOpportunity({
      ...data,
      totalValue: data.totalValue || undefined,
      expectedCloseDate: data.expectedCloseDate || undefined,
      closeDate: data.closeDate || undefined,
      primaryContactId: data.primaryContactId || undefined,
    });
    if (result.success) {
      reset();
      onSuccess?.();
    } else {
      console.error(result.error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Input {...register("name")} placeholder="Opportunity Name" />
        {errors.name && (
          <p className="text-sm text-destructive mt-1">{errors.name.message}</p>
        )}
      </div>
      <div>
        <Select
          options={accountOptions}
          placeholder="Select Account"
          {...register("accountId")}
        />
        {errors.accountId && (
          <p className="text-sm text-destructive mt-1">
            {errors.accountId.message}
          </p>
        )}
      </div>
      <div>
        <Input
          {...register("totalValue")}
          placeholder="Total Value (optional)"
        />
        {errors.totalValue && (
          <p className="text-sm text-destructive mt-1">
            {errors.totalValue.message}
          </p>
        )}
      </div>
      <div>
        <Input
          type="date"
          {...register("expectedCloseDate")}
          placeholder="Expected Close Date"
        />
        {errors.expectedCloseDate && (
          <p className="text-sm text-destructive mt-1">
            {errors.expectedCloseDate.message}
          </p>
        )}
      </div>
      <div>
        <select
          {...register("stage")}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {stages.map((stage) => (
            <option key={stage.value} value={stage.value}>
              {stage.label}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Save Opportunity"}
      </Button>
    </form>
  );
}
