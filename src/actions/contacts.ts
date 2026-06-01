"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { contacts } from "@/db/schema";
import { auth } from "@/lib/auth-helpers";
import { contactFormSchema, type ContactFormValues } from "@/schemas/contact";

export async function getContacts() {
  try {
    return await db.select().from(contacts).orderBy(contacts.createdAt);
  } catch (error) {
    console.error("Failed to fetch contacts:", error);
    return [];
  }
}

export async function getContactsByAccountId(accountId: string) {
  try {
    return await db
      .select()
      .from(contacts)
      .where(eq(contacts.accountId, accountId))
      .orderBy(contacts.createdAt);
  } catch (error) {
    console.error("Failed to fetch contacts:", error);
    return [];
  }
}

export async function createContact(data: ContactFormValues) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const validated = contactFormSchema.parse(data);
    const newContact = await db
      .insert(contacts)
      .values({
        accountId: validated.accountId,
        firstName: validated.firstName || null,
        lastName: validated.lastName || null,
        jobTitle: validated.jobTitle || null,
        email: validated.email || null,
        mobilePhone: validated.mobilePhone || null,
        businessPhone: validated.businessPhone || null,
      })
      .returning();

    return { success: true, data: newContact[0] };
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
    console.error("Failed to create contact:", error);
    return { success: false, error: "Failed to create contact" };
  }
}

export async function updateContact(id: string, data: ContactFormValues) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    const validated = contactFormSchema.parse(data);
    await db
      .update(contacts)
      .set({
        accountId: validated.accountId,
        firstName: validated.firstName || null,
        lastName: validated.lastName || null,
        jobTitle: validated.jobTitle || null,
        email: validated.email || null,
        mobilePhone: validated.mobilePhone || null,
        businessPhone: validated.businessPhone || null,
      })
      .where(eq(contacts.id, id));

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
    console.error("Failed to update contact:", error);
    return { success: false, error: "Failed to update contact" };
  }
}

export async function deleteContact(id: string) {
  try {
    const session = await auth();
    if (!session) throw new Error("Unauthorized");

    await db.delete(contacts).where(eq(contacts.id, id));
    return { success: true };
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return { success: false, error: "Unauthorized" };
    }
    console.error("Failed to delete contact:", error);
    return { success: false, error: "Failed to delete contact" };
  }
}
