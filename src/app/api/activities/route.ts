import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { db } from "@/db";
import { activities } from "@/db/schema";
import { authOptions } from "@/lib/auth";
import { activityFormSchema } from "@/schemas/activity";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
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
