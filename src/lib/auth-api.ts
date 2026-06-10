import { jwtVerify } from "jose";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "change-me-in-production",
);

export interface AuthenticatedUser {
  id: string;
  email: string;
}

type AuthResult = {
  user: AuthenticatedUser;
  type: "session" | "bearer";
} | null;

export async function getAuthUser(request: Request): Promise<AuthResult> {
  // Try session cookie first (browser context)
  const session = await getServerSession(authOptions);
  if (session?.user?.id) {
    return {
      user: { id: session.user.id, email: session.user.email || "" },
      type: "session",
    };
  }

  // Try bearer token (external API / TUI context)
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      return {
        user: { id: payload.sub as string, email: payload.email as string },
        type: "bearer",
      };
    } catch {
      return null;
    }
  }

  return null;
}

export function authResponse(user: AuthResult) {
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
