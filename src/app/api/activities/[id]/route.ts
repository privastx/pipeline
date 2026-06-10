import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { activities } from "@/db/schema";
import { authResponse, getAuthUser } from "@/lib/auth-api";
import { activityFormSchema } from "@/schemas/activity";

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
      .from(activities)
      .where(eq(activities.id, params.id))
      .limit(1);

    const activity = result[0] || null;
    if (!activity) {
      return NextResponse.json(
        { error: "Activity not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(activity);
  } catch (error) {
    console.error("Failed to fetch activity:", error);
    return NextResponse.json(
      { error: "Failed to fetch activity" },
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
    const validated = activityFormSchema.partial().parse(body);

    await db
      .update(activities)
      .set({
        ...validated,
        stage: validated.stage || "qualification",
        assignedTo: validated.assignedTo || null,
        completedAt:
          validated.status === "completed" ? new Date().toISOString() : null,
      })
      .where(eq(activities.id, params.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    console.error("Failed to update activity:", error);
    return NextResponse.json(
      { error: "Failed to update activity" },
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

    await db.delete(activities).where(eq(activities.id, params.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete activity:", error);
    return NextResponse.json(
      { error: "Failed to delete activity" },
      { status: 500 },
    );
  }
}
