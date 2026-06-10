import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { activities } from "@/db/schema";
import { authResponse, getAuthUser } from "@/lib/auth-api";
import { activityFormSchema } from "@/schemas/activity";

export async function GET(request: Request) {
  try {
    const auth = await getAuthUser(request);
    const unauthorized = authResponse(auth);
    if (unauthorized) return unauthorized;

    const { searchParams } = new URL(request.url);
    const opportunityId = searchParams.get("opportunityId");

    if (!opportunityId) {
      return NextResponse.json(
        { error: "opportunityId query parameter is required" },
        { status: 400 },
      );
    }

    const result = await db
      .select()
      .from(activities)
      .where(eq(activities.opportunityId, opportunityId))
      .orderBy(activities.createdAt);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch activities:", error);
    return NextResponse.json(
      { error: "Failed to fetch activities" },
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
    const validated = activityFormSchema.parse(body);

    const newActivity = await db
      .insert(activities)
      .values({
        opportunityId: validated.opportunityId,
        stage: validated.stage || "qualification",
        type: validated.type,
        description: validated.description,
        status: validated.status,
        assignedTo: validated.assignedTo || null,
      })
      .returning();

    return NextResponse.json(newActivity[0], { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    console.error("Failed to create activity:", error);
    return NextResponse.json(
      { error: "Failed to create activity" },
      { status: 500 },
    );
  }
}
