import "dotenv/config";

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import {
  accounts,
  activities,
  contacts,
  opportunities,
  users,
} from "@/db/schema";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const db = drizzle(pool);

async function seed() {
  console.log("Seeding database...");

  // Create a demo user
  const [user] = await db
    .insert(users)
    .values({
      email: "admin@pipeline.com",
      name: "Admin User",
    })
    .onConflictDoNothing()
    .returning();

  if (!user) {
    console.log("User already exists");
    return;
  }

  console.log(`Created user: ${user.email}`);

  // Create demo accounts
  const [account1, account2, account3] = await db
    .insert(accounts)
    .values([
      {
        name: "Acme Corporation",
        website: "https://acme.example.com",
        industry: "Technology",
      },
      {
        name: "Globex Inc.",
        website: "https://globex.example.com",
        industry: "Manufacturing",
      },
      {
        name: "Initech",
        website: "https://initech.example.com",
        industry: "Software",
      },
    ])
    .returning();

  console.log(`Created ${3} accounts`);

  // Create demo contacts
  const contacts1 = await db
    .insert(contacts)
    .values([
      {
        accountId: account1.id,
        firstName: "John",
        lastName: "Doe",
        jobTitle: "CTO",
        email: "john.doe@acme.com",
        mobilePhone: "+1-555-0101",
      },
      {
        accountId: account1.id,
        firstName: "Jane",
        lastName: "Smith",
        jobTitle: "VP Engineering",
        email: "jane.smith@acme.com",
      },
      {
        accountId: account2.id,
        firstName: "Bob",
        lastName: "Wilson",
        jobTitle: "CEO",
        email: "bob.wilson@globex.com",
        mobilePhone: "+1-555-0102",
      },
      {
        accountId: account3.id,
        firstName: "Alice",
        lastName: "Johnson",
        jobTitle: "Director of Sales",
        email: "alice.johnson@initech.com",
      },
    ])
    .returning();

  console.log("Created 4 contacts");

  // Create demo opportunities
  const opp1 = await db
    .insert(opportunities)
    .values({
      name: "Acme Enterprise License",
      accountId: account1.id,
      primaryContactId: contacts1[0]?.id,
      ownerUserId: user.id,
      stage: "proposal",
      totalValue: "150000.00",
      expectedCloseDate: new Date("2025-06-30").toISOString(),
      metadata: {
        tags: ["hot_lead", "enterprise"],
        custom: {
          budget_range: "100k-200k",
          decision_timeline: "Q2 2025",
        },
      },
    })
    .returning();

  const opp2 = await db
    .insert(opportunities)
    .values({
      name: "Globex Cloud Migration",
      accountId: account2.id,
      primaryContactId: contacts1[2]?.id,
      ownerUserId: user.id,
      stage: "qualification",
      totalValue: "250000.00",
      expectedCloseDate: new Date("2025-09-30").toISOString(),
      metadata: {
        tags: ["new_lead"],
        custom: {
          budget_range: "200k-300k",
        },
      },
    })
    .returning();

  const opp3 = await db
    .insert(opportunities)
    .values({
      name: "Initech Software Suite",
      accountId: account3.id,
      primaryContactId: contacts1[3]?.id,
      ownerUserId: user.id,
      stage: "closed_won",
      totalValue: "75000.00",
      expectedCloseDate: new Date("2025-03-15").toISOString(),
      closeDate: new Date("2025-03-15").toISOString(),
      metadata: {
        tags: ["closed_won", "software"],
      },
    })
    .returning();

  console.log("Created 3 opportunities");

  // Create demo activities
  await db.insert(activities).values([
    {
      opportunityId: opp1[0]?.id,
      stage: "proposal",
      type: "note",
      description:
        "Initial discovery call completed. They are interested in enterprise features.",
      status: "completed",
    },
    {
      opportunityId: opp1[0]?.id,
      stage: "proposal",
      type: "task",
      description: "Send proposal with pricing tiers",
      status: "not_started",
    },
    {
      opportunityId: opp2[0]?.id,
      stage: "qualification",
      type: "note",
      description: "Met at conference. They are evaluating cloud providers.",
      status: "completed",
    },
  ]);

  console.log("Created 3 activities");
  console.log("Seeding complete!");

  await pool.end();
}

seed().catch(console.error);
