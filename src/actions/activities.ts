"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { activities } from "@/db/schema";
import { auth } from "@/lib/auth-helpers";
import {
  activityFormSchema,
  type ActivityFormValues,
} from "@/schemas/activity";

export async function getActivitiesByOpportunityId(opportunityId: string) {
  try {
    return await db
      .select()
      .from(activities)
      .where(eq(activities.opportunityId, opportunityId))
      .orderBy(activities.createdAt);
  } catch (error) {
    console.error("Failed to fetch activities:", error);
    return [];
  }
}

export async function createActivity(data: ActivityFormValues) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const validated = activityFormSchema.parse(data);
    const newActivity = await db
      .insert(activities)
      .values({
        opportunityId: validated.opportunityId,
        stage: validated.stage || "qualification",
        type: validated.type,
        description: validated.description,
        status: validated.status,
        assignedTo: validated.assignedTo || null,
      })
      .returning();

    return { success: true, data: newActivity[0] };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.issues[0]?.message || "Validation failed",
      };
    }
    console.error("Failed to create activity:", error);
    return { success: false, error: "Failed to create activity" };
  }
}

export async function updateActivity(
  id: string,
  data: Partial<ActivityFormValues>,
) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const validated = activityFormSchema.partial().parse(data);
    await db
      .update(activities)
      .set({
        ...validated,
        stage: validated.stage || "qualification",
        assignedTo: validated.assignedTo || null,
        completedAt:
          validated.status === "completed" ? new Date().toISOString() : null,
      })
      .where(eq(activities.id, id));

    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.issues[0]?.message || "Validation failed",
      };
    }
    console.error("Failed to update activity:", error);
    return { success: false, error: "Failed to update activity" };
  }
}

export async function deleteActivity(id: string) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    await db.delete(activities).where(eq(activities.id, id));
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    console.error("Failed to delete activity:", error);
    return { success: false, error: "Failed to delete activity" };
  }
}
