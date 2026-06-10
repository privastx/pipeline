import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { accounts } from "@/db/schema";
import { authResponse, getAuthUser } from "@/lib/auth-api";
import { accountFormSchema } from "@/schemas/account";

export async function GET(request: Request) {
  try {
    const auth = await getAuthUser(request);
    const unauthorized = authResponse(auth);
    if (unauthorized) return unauthorized;

    const result = await db.select().from(accounts).orderBy(accounts.createdAt);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch accounts:", error);
    return NextResponse.json(
      { error: "Failed to fetch accounts" },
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
    const validated = accountFormSchema.parse(body);

    const newAccount = await db
      .insert(accounts)
      .values({
        name: validated.name,
        website: validated.website || null,
        industry: validated.industry || null,
      })
      .returning();

    return NextResponse.json(newAccount[0], { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    console.error("Failed to create account:", error);
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 },
    );
  }
}
