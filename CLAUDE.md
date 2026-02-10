# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Full-stack medication tracking application with scheduling and notification features. Monorepo with `back/` (NestJS API), `front/` (Next.js), `nginx/` (reverse proxy), orchestrated via Docker Compose.

## Development Setup

### Docker (recommended)
```bash
# Add to /etc/hosts: 127.0.0.1 medical.tracking.local
# Copy .env.example to .env and fill values
docker-compose up --build
```
Access at http://medical.tracking.local. Nginx routes `/api/*` to backend:8000 and `/*` to frontend:3000.

### Local (without Docker)
```bash
# Backend (port 8000)
cd back && pnpm install && pnpm migrate:dev && pnpm start:dev

# Frontend (port 3000) - requires backend running for API client generation
cd front && pnpm install && pnpm api:generate && pnpm dev
```

## Common Commands

### Backend (`cd back`)
| Command | Description |
|---|---|
| `pnpm start:dev` | Dev server with hot reload |
| `pnpm build` | Production build |
| `pnpm test` | Run unit tests (Jest) |
| `pnpm test:e2e` | Run E2E tests |
| `pnpm lint` | ESLint with auto-fix |
| `pnpm format` | Prettier formatting |
| `pnpm generate` | Regenerate Prisma client |
| `pnpm migrate:dev` | Create/apply dev migration |
| `pnpm migrate:deploy` | Apply migrations (production) |
| `npx prisma studio` | Open Prisma database GUI |

### Frontend (`cd front`)
| Command | Description |
|---|---|
| `pnpm dev` | Dev server with hot reload |
| `pnpm build` | Production build |
| `pnpm lint` | ESLint |
| `pnpm api:generate` | Generate API client from backend OpenAPI spec (backend must be running) |

## Architecture

### Backend (NestJS 11 + Prisma 7 + PostgreSQL 16)

**Modular structure** in `back/src/`:
- **auth/** — JWT authentication with HTTP-only cookies. Passport strategy extracts token from cookies first, then Authorization header. Custom `@CurrentUser()` decorator injects authenticated user.
- **medications/** — CRUD, user-scoped via JWT guard.
- **schedules/** — Medication schedules with frequency enum (ONCE, DAILY, TWICE_DAILY, THREE_TIMES_DAILY, WEEKLY, MONTHLY, AS_NEEDED). Includes `/today` endpoint.
- **notifications/** — Cron job (hourly) auto-generates notifications from active schedules. Supports mark-as-taken/skipped. Status enum: PENDING, SENT, FAILED, ACKNOWLEDGED.
- **prisma/** — Shared Prisma service. Generated client output is at `back/src/generated/prisma/`.

**Key patterns:**
- All endpoints prefixed with `/api`. Swagger docs at `/api/docs` (JSON at `/api/docs-json`).
- DTOs use `class-validator` decorators for request validation (global ValidationPipe).
- Every resource endpoint is protected by `JwtAuthGuard` except auth routes.
- All data is scoped to the authenticated user (userId filter on queries).

### Frontend (Next.js 16 + React 19 + TanStack Query 5)

**App Router** in `front/app/`:
- `(auth)/` — Login and register pages with dedicated layout.
- `(dashboard)/` — Dashboard and medications pages with sidebar navigation layout.
- Middleware (`front/middleware.ts`) handles route protection: redirects unauthenticated users to `/login` and authenticated users away from auth pages.

**Source code** in `front/src/`:
- `api/endpoints/` — **Auto-generated** by Orval from backend OpenAPI spec. Do NOT edit these files manually; run `pnpm api:generate` to regenerate.
- `api/fetcher.ts` — Custom fetch wrapper that includes credentials (cookies) and handles errors.
- `api/hooks/` — Custom hooks wrapping generated endpoints (e.g., `useTodaySchedules`).
- `components/common/` — Reusable UI: buttons, cards, form inputs, modals.
- `hooks/use-auth.ts` — Authentication hook using React Query for user state.
- `providers/query-provider.tsx` — TanStack Query provider (60s stale time, 1 retry).

**Key patterns:**
- **Orval code generation**: Frontend types and React Query hooks are generated from the backend's OpenAPI spec. This ensures end-to-end type safety. After changing backend DTOs/endpoints, regenerate with `pnpm api:generate`.
- Styling uses Tailwind CSS v4 with custom design tokens defined in `front/app/globals.css`.
- Path alias `@/*` maps to `front/src/*`.

### Database Schema (Prisma)

Core models: `User` → `Medication` → `Schedule` → `Notification`. Users can belong to `Household` groups via `HouseholdMember` (with OWNER/MEMBER roles). All relationships cascade on delete from User.

Schema file: `back/prisma/schema.prisma`. Migrations in `back/prisma/migrations/`.

### Docker Compose Services

4 services: `db` (postgres:16-alpine), `back` (NestJS, runs migrations on startup via entrypoint), `front` (Next.js, waits for backend then runs api:generate on startup), `nginx` (reverse proxy with WebSocket support for HMR).

## Tech Stack Reference

- **Runtime**: Node.js 22, pnpm
- **Backend**: NestJS 11, Prisma 7, PostgreSQL 16, Passport JWT, bcrypt, class-validator
- **Frontend**: Next.js 16, React 19, TanStack Query 5, Orval 8, Tailwind CSS 4, Lucide icons
- **Infra**: Docker Compose, Nginx
