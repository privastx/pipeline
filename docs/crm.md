# CRM V1 MVP Requirements Specification

## 1. Project Overview & Scope

**Goal:** Deliver a lightweight, owner-driven CRM focused on the Account → Contact → Opportunity sales workflow, with a visual pipeline, embedded activity tracking, and flexible metadata.

**Core Philosophy:**

- Linear, stage-gated pipeline
- Activities/Notes scoped strictly to the opportunity view
- `owner_id` as a workflow assignment field (no RBAC/admin in V1)
- JSONB for tags & custom fields (validated server-side)

---

## 2. Core Data Model (Drizzle ORM)

All entities use UUIDs, ISO timestamps, and strict enums. Indexes added for query performance.

```ts
// db/schema.ts
import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  decimal,
  index,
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
    expectedCloseDate: timestamp("expected_close_date"),
    closeDate: timestamp("close_date"),
    metadata: jsonb("metadata").default({}),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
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
    type: text("type").notNull().default("note"), // "note" | "task"
    description: text("description"),
    status: text("status").default("not_started"), // "not_started" | "completed"
    assignedTo: uuid("assigned_to"), // user.id or contact.id
    createdAt: timestamp("created_at").defaultNow(),
    completedAt: timestamp("completed_at"),
  },
  (table) => [index("idx_activity_opp").on(table.opportunityId)],
);
```

### JSONB Metadata Structure

```json
{
  "tags": ["hot_lead", "webinar_2023", "needs_legal"],
  "custom": {
    "budget_range": "50k-100k",
    "decision_timeline": "Q3",
    "competitor": "Salesforce"
  }
}
```

Validated via Zod on every write. No UI builders in V1.

---

## 3. Pipeline & Stage Workflows

| Stage           | Purpose                                            | Required Fields on Entry                | Transition Rules                              |
| --------------- | -------------------------------------------------- | --------------------------------------- | --------------------------------------------- |
| `qualification` | Assess credibility, budget, authority, timeline    | `name`, `accountId`                     | Can move forward only. No backward movement.  |
| `presentation`  | Requirements deep dive, demo, technical validation | At least 1 logged activity or note      | Can roll back to qualification if fit unclear |
| `proposal`      | Pricing, ROI, alignment, counteroffers             | `totalValue`, `expectedCloseDate`       | Can roll back to presentation                 |
| `contracting`   | Legal review, procurement, signature process       | `metadata.legal_notes` (optional JSONB) | Can roll back to proposal                     |
| `closed_won`    | Deal signed, revenue recognized, handoff           | `closeDate` ≤ today                     | Terminal. No further transitions.             |

**Metrics (V1 Calculations):**

- `daysInFunnel` = now() - createdAt
- `daysInStage` = now() - updatedAt (or custom stage timestamp if added later)
- `pipelineValue` = SUM(totalValue WHERE stage != 'closed_won' AND stage != 'closed_lost')

---

## 4. UI/UX Navigation & Tab Structure

### Routes

- `/accounts` → List view (table, search, filter by name/industry)
- `/accounts/[id]` → Account detail → nested contact list
- `/opportunities` → List view (table, filter by stage/owner/status)
- `/opportunities/[id]` → Opportunity detail page (core workflow)

### Opportunity Detail Page Tabs

| Tab        | Content                                                                                                  | Data Source                                        |
| ---------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Overview   | Pipeline stage badge, value, close dates, key metrics                                                    | `opportunities`                                    |
| Details    | Account, primary contact, JSONB metadata (tags/custom fields rendered as badges/keys)                    | `accounts`, `contacts`, `opportunities.metadata`   |
| Activities | Embedded list of notes & tasks. Add inline form. Shows: type, description, status, assignee, timestamps. | `activities` (scoped to `opportunityId`)           |
| History    | Auto-generated stage transition log + timestamps                                                         | `opportunities.updatedAt` + server-side audit view |

**Activities UI Rules:**

- No separate `/activities` route
- Inline create/edit (type dropdown, textarea, status toggle)
- Simple Drizzle query: `SELECT * FROM activities WHERE opportunityId = $id ORDER BY createdAt DESC`

---

## 5. Auth & Access Control (MVP)

| Component        | Implementation                                              |
| ---------------- | ----------------------------------------------------------- |
| Auth Provider    | NextAuth (JWT strategy)                                     |
| Record Ownership | `ownerUserId` auto-set on creation (session.user.id)        |
| Access Pattern   | `canEdit(record.ownerUserId === session.user.id)`           |
| Permissions      | No roles, teams, or admin panels. Workflow assignment only. |
| Session          | Server-side auth() checks on every route/server action      |

---

## 6. Technical Constraints & Guidelines

- **ORM:** Drizzle ORM + drizzle-kit for migrations
- **Validation:** Zod schemas for all form payloads. Mirror Zod → Drizzle types.
- **State Management:** Optimistic UI for stage/tags. `revalidatePath()` on success.
- **Search/Filter:** `ilike` + full-text indexes on name, email, stage. Pagination via offset/limit.
- **Server Actions:** All mutations (create, update, delete) go through `actions/` dir with auth gates.
- **JSONB Handling:** Read/write via Drizzle `sql` or native metadata access. Validate shape client → server.

---

## 7. V1 Definition of Done

- Users can authenticate via NextAuth & see their own records
- Create/Edit/Delete Accounts & Contacts (attached to accounts)
- Create/Edit/Delete Opportunities linked to accounts & primary contacts
- Visual pipeline with 5 stages + transition validation
- Embedded Activities/Notes tab with inline creation & status toggle
- JSONB metadata with tags & custom fields (validated, readable)
- Dashboard/Opportunity list shows stage, value, owner, days in funnel
- All CRUD operations use Drizzle + Zod + Server Actions
- Zero RBAC, zero integrations, zero global activity feeds

---

## 8. Explicitly Out of Scope (V2+)

- Email/Calendar sync & native integrations
- Role-based permissions, teams, or admin panels
- Drag-and-drop pipeline UI
- ML-based predictive scoring / AI tagging
- File attachments, comments, @mentions, real-time collaboration
- Exportable reports, CSV/Excel, or BI connectors
- Custom stage builders or multi-pipeline support
