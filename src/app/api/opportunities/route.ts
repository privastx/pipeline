import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { db } from "@/db";
import { opportunities } from "@/db/schema";
import { authOptions } from "@/lib/auth";
import { opportunityFormSchema } from "@/schemas/opportunity";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validated = opportunityFormSchema.parse(body);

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

    return NextResponse.json(newOpp[0], { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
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
