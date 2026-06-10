import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { contacts } from "@/db/schema";
import { authResponse, getAuthUser } from "@/lib/auth-api";
import { contactFormSchema } from "@/schemas/contact";

export async function GET(request: Request) {
  try {
    const auth = await getAuthUser(request);
    const unauthorized = authResponse(auth);
    if (unauthorized) return unauthorized;

    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get("accountId");

    let result;
    if (accountId) {
      result = await db
        .select()
        .from(contacts)
        .where(eq(contacts.accountId, accountId))
        .orderBy(contacts.createdAt);
    } else {
      result = await db.select().from(contacts).orderBy(contacts.createdAt);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch contacts:", error);
    return NextResponse.json(
      { error: "Failed to fetch contacts" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthUser(request);
    const unauthorized = authResponse(auth);
    if (unauthorized) return unauthorized;

    const body = await request.json();
    const validated = contactFormSchema.parse(body);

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

    return NextResponse.json(newContact[0], { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    console.error("Failed to create contact:", error);
    return NextResponse.json(
      { error: "Failed to create contact" },
      { status: 500 },
    );
  }
}
