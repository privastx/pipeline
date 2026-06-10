# Pipeline CRM

A lightweight, full-stack CRM application built with Next.js 14, focused on the Account → Contact → Opportunity sales workflow with a visual pipeline, embedded activity tracking, and flexible metadata.

![Screenshot](docs/screenshots/screenshot.png)

![Screenshot1](docs/screenshots/screenshot1.png)

## Quick Start

```bash
npm install
cp .env.example .env
# Update .env with your PostgreSQL credentials
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

Credentials - admin@pipeline.com / admin

## Features

- **Authentication** — User signup/login with NextAuth (JWT strategy, email/password)
- **Accounts** — Full CRUD for company/account management
- **Contacts** — Manage contacts linked to accounts
- **Opportunities** — Track deals through a 5-stage pipeline (qualification → presentation → proposal → contracting → closed_won)
- **Activities** — Log notes and activities scoped to opportunities
- **Dashboard** — Overview with total accounts, contacts, active opportunities, and pipeline value
- **Metadata** — JSONB fields for tags and custom fields, validated with Zod
- **Responsive** — Dashboard layout with sidebar navigation

## REST API

All API endpoints require authentication via NextAuth session. The endpoints use `getServerSession` to validate the session and reject requests with a `401 Unauthorized` response if no valid session exists.

### Authentication

The app uses NextAuth with JWT strategy and credentials provider. All API endpoints accept either session cookies or bearer tokens.

**Session cookie (browser context):** Requests made from the frontend automatically include the NextAuth session cookie.

**Bearer token (external API / TUI):** Exchange credentials for a JWT token, then pass it in the `Authorization` header.

```bash
# Step 1: Get a token
curl -X POST http://localhost:3000/api/auth/token \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@pipeline.com","password":"admin"}'

# Step 2: Use the token
curl http://localhost:3000/api/accounts \
  -H "Authorization: Bearer <token>"
```

Tokens expire after 7 days. Set `JWT_SECRET` or `NEXTAUTH_SECRET` in `.env` to configure the signing key.

### Accounts

| Method | Endpoint            | Description       |
| ------ | ------------------- | ----------------- |
| GET    | `/api/accounts`     | List all accounts |
| POST   | `/api/accounts`     | Create an account |
| GET    | `/api/accounts/:id` | Get account by ID |
| PUT    | `/api/accounts/:id` | Update an account |
| DELETE | `/api/accounts/:id` | Delete an account |

**Create/Update body:**

```json
{
  "name": "Acme Corp",
  "website": "https://acme.com",
  "industry": "Technology"
}
```

### Contacts

| Method | Endpoint            | Description       |
| ------ | ------------------- | ----------------- |
| GET    | `/api/contacts`     | List all contacts |
| POST   | `/api/contacts`     | Create a contact  |
| GET    | `/api/contacts/:id` | Get contact by ID |
| PUT    | `/api/contacts/:id` | Update a contact  |
| DELETE | `/api/contacts/:id` | Delete a contact  |

**Query params:** `?accountId=` — filter contacts by account

**Create/Update body:**

```json
{
  "accountId": "uuid",
  "firstName": "John",
  "lastName": "Doe",
  "jobTitle": "CTO",
  "email": "john@acme.com",
  "mobilePhone": "+1234567890",
  "businessPhone": "+0987654321"
}
```

### Opportunities

| Method | Endpoint                 | Description            |
| ------ | ------------------------ | ---------------------- |
| GET    | `/api/opportunities`     | List all opportunities |
| POST   | `/api/opportunities`     | Create an opportunity  |
| GET    | `/api/opportunities/:id` | Get opportunity by ID  |
| PUT    | `/api/opportunities/:id` | Update an opportunity  |
| DELETE | `/api/opportunities/:id` | Delete an opportunity  |

**Create/Update body:**

```json
{
  "name": "Acme Enterprise Deal",
  "accountId": "uuid",
  "primaryContactId": "uuid",
  "stage": "qualification",
  "totalValue": "50000.00",
  "expectedCloseDate": "2025-06-01T00:00:00Z",
  "metadata": {}
}
```

Valid stages: `qualification`, `presentation`, `proposal`, `contracting`, `closed_won`

### Activities

| Method | Endpoint              | Description        |
| ------ | --------------------- | ------------------ |
| GET    | `/api/activities`     | List activities    |
| POST   | `/api/activities`     | Create an activity |
| GET    | `/api/activities/:id` | Get activity by ID |
| PUT    | `/api/activities/:id` | Update an activity |
| DELETE | `/api/activities/:id` | Delete an activity |

**Query params:** `?opportunityId=` — required, filter activities by opportunity

**Create/Update body:**

```json
{
  "opportunityId": "uuid",
  "type": "task",
  "description": "Follow up with client",
  "status": "not_started",
  "stage": "qualification",
  "assignedTo": "uuid"
}
```

Valid types: `note`, `task`
Valid statuses: `not_started`, `completed`

### Error Responses

All endpoints return errors in a consistent format:

```json
{ "error": "Description of the error" }
```

Common status codes:

- `400` — Bad request (invalid JSON, validation failure)
- `401` — Unauthorized (missing or invalid session)
- `404` — Not found (resource does not exist)
- `500` — Internal server error

## Tech Stack

**Core:**

- Next.js 14+ (App Router)
- TypeScript 5+ (strict mode)
- PostgreSQL with Drizzle ORM
- NextAuth (JWT strategy)
- Tailwind CSS with dark mode
- Zustand (client state)
- Radix UI + class-variance-authority (UI primitives)
- Sonner (toasts)
- Lucide React (icons)
- React Hook Form + Zod (form validation)

**Tooling:**

- ESLint + Prettier + lint-staged
- Husky + commitlint (Conventional Commits)
- GitHub Actions CI (lint, typecheck, build)

## Project Structure

```
src/
├── actions/            # Server actions (accounts, contacts, opportunities, activities)
├── app/                # Next.js App Router (pages, layouts, API routes)
│   ├── api/auth/       # NextAuth API routes + bearer token issuance
│   └── (dashboard)/    # Protected dashboard routes
├── components/
│   ├── ui/             # Base UI primitives (Button, Input, Card)
│   ├── layout/         # Header, Sidebar
│   ├── common/         # ErrorBoundary, Skeleton, EmptyState
│   ├── accounts/       # Account-specific components
│   ├── contacts/       # Contact-specific components
│   ├── opportunities/  # Opportunity-specific components
│   └── forms/          # Shared form components
├── db/                 # Database connection and Drizzle schema
├── hooks/              # Shared hooks (debounce, local storage, media query)
├── lib/                # Utilities (cn, formatBytes, formatDate, auth helpers, API auth)
├── schemas/            # Zod validation schemas
└── stores/             # Zustand stores
```

## Database Schema

| Table           | Description                                  |
| --------------- | -------------------------------------------- |
| `users`         | Authenticated users                          |
| `accounts`      | Companies/organizations                      |
| `contacts`      | People linked to accounts                    |
| `opportunities` | Deals with stage tracking and metadata       |
| `activities`    | Notes and activities scoped to opportunities |

## Available Scripts

| Script              | Description                    |
| ------------------- | ------------------------------ |
| `npm run dev`       | Start development server       |
| `npm run build`     | Production build               |
| `npm start`         | Start production server        |
| `npm run lint`      | Run ESLint                     |
| `npm run typecheck` | Run TypeScript type checking   |
| `npm run format`    | Format code with Prettier      |
| `npm run seed`      | Seed database with sample data |

## License

MIT
