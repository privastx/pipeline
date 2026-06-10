import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { opportunities } from "@/db/schema";
import { authResponse, getAuthUser } from "@/lib/auth-api";
import { opportunityFormSchema } from "@/schemas/opportunity";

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
      .from(opportunities)
      .where(eq(opportunities.id, params.id))
      .limit(1);

    const opportunity = result[0] || null;
    if (!opportunity) {
      return NextResponse.json(
        { error: "Opportunity not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(opportunity);
  } catch (error) {
    console.error("Failed to fetch opportunity:", error);
    return NextResponse.json(
      { error: "Failed to fetch opportunity" },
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
    const validated = opportunityFormSchema.partial().parse(body);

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
      .where(eq(opportunities.id, params.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    console.error("Failed to update opportunity:", error);
    return NextResponse.json(
      { error: "Failed to update opportunity" },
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

    await db.delete(opportunities).where(eq(opportunities.id, params.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete opportunity:", error);
    return NextResponse.json(
      { error: "Failed to delete opportunity" },
      { status: 500 },
    );
  }
}
