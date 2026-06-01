import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import CredentialsProvider from "next-auth/providers/credentials";
import { Pool } from "pg";

import { users } from "@/db/schema";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
});
const db = drizzle(pool);

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;

        // For demo: admin@pipeline.com / admin
        if (email === "admin@pipeline.com") {
          const dbUsers = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);
          if (dbUsers.length > 0) {
            return {
              id: dbUsers[0].id,
              name: dbUsers[0].name,
              email: dbUsers[0].email,
            };
          }
          return null;
        }

        // Check database for real users
        const dbUsers = await db
          .select()
          .from(users)
          .where(eq(users.email, email))
          .limit(1);
        if (dbUsers.length === 0) {
          return null;
        }

        // In production, compare hashed passwords here
        // For now, accept any password for DB users (demo mode)
        return {
          id: dbUsers[0].id,
          name: dbUsers[0].name,
          email: dbUsers[0].email,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt" as const,
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    // @ts-expect-error NextAuth v4 callback types are overly strict
    async jwt({ token, user }) {
      if (user) {
        (token as Record<string, unknown>).id = user.id;
      }
      return token;
    },
    // @ts-expect-error NextAuth v4 callback types are overly strict
    async session({ session, token }) {
      if (session.user) {
        (session.user as Record<string, unknown>).id = token.id as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
