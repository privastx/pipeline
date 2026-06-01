"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { opportunities } from "@/db/schema";
import { auth } from "@/lib/auth-helpers";
import {
  opportunityFormSchema,
  type OpportunityFormValues,
} from "@/schemas/opportunity";

export async function getOpportunities() {
  try {
    return await db
      .select()
      .from(opportunities)
      .orderBy(opportunities.createdAt);
  } catch (error) {
    console.error("Failed to fetch opportunities:", error);
    return [];
  }
}

export async function getOpportunityById(id: string) {
  try {
    const result = await db
      .select()
      .from(opportunities)
      .where(eq(opportunities.id, id))
      .limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("Failed to fetch opportunity:", error);
    return null;
  }
}

export async function createOpportunity(data: OpportunityFormValues) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const validated = opportunityFormSchema.parse(data);
    const newOpp = await db
      .insert(opportunities)
      .values({
        name: validated.name,
        accountId: validated.accountId,
        primaryContactId: validated.primaryContactId || null,
        ownerUserId: session.user.id,
        stage: validated.stage,
        totalValue: validated.totalValue || null,
        expectedCloseDate: validated.expectedCloseDate
          ? new Date(validated.expectedCloseDate).toISOString()
          : null,
        closeDate: validated.closeDate
          ? new Date(validated.closeDate).toISOString()
          : null,
        metadata: validated.metadata || {},
      })
      .returning();

    return { success: true, data: newOpp[0] };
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
    console.error("Failed to create opportunity:", error);
    return { success: false, error: "Failed to create opportunity" };
  }
}

export async function updateOpportunity(
  id: string,
  data: Partial<OpportunityFormValues>,
) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const validated = opportunityFormSchema.partial().parse(data);
    await db
      .update(opportunities)
      .set({
        ...validated,
        totalValue: validated.totalValue || null,
        expectedCloseDate: validated.expectedCloseDate
          ? new Date(validated.expectedCloseDate).toISOString()
          : null,
        closeDate: validated.closeDate
          ? new Date(validated.closeDate).toISOString()
          : null,
        primaryContactId: validated.primaryContactId || null,
      })
      .where(eq(opportunities.id, id));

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
    console.error("Failed to update opportunity:", error);
    return { success: false, error: "Failed to update opportunity" };
  }
}

export async function updateOpportunityStage(id: string, stage: string) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const validStages = [
      "qualification",
      "presentation",
      "proposal",
      "contracting",
      "closed_won",
    ];
    if (!validStages.includes(stage)) {
      return { success: false, error: "Invalid stage" };
    }

    await db
      .update(opportunities)
      .set({
        stage,
        closeDate: stage === "closed_won" ? new Date().toISOString() : null,
      })
      .where(eq(opportunities.id, id));

    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    console.error("Failed to update opportunity stage:", error);
    return { success: false, error: "Failed to update stage" };
  }
}

export async function deleteOpportunity(id: string) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    await db.delete(opportunities).where(eq(opportunities.id, id));
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    console.error("Failed to delete opportunity:", error);
    return { success: false, error: "Failed to delete opportunity" };
  }
}
