import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { contacts } from "@/db/schema";
import { authResponse, getAuthUser } from "@/lib/auth-api";
import { contactFormSchema } from "@/schemas/contact";

export async function GET(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const auth = await getAuthUser(request);
    const unauthorized = authResponse(auth);
    if (unauthorized) return unauthorized;

    const result = await db
      .select()
      .from(contacts)
      .where(eq(contacts.id, params.id))
      .limit(1);

    const contact = result[0] || null;
    if (!contact) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 });
    }

    return NextResponse.json(contact);
  } catch (error) {
    console.error("Failed to fetch contact:", error);
    return NextResponse.json(
      { error: "Failed to fetch contact" },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const auth = await getAuthUser(request);
    const unauthorized = authResponse(auth);
    if (unauthorized) return unauthorized;

    const body = await request.json();
    const validated = contactFormSchema.parse(body);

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
      .where(eq(contacts.id, params.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    console.error("Failed to update contact:", error);
    return NextResponse.json(
      { error: "Failed to update contact" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const auth = await getAuthUser(request);
    const unauthorized = authResponse(auth);
    if (unauthorized) return unauthorized;

    await db.delete(contacts).where(eq(contacts.id, params.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete contact:", error);
    return NextResponse.json(
      { error: "Failed to delete contact" },
      { status: 500 },
    );
  }
}
