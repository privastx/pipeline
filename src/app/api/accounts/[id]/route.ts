import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { accounts } from "@/db/schema";
import { authResponse, getAuthUser } from "@/lib/auth-api";
import { accountFormSchema } from "@/schemas/account";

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
      .from(accounts)
      .where(eq(accounts.id, params.id))
      .limit(1);

    const account = result[0] || null;
    if (!account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    return NextResponse.json(account);
  } catch (error) {
    console.error("Failed to fetch account:", error);
    return NextResponse.json(
      { error: "Failed to fetch account" },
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
    const validated = accountFormSchema.parse(body);

    await db
      .update(accounts)
      .set({
        name: validated.name,
        website: validated.website || null,
        industry: validated.industry || null,
      })
      .where(eq(accounts.id, params.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    console.error("Failed to update account:", error);
    return NextResponse.json(
      { error: "Failed to update account" },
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

    await db.delete(accounts).where(eq(accounts.id, params.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete account:", error);
    return NextResponse.json(
      { error: "Failed to delete account" },
      { status: 500 },
    );
  }
}
