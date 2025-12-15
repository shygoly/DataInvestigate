# Tasks: Pharma Data Requirements Intelligent Questionnaire

**Input**: Design documents from `/specs/001-pharma-data-questionnaire/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/api.yaml

**Tests**: Not explicitly requested in spec. Including minimal validation tests with implementation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4, US5)
- Include exact file paths in descriptions

## Tech Stack Reference

- **Framework**: Next.js 14 (App Router) + React 18
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL (localhost:5432, user: mac)
- **ORM**: Prisma
- **Styling**: TailwindCSS
- **Email**: Nodemailer
- **PDF**: @react-pdf/renderer

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Initialize Next.js 14 project with TypeScript, TailwindCSS, ESLint, App Router in repository root
- [x] T002 Install core dependencies: @prisma/client, zod, nodemailer, @react-pdf/renderer
- [x] T003 [P] Install dev dependencies: prisma, @types/nodemailer, jest, @testing-library/react, @playwright/test
- [x] T004 [P] Create .env file with DATABASE_URL, ADMIN_PASSWORD, SMTP settings per quickstart.md
- [x] T005 [P] Create .env.example with placeholder values for documentation
- [x] T006 [P] Configure ESLint and Prettier for TypeScript/React

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T007 Create Prisma schema from data-model.md in src/prisma/schema.prisma
- [x] T008 Run prisma generate and prisma db push to create database tables
- [x] T009 Create Prisma client singleton in src/lib/db/prisma.ts
- [x] T010 [P] Create TypeScript types from data-model.md in src/types/index.ts
- [x] T011 [P] Create question bank seed data in src/prisma/seed.ts with all 14 questions
- [x] T012 Run database seed to populate question bank
- [x] T013 [P] Create base API error handling utility in src/lib/utils/apiError.ts
- [x] T014 [P] Create Zod validation schemas in src/lib/validation/schemas.ts
- [x] T015 Create directory structure per plan.md: src/app/, src/components/, src/lib/engine/

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Complete Dynamic Questionnaire Flow (Priority: P1) 🎯 MVP

**Goal**: Users can complete an adaptive questionnaire that dynamically presents relevant questions based on company type and stage selection.

**Independent Test**: Complete questionnaire as different company types and verify different question paths are shown.

### Core Engine for User Story 1

- [x] T016 [P] [US1] Implement confidence score calculator in src/lib/utils/confidence.ts
- [x] T017 [P] [US1] Implement trigger rule evaluator in src/lib/engine/triggerEvaluator.ts
- [x] T018 [US1] Implement question selector (uses trigger evaluator) in src/lib/engine/questionSelector.ts
- [x] T019 [US1] Implement progress calculator in src/lib/engine/progressCalculator.ts

### API Routes for User Story 1

- [x] T020 [US1] Create session API route (POST create, GET by id) in src/app/api/sessions/route.ts
- [x] T021 [US1] Create session [sessionId] route in src/app/api/sessions/[sessionId]/route.ts
- [x] T022 [US1] Create next question API route in src/app/api/sessions/[sessionId]/next/route.ts
- [x] T023 [US1] Create answer submission API route in src/app/api/sessions/[sessionId]/answers/route.ts
- [x] T024 [US1] Create progress API route in src/app/api/sessions/[sessionId]/progress/route.ts
- [x] T025 [P] [US1] Create questions list API route in src/app/api/questions/route.ts

### UI Components for User Story 1

- [x] T026 [P] [US1] Create QuestionCard component in src/components/questionnaire/QuestionCard.tsx
- [x] T027 [P] [US1] Create ProgressBar component in src/components/questionnaire/ProgressBar.tsx
- [x] T028 [P] [US1] Create OptionSelector component (single/multi choice) in src/components/questionnaire/OptionSelector.tsx
- [x] T029 [P] [US1] Create NavigationControls component in src/components/questionnaire/NavigationControls.tsx

### Pages for User Story 1

- [x] T030 [US1] Create questionnaire page with dynamic question flow in src/app/questionnaire/page.tsx
- [x] T031 [US1] Implement session state management and API integration in questionnaire page
- [x] T032 [US1] Add loading and error states to questionnaire page
- [x] T033 [US1] Implement "不清楚" (unclear) option handling in questionnaire flow

**Checkpoint**: User Story 1 complete - users can complete dynamic questionnaires with adaptive question routing

---

## Phase 4: User Story 2 - Generate Data Requirements Profile (Priority: P1)

**Goal**: System generates structured profile upon questionnaire completion showing focus stages, data types, compliance level, budget level, and confidence score.

**Independent Test**: Complete questionnaire and verify profile contains all expected fields with reasonable values.

### Core Engine for User Story 2

- [x] T034 [US2] Implement profile generator in src/lib/engine/profileGenerator.ts
- [x] T035 [US2] Add compliance level calculation (HIGH when patient/physician data) in profileGenerator.ts

### API Routes for User Story 2

- [x] T036 [US2] Create profile generation/retrieval API route in src/app/api/sessions/[sessionId]/profile/route.ts

### UI Components for User Story 2

- [x] T037 [P] [US2] Create ProfileCard component in src/components/results/ProfileCard.tsx
- [x] T038 [P] [US2] Create ProfileSection subcomponent for each profile field in src/components/results/ProfileSection.tsx
- [x] T039 [P] [US2] Create ConfidenceIndicator component in src/components/results/ConfidenceIndicator.tsx

### Pages for User Story 2

- [x] T040 [US2] Create results page displaying profile in src/app/results/[sessionId]/page.tsx
- [x] T041 [US2] Implement auto-redirect from questionnaire to results on completion
- [x] T042 [US2] Add loading state while profile generates

**Checkpoint**: User Stories 1 & 2 complete - full questionnaire flow with profile generation working

---

## Phase 5: User Story 3 - View Welcome Page and Start Questionnaire (Priority: P2)

**Goal**: Users land on welcome page with clear value proposition and can start questionnaire with one click.

**Independent Test**: Load application and verify welcome page shows, clicking start navigates to questionnaire.

### UI Components for User Story 3

- [ ] T043 [P] [US3] Create WelcomeHero component in src/components/welcome/WelcomeHero.tsx
- [ ] T044 [P] [US3] Create StartButton component in src/components/welcome/StartButton.tsx
- [ ] T045 [P] [US3] Create FeatureList component (value proposition bullets) in src/components/welcome/FeatureList.tsx

### Pages for User Story 3

- [ ] T046 [US3] Create welcome/home page in src/app/page.tsx
- [ ] T047 [US3] Implement start button that creates session and redirects to questionnaire
- [ ] T048 [US3] Add Chinese copy: "3分钟了解你的数据需求" and feature highlights

**Checkpoint**: User Story 3 complete - full user journey from landing to profile works

---

## Phase 6: User Story 4 - Download or Share Results (Priority: P2)

**Goal**: Users can download profile as PDF or request sales contact after viewing results.

**Independent Test**: Complete questionnaire, download PDF, submit contact form.

### Core Services for User Story 4

- [ ] T049 [P] [US4] Create PDF template component in src/lib/pdf/ProfilePdfTemplate.tsx
- [ ] T050 [P] [US4] Implement email sender service in src/lib/email/sender.ts
- [ ] T051 [US4] Create PDF generation utility in src/lib/pdf/generatePdf.ts

### API Routes for User Story 4

- [ ] T052 [US4] Create PDF download API route in src/app/api/sessions/[sessionId]/profile/download/route.ts
- [ ] T053 [US4] Create contact request submission API route in src/app/api/sessions/[sessionId]/contact/route.ts

### UI Components for User Story 4

- [ ] T054 [P] [US4] Create DownloadButton component in src/components/results/DownloadButton.tsx
- [ ] T055 [P] [US4] Create ContactForm component in src/components/results/ContactForm.tsx
- [ ] T056 [P] [US4] Create SuccessMessage component (after contact submit) in src/components/results/SuccessMessage.tsx

### Integration for User Story 4

- [ ] T057 [US4] Add download and contact buttons to results page src/app/results/[sessionId]/page.tsx
- [ ] T058 [US4] Implement contact form submission with email notification
- [ ] T059 [US4] Add form validation and error handling to ContactForm

**Checkpoint**: User Story 4 complete - users can download PDF and request sales contact

---

## Phase 7: User Story 5 - Question Bank Management (Priority: P3)

**Goal**: Administrators can view and manage question bank including questions, trigger rules, and weights.

**Independent Test**: Login as admin, view questions, modify a trigger rule, verify new sessions use updated rules.

### Admin Auth for User Story 5

- [ ] T060 [US5] Create admin authentication middleware in src/middleware.ts
- [ ] T061 [US5] Create admin login API route in src/app/api/admin/login/route.ts
- [ ] T062 [P] [US5] Create AdminSession management utility in src/lib/auth/adminSession.ts

### Admin API Routes for User Story 5

- [ ] T063 [US5] Create admin questions list API route in src/app/api/admin/questions/route.ts
- [ ] T064 [US5] Create admin question update API route (PUT) in src/app/api/admin/questions/route.ts
- [ ] T065 [US5] Create admin contacts list API route in src/app/api/admin/contacts/route.ts
- [ ] T066 [US5] Create admin contact status update route in src/app/api/admin/contacts/[contactId]/route.ts

### Admin UI Components for User Story 5

- [ ] T067 [P] [US5] Create AdminLoginForm component in src/components/admin/AdminLoginForm.tsx
- [ ] T068 [P] [US5] Create QuestionList component in src/components/admin/QuestionList.tsx
- [ ] T069 [P] [US5] Create QuestionEditor component in src/components/admin/QuestionEditor.tsx
- [ ] T070 [P] [US5] Create TriggerRuleEditor component in src/components/admin/TriggerRuleEditor.tsx
- [ ] T071 [P] [US5] Create ContactRequestList component in src/components/admin/ContactRequestList.tsx

### Admin Pages for User Story 5

- [ ] T072 [US5] Create admin login page in src/app/admin/page.tsx
- [ ] T073 [US5] Create admin dashboard/home in src/app/admin/dashboard/page.tsx
- [ ] T074 [US5] Create question management page in src/app/admin/questions/page.tsx
- [ ] T075 [US5] Create contact requests management page in src/app/admin/contacts/page.tsx
- [ ] T076 [US5] Implement admin navigation and layout in src/app/admin/layout.tsx

**Checkpoint**: User Story 5 complete - all user stories implemented

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T077 [P] Add session expiration cleanup job (30-day purge) in src/lib/jobs/cleanupSessions.ts
- [ ] T078 [P] Implement local storage backup for offline resilience in src/lib/utils/sessionBackup.ts
- [ ] T079 [P] Add meta tags and SEO to pages in src/app/layout.tsx
- [ ] T080 [P] Create custom 404 page in src/app/not-found.tsx
- [ ] T081 [P] Create error boundary page in src/app/error.tsx
- [ ] T082 Add loading.tsx files for all route groups
- [ ] T083 Performance optimization: add React.memo to heavy components
- [ ] T084 Run Lighthouse audit and address critical issues
- [ ] T085 Validate all flows per quickstart.md test scenarios
- [ ] T086 Final code cleanup and remove console.logs

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies - start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 - BLOCKS all user stories
- **Phase 3 (US1)**: Depends on Phase 2 - Core questionnaire flow
- **Phase 4 (US2)**: Depends on Phase 2 - Can run parallel with US1 if desired
- **Phase 5 (US3)**: Depends on Phase 2 - Can run parallel, but logically follows US1
- **Phase 6 (US4)**: Depends on Phase 2, benefits from US2 (needs profile)
- **Phase 7 (US5)**: Depends on Phase 2 - Can run in parallel
- **Phase 8 (Polish)**: Depends on all desired user stories being complete

### User Story Dependencies

| Story | Depends On | Can Parallel With | Notes |
|-------|------------|-------------------|-------|
| US1 (Questionnaire Flow) | Foundational | US2, US3, US4, US5 | Core flow, MVP |
| US2 (Profile Generation) | Foundational | US1, US3, US5 | Uses answers from US1 |
| US3 (Welcome Page) | Foundational | US1, US2, US4, US5 | Entry point |
| US4 (Download/Contact) | Foundational, US2 | US3, US5 | Needs profile |
| US5 (Admin) | Foundational | US1, US2, US3, US4 | Independent admin |

### Recommended Sequential Order (Single Developer)

1. Phase 1 → Phase 2 → **Phase 3 (US1)** → **Phase 4 (US2)** → Phase 5 (US3) → Phase 6 (US4) → Phase 7 (US5) → Phase 8

### Within Each User Story

1. Core engine/services first
2. API routes second
3. UI components third (can parallelize)
4. Pages/integration last

---

## Parallel Opportunities

### Phase 2 Parallel Tasks

```bash
# These can all run in parallel after T009:
T010: Create TypeScript types in src/types/index.ts
T011: Create question bank seed data in src/prisma/seed.ts
T013: Create API error handling in src/lib/utils/apiError.ts
T014: Create Zod validation schemas in src/lib/validation/schemas.ts
```

### User Story 1 Parallel Tasks

```bash
# Engine (after Phase 2):
T016: Confidence calculator
T017: Trigger evaluator

# UI Components (after engine):
T026: QuestionCard component
T027: ProgressBar component
T028: OptionSelector component
T029: NavigationControls component
```

### User Story 4 Parallel Tasks

```bash
# Services:
T049: PDF template component
T050: Email sender service

# UI Components:
T054: DownloadButton
T055: ContactForm
T056: SuccessMessage
```

### User Story 5 Parallel Tasks

```bash
# Admin UI Components (after T062):
T067: AdminLoginForm
T068: QuestionList
T069: QuestionEditor
T070: TriggerRuleEditor
T071: ContactRequestList
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1 (questionnaire flow)
4. Complete Phase 4: User Story 2 (profile generation)
5. **STOP and VALIDATE**: Test full flow questionnaire → profile
6. Deploy/demo if ready - this is a working MVP!

### Full Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add US1 + US2 → Test flow → Deploy (MVP!)
3. Add US3 → Test welcome → Deploy (better UX)
4. Add US4 → Test download/contact → Deploy (lead capture!)
5. Add US5 → Test admin → Deploy (full product)
6. Polish → Final testing → Production

### Parallel Team Strategy

With 2-3 developers after Foundational:

- **Dev A**: User Story 1 (core engine) + User Story 2 (profile)
- **Dev B**: User Story 3 (welcome) + User Story 4 (download/contact)
- **Dev C**: User Story 5 (admin)

---

## Summary

| Metric | Value |
|--------|-------|
| **Total Tasks** | 86 |
| **Phase 1 (Setup)** | 6 tasks |
| **Phase 2 (Foundational)** | 9 tasks |
| **Phase 3 (US1 - Questionnaire)** | 18 tasks |
| **Phase 4 (US2 - Profile)** | 9 tasks |
| **Phase 5 (US3 - Welcome)** | 6 tasks |
| **Phase 6 (US4 - Download/Contact)** | 11 tasks |
| **Phase 7 (US5 - Admin)** | 17 tasks |
| **Phase 8 (Polish)** | 10 tasks |
| **Parallelizable Tasks** | 35 tasks marked [P] |
| **MVP Scope** | Phases 1-4 (42 tasks) |

---

## Notes

- [P] tasks = different files, no dependencies
- [US#] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- MVP = US1 + US2 (questionnaire + profile generation)
