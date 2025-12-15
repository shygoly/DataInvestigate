# Quickstart: Pharma Data Requirements Questionnaire

**Feature**: 001-pharma-data-questionnaire
**Date**: 2025-12-14

## Prerequisites

- Node.js 20.x or later
- PostgreSQL 14+ running on localhost:5432
- npm or pnpm

## 1. Database Setup

```bash
# Connect to PostgreSQL and create database
psql -U mac -h localhost -p 5432

# In psql:
CREATE DATABASE pharma_questionnaire;
\q
```

## 2. Project Initialization

```bash
# Create Next.js project
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# Install dependencies
npm install @prisma/client zod nodemailer @react-pdf/renderer
npm install -D prisma @types/nodemailer jest @testing-library/react @playwright/test
```

## 3. Environment Configuration

Create `.env` file in project root:

```env
# Database
DATABASE_URL="postgresql://mac@localhost:5432/pharma_questionnaire"

# Admin
ADMIN_PASSWORD="your-secure-password-here"

# Email (optional for local dev)
SMTP_HOST="smtp.example.com"
SMTP_PORT="587"
SMTP_USER="your-email@example.com"
SMTP_PASS="your-smtp-password"
SALES_EMAIL="sales@example.com"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## 4. Database Migration

```bash
# Initialize Prisma
npx prisma init

# Copy schema from data-model.md to prisma/schema.prisma
# Then generate and migrate
npx prisma generate
npx prisma db push

# Seed question bank
npx prisma db seed
```

## 5. Project Structure Setup

```bash
# Create directory structure
mkdir -p src/app/questionnaire
mkdir -p src/app/results/\[sessionId\]
mkdir -p src/app/admin/questions
mkdir -p src/app/api/sessions
mkdir -p src/app/api/questions
mkdir -p src/app/api/answers
mkdir -p src/app/api/profiles
mkdir -p src/app/api/contacts
mkdir -p src/app/api/admin
mkdir -p src/components/questionnaire
mkdir -p src/components/results
mkdir -p src/components/admin
mkdir -p src/lib/db
mkdir -p src/lib/engine
mkdir -p src/lib/email
mkdir -p src/lib/utils
mkdir -p src/types
mkdir -p tests/unit/engine
mkdir -p tests/integration/api
mkdir -p tests/e2e
```

## 6. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## 7. Verify Setup

### Check Database Connection

```bash
npx prisma studio
```

### Run Tests

```bash
# Unit tests
npm test

# E2E tests
npx playwright test
```

## Key Files to Create First

### Priority 1: Core Engine

1. `src/lib/db/prisma.ts` - Prisma client singleton
2. `src/lib/engine/triggerEvaluator.ts` - Rule evaluation
3. `src/lib/engine/questionSelector.ts` - Next question logic
4. `src/lib/engine/profileGenerator.ts` - Profile calculation

### Priority 2: API Routes

1. `src/app/api/sessions/route.ts` - Session CRUD
2. `src/app/api/answers/route.ts` - Answer submission
3. `src/app/api/profiles/route.ts` - Profile generation

### Priority 3: UI Components

1. `src/components/questionnaire/QuestionCard.tsx`
2. `src/components/questionnaire/ProgressBar.tsx`
3. `src/components/results/ProfileCard.tsx`

## Common Commands

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Start production server

# Database
npx prisma studio    # Open Prisma Studio
npx prisma db push   # Push schema changes
npx prisma db seed   # Seed database

# Testing
npm test             # Run unit tests
npm run test:e2e     # Run E2E tests
npm run test:watch   # Watch mode

# Code Quality
npm run lint         # ESLint
npm run format       # Prettier
```

## Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL is running
pg_isready -h localhost -p 5432

# Check database exists
psql -U mac -h localhost -p 5432 -l
```

### Prisma Issues

```bash
# Regenerate client
npx prisma generate

# Reset database (WARNING: deletes data)
npx prisma db push --force-reset
```

### Port Already in Use

```bash
# Find process on port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```
