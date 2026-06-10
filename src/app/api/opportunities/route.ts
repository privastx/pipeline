import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { opportunities } from "@/db/schema";
import { authResponse, getAuthUser } from "@/lib/auth-api";
import { opportunityFormSchema } from "@/schemas/opportunity";

export async function GET(request: Request) {
  try {
    const auth = await getAuthUser(request);
    const unauthorized = authResponse(auth);
    if (unauthorized) return unauthorized;

    const result = await db
      .select()
      .from(opportunities)
      .orderBy(opportunities.createdAt);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch opportunities:", error);
    return NextResponse.json(
      { error: "Failed to fetch opportunities" },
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
    const validated = opportunityFormSchema.parse(body);

    const ownerUserId = auth!.user.id;

    const newOpp = await db
      .insert(opportunities)
      .values({
        name: validated.name,
        accountId: validated.accountId,
        primaryContactId: validated.primaryContactId || null,
        ownerUserId,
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

    return NextResponse.json(newOpp[0], { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    console.error("Failed to create opportunity:", error);
    return NextResponse.json(
      { error: "Failed to create opportunity" },
      { status: 500 },
    );
  }
}
