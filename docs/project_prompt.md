# Pipeline CRM

A lightweight, owner-driven CRM focused on the Account → Contact → Opportunity sales workflow, with a visual pipeline, embedded activity tracking, and flexible metadata.

Use project type: full-stack-multi-user

## Requirements

- User authentication via NextAuth (JWT strategy, email/password)
- PostgreSQL database with Drizzle ORM
- Account, Contact, Opportunity, and Activity entities
- Visual pipeline with 5 stages (qualification → presentation → proposal → contracting → closed_won)
- Embedded activities/notes scoped to opportunity view
- JSONB metadata for tags and custom fields (validated with Zod)
- Server Actions for all CRUD operations
- Zustand for state management
- React Hook Form + Zod for form handling
- Responsive dashboard layout with sidebar navigation

## Notes

- owner_id as workflow assignment field (no RBAC/admin in V1)
- Linear stage-gated pipeline with transition validation
- All mutations go through actions/ directory with auth gates
- Optimistic UI for stage transitions
- Search/filter with ilike + pagination via offset/limit

## Selected Modules

- **auth.md** — Authentication setup (NextAuth JWT, email/password)
- **db.md** — Database schema, Drizzle ORM, migrations, seed data
- **state.md** — Client state (Zustand)
- **forms.md** — Form handling (React Hook Form + Zod validation)
