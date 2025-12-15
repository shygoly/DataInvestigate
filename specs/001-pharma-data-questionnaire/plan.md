# Implementation Plan: Pharma Data Requirements Intelligent Questionnaire

**Branch**: `001-pharma-data-questionnaire` | **Date**: 2025-12-14 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-pharma-data-questionnaire/spec.md`

## Summary

Build an intelligent, dynamic questionnaire application that captures pharmaceutical company data requirements. The system uses a trigger-rule engine to adaptively present relevant questions based on company type and business stage, generating actionable data requirement profiles for sales enablement.

**Technical Approach**: Next.js full-stack application with PostgreSQL database, featuring:
- React frontend with card-based question UI
- Next.js API routes for questionnaire engine
- PostgreSQL for session persistence, question bank, and contact requests
- Rule-based question filtering engine

## Technical Context

**Language/Version**: TypeScript 5.x / Node.js 20.x
**Primary Dependencies**: Next.js 14, React 18, Prisma ORM, TailwindCSS
**Storage**: PostgreSQL (localhost:5432, user: mac)
**Testing**: Jest + React Testing Library + Playwright (E2E)
**Target Platform**: Web (modern browsers: Chrome, Safari, Firefox, Edge)
**Project Type**: Web application (Next.js monolith)
**Performance Goals**: <1s page transitions, 100 concurrent users
**Constraints**: 3-minute completion time, 6-10 questions per session
**Scale/Scope**: ~14 questions in bank, 8 categories, single-language (Chinese)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The constitution template has not been customized for this project. Using default best practices:

| Principle | Status | Notes |
|-----------|--------|-------|
| Simplicity | PASS | Single Next.js app, no microservices |
| Testability | PASS | Jest + RTL + Playwright planned |
| Self-contained | PASS | All features in one deployable unit |
| Clear purpose | PASS | Single purpose: data requirement capture |

**Gate Status**: PASSED - No violations requiring justification.

## Project Structure

### Documentation (this feature)

```text
specs/001-pharma-data-questionnaire/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (API contracts)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── app/                     # Next.js App Router
│   ├── page.tsx            # Welcome page
│   ├── questionnaire/
│   │   └── page.tsx        # Dynamic questionnaire flow
│   ├── results/
│   │   └── [sessionId]/
│   │       └── page.tsx    # Profile results page
│   ├── admin/
│   │   ├── page.tsx        # Admin dashboard
│   │   └── questions/
│   │       └── page.tsx    # Question bank management
│   └── api/
│       ├── sessions/
│       │   └── route.ts    # Session CRUD
│       ├── questions/
│       │   └── route.ts    # Question bank API
│       ├── answers/
│       │   └── route.ts    # Answer submission
│       ├── profiles/
│       │   └── route.ts    # Profile generation
│       └── contacts/
│           └── route.ts    # Contact request handling
├── components/
│   ├── questionnaire/
│   │   ├── QuestionCard.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── OptionSelector.tsx
│   │   └── NavigationControls.tsx
│   ├── results/
│   │   ├── ProfileCard.tsx
│   │   ├── DownloadButton.tsx
│   │   └── ContactForm.tsx
│   └── admin/
│       ├── QuestionList.tsx
│       ├── QuestionEditor.tsx
│       └── TriggerRuleEditor.tsx
├── lib/
│   ├── db/
│   │   └── prisma.ts       # Prisma client singleton
│   ├── engine/
│   │   ├── triggerEvaluator.ts   # Rule evaluation logic
│   │   ├── questionSelector.ts   # Next question selection
│   │   └── profileGenerator.ts   # Profile calculation
│   ├── email/
│   │   └── sender.ts       # Email notification service
│   └── utils/
│       └── confidence.ts   # Confidence score calculation
├── types/
│   └── index.ts            # TypeScript type definitions
└── prisma/
    ├── schema.prisma       # Database schema
    └── seed.ts             # Question bank seed data

tests/
├── unit/
│   ├── engine/
│   │   ├── triggerEvaluator.test.ts
│   │   ├── questionSelector.test.ts
│   │   └── profileGenerator.test.ts
│   └── utils/
│       └── confidence.test.ts
├── integration/
│   └── api/
│       ├── sessions.test.ts
│       ├── answers.test.ts
│       └── profiles.test.ts
└── e2e/
    ├── questionnaire-flow.spec.ts
    └── admin-management.spec.ts
```

**Structure Decision**: Next.js App Router monolith structure chosen for simplicity. All frontend and backend code colocated in single deployable unit. Prisma ORM for type-safe database access.

## Complexity Tracking

No violations to justify - design follows simplicity principle.
