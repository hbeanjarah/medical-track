# Medical Tracking Application

## Tech Stack

- **Backend**: NestJS, Prisma ORM, PostgreSQL, Passport.js (JWT authentication)
- **Frontend**: Next.js 16, Orval, React 19, TanStack Query, Tailwind CSS
- **Infrastructure**: Docker, Docker Compose, Nginx

## Prerequisites

- Docker & Docker Compose
- Node.js 22+ and pnpm

## Setup Instructions

### 1. Configure /etc/hosts

Add the following entry to your `/etc/hosts` file:

```bash
sudo nano /etc/hosts
```

Add this line:

```
127.0.0.1   medical.tracking.local
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```env
# Database
POSTGRES_USER=******
POSTGRES_PASSWORD=*********
POSTGRES_DB=********

# Backend
DATABASE_URL=postgresql://****:*****@db:5432/********
CORS_ORIGINS=http://medical.tracking.local
JWT_SECRET=******

# Frontend
NEXT_PUBLIC_API_URL=http://medical.tracking.local
```

Create a `.env` file in the `/back` directory:

```env
DATABASE_URL=postgresql://*******:*******@db:5432/*****
```

### 3. Run with Docker Compose

```bash
docker-compose up --build
```

### 4. Access the Application

```
http://medical.tracking.local
```

API documentation is available at:

```
http://medical.tracking.local/api/docs
```

## Local Development (without Docker)

### Backend

```bash
cd back
pnpm install
pnpm migrate:dev
pnpm start:dev
```

### Frontend

```bash
cd front
pnpm install
pnpm api:generate
pnpm dev
```
