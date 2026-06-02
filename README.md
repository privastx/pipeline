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
│   ├── api/auth/       # NextAuth API routes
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
├── lib/                # Utilities (cn, formatBytes, formatDate, auth helpers)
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
