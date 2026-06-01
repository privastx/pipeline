# CRM Implementation Plan

## Phase 1: Foundation

- [x] Update `project_prompt.md` with CRM details
- [x] Create `forms.md` module doc
- [x] Set up `.env` with placeholder DB credentials
- [x] Install dependencies (next-auth, drizzle-orm, pg, react-hook-form, zod, @hookform/resolvers)
- [x] Create Drizzle schema (`src/db/schema.ts`)
- [x] Create Drizzle config (`drizzle.config.ts`)
- [x] Create DB client (`src/db/index.ts`)
- [x] Create Zod auth schemas (`src/schemas/auth.ts`)
- [x] Set up NextAuth (JWT strategy, email/password)
- [x] Create auth API route (`src/app/api/auth/[...nextauth]/route.ts`)
- [x] Create auth helper (`src/lib/auth-helpers.ts`)
- [x] Create auth pages (login, register)
- [x] Extend app store for auth state
- [x] Create root layout auth check
- [x] Update sidebar nav items for CRM
- [x] Create dashboard, accounts, contacts, opportunities pages

## Phase 2: Accounts & Contacts CRUD

- [x] Create account/contact Zod schemas
- [x] Create account/contact server actions
- [x] Create account form component
- [x] Accounts list page (`/accounts`)
- [x] Account detail page (`/accounts/[id]`)
- [x] Contacts list on account detail

## Phase 3: Opportunities & Pipeline

- [x] Create opportunity/activity Zod schemas
- [x] Create opportunity/activity server actions
- [x] Create opportunity form component
- [x] Create activity form component
- [x] Opportunities list page (`/opportunities`)
- [x] Opportunity detail page (`/opportunities/[id]`)
- [x] Pipeline stage visualization
- [x] Stage transition logic with validation
- [x] JSONB metadata handling

## Phase 4: Activities & Dashboard Polish

- [x] Activities tab on opportunity detail
- [x] Inline activity creation/editing
- [x] Settings page
- [x] Seed data script (`npm run seed`)
