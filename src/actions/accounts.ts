"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { accounts } from "@/db/schema";
import { auth } from "@/lib/auth-helpers";
import { accountFormSchema, type AccountFormValues } from "@/schemas/account";

export async function getAccounts() {
  try {
    return await db.select().from(accounts).orderBy(accounts.createdAt);
  } catch (error) {
    console.error("Failed to fetch accounts:", error);
    return [];
  }
}

export async function getAccountById(id: string) {
  try {
    const result = await db
      .select()
      .from(accounts)
      .where(eq(accounts.id, id))
      .limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("Failed to fetch account:", error);
    return null;
  }
}

export async function createAccount(data: AccountFormValues) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const validated = accountFormSchema.parse(data);
    const newAccount = await db
      .insert(accounts)
      .values({
        name: validated.name,
        website: validated.website || null,
        industry: validated.industry || null,
      })
      .returning();

    return { success: true, data: newAccount[0] };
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
    console.error("Failed to create account:", error);
    return { success: false, error: "Failed to create account" };
  }
}

export async function updateAccount(id: string, data: AccountFormValues) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const validated = accountFormSchema.parse(data);
    await db
      .update(accounts)
      .set({
        name: validated.name,
        website: validated.website || null,
        industry: validated.industry || null,
      })
      .where(eq(accounts.id, id));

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
    console.error("Failed to update account:", error);
    return { success: false, error: "Failed to update account" };
  }
}

export async function deleteAccount(id: string) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    await db.delete(accounts).where(eq(accounts.id, id));
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    console.error("Failed to delete account:", error);
    return { success: false, error: "Failed to delete account" };
  }
}
