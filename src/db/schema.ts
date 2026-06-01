import {
  decimal,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("user", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").unique().notNull(),
  name: text("name"),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const accounts = pgTable(
  "account",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    website: text("website"),
    industry: text("industry"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("idx_account_name").on(table.name)],
);

export const contacts = pgTable(
  "contact",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    accountId: uuid("account_id").references(() => accounts.id),
    firstName: text("first_name"),
    lastName: text("last_name"),
    jobTitle: text("job_title"),
    email: text("email"),
    mobilePhone: text("mobile_phone"),
    businessPhone: text("business_phone"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("idx_contact_account").on(table.accountId)],
);

export const opportunities = pgTable(
  "opportunity",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    accountId: uuid("account_id").references(() => accounts.id),
    primaryContactId: uuid("primary_contact_id").references(() => contacts.id),
    ownerUserId: uuid("owner_user_id")
      .references(() => users.id)
      .notNull(),
    name: text("name").notNull(),
    stage: text("stage").default("qualification").notNull(),
    totalValue: decimal("total_value", { precision: 10, scale: 2 }),
    expectedCloseDate: timestamp("expected_close_date", { mode: "string" }),
    closeDate: timestamp("close_date", { mode: "string" }),
    metadata: jsonb("metadata").default({}),
    createdAt: timestamp("created_at", { mode: "string" }).defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "string" }).defaultNow(),
  },
  (table) => [
    index("idx_opp_stage_owner").on(table.stage, table.ownerUserId),
    index("idx_opp_account").on(table.accountId),
  ],
);

export const activities = pgTable(
  "activity",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    opportunityId: uuid("opportunity_id").references(() => opportunities.id),
    stage: text("stage").default("qualification"),
    type: text("type").notNull().default("note"),
    description: text("description"),
    status: text("status").default("not_started"),
    assignedTo: uuid("assigned_to"),
    createdAt: timestamp("created_at", { mode: "string" }).defaultNow(),
    completedAt: timestamp("completed_at", { mode: "string" }),
  },
  (table) => [index("idx_activity_opp").on(table.opportunityId)],
);

export type User = typeof users.$inferSelect;
export type Account = typeof accounts.$inferSelect;
export type Contact = typeof contacts.$inferSelect;
export type Opportunity = typeof opportunities.$inferSelect;
export type Activity = typeof activities.$inferSelect;
