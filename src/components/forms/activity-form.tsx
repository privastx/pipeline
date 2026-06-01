"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, X } from "lucide-react";
import { useForm } from "react-hook-form";

import { updateActivity } from "@/actions/activities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  activityFormSchema,
  type ActivityFormValues,
} from "@/schemas/activity";

const stages = [
  { value: "qualification", label: "Qualification" },
  { value: "presentation", label: "Presentation" },
  { value: "proposal", label: "Proposal" },
  { value: "contracting", label: "Contracting" },
  { value: "closed_won", label: "Closed Won" },
] as const;

const activityTypes = [
  { value: "note", label: "Note" },
  { value: "task", label: "Task" },
] as const;

interface ActivityFormProps {
  opportunityId: string;
  onSuccess?: () => void;
  initialData?: {
    id: string;
    stage: string;
    type: string;
    description: string | null;
    status: string | null;
  };
  editingId?: string | null;
  onCancel?: () => void;
}

export function ActivityForm({
  opportunityId,
  onSuccess,
  initialData,
  editingId,
  onCancel,
}: ActivityFormProps) {
  const isEditing = !!initialData;

  const defaultValues: ActivityFormValues = initialData
    ? {
        opportunityId,
        stage: initialData.stage as
          | "qualification"
          | "presentation"
          | "proposal"
          | "contracting"
          | "closed_won",
        type: initialData.type as "note" | "task",
        description: initialData.description || "",
        status: initialData.status as "not_started" | "completed",
      }
    : {
        opportunityId,
        type: "note",
        stage: "qualification",
        description: "",
        status: "not_started",
      };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ActivityFormValues>({
    resolver: zodResolver(activityFormSchema),
    defaultValues,
  });

  const onSubmit = async (data: ActivityFormValues) => {
    if (isEditing && editingId) {
      const result = await updateActivity(editingId, data);
      if (result.success) {
        reset();
        onSuccess?.();
      }
    } else {
      const result = await (
        await import("@/actions/activities")
      ).createActivity({
        ...data,
        opportunityId,
      });
      if (result.success) {
        reset();
        onSuccess?.();
      }
    }
  };

  const handleCancel = () => {
    reset();
    onCancel?.();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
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
          {errors.stage && (
            <p className="text-sm text-destructive mt-1">
              {errors.stage.message}
            </p>
          )}
        </div>
        <div>
          <select
            {...register("type")}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {activityTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {errors.type && (
            <p className="text-sm text-destructive mt-1">
              {errors.type.message}
            </p>
          )}
        </div>
        <div>
          <select
            {...register("status")}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="not_started">Not Started</option>
            <option value="completed">Completed</option>
          </select>
          {errors.status && (
            <p className="text-sm text-destructive mt-1">
              {errors.status.message}
            </p>
          )}
        </div>
      </div>
      <div className="flex gap-2">
        <div className="flex-1">
          <Input {...register("description")} placeholder="Description" />
          {errors.description && (
            <p className="text-sm text-destructive mt-1">
              {errors.description.message}
            </p>
          )}
        </div>
        <div className="flex gap-1">
          {isEditing && onCancel && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              <X className="h-4 w-4 mr-1" />
              Cancel
            </Button>
          )}
          <Button type="submit" size="sm" disabled={isSubmitting}>
            <Save className="h-4 w-4 mr-1" />
            {isEditing ? "Update" : "Add Activity"}
          </Button>
        </div>
      </div>
    </form>
  );
}
