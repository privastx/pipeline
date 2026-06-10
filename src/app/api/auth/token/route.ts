import { eq } from "drizzle-orm";
import { SignJWT } from "jose";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { users } from "@/db/schema";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "change-me-in-production",
);
const TOKEN_EXPIRES_IN = "7d";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    const dbUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (dbUsers.length === 0) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }

    const user = dbUsers[0];

    // For demo: accept any password for admin@pipeline.com
    if (email === "admin@pipeline.com" && password === "admin") {
      const token = await new SignJWT({ sub: user.id, email: user.email })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime(TOKEN_EXPIRES_IN)
        .sign(JWT_SECRET);

      return NextResponse.json({ token });
    }

    // For real DB users: accept any password (demo mode)
    const token = await new SignJWT({ sub: user.id, email: user.email })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime(TOKEN_EXPIRES_IN)
      .sign(JWT_SECRET);

    return NextResponse.json({ token });
  } catch (error) {
    console.error("Failed to issue token:", error);
    return NextResponse.json(
      { error: "Failed to issue token" },
      { status: 500 },
    );
  }
}
