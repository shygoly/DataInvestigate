# Research: Pharma Data Requirements Intelligent Questionnaire

**Date**: 2025-12-14
**Feature**: 001-pharma-data-questionnaire

## Technology Decisions

### 1. Framework: Next.js 14 with App Router

**Decision**: Use Next.js 14 with App Router for full-stack development

**Rationale**:
- User specified Next.js as requirement
- App Router provides modern React Server Components
- Built-in API routes eliminate need for separate backend
- Excellent TypeScript support
- Fast refresh for development

**Alternatives Considered**:
- Pages Router: Legacy approach, App Router is the future
- Separate React + Express: More complexity, unnecessary for this scope

### 2. ORM: Prisma

**Decision**: Use Prisma ORM for database access

**Rationale**:
- Type-safe database queries with TypeScript
- Excellent PostgreSQL support
- Auto-generated types from schema
- Built-in migration system
- Intuitive query API

**Alternatives Considered**:
- TypeORM: More verbose, less TypeScript integration
- Drizzle: Newer, less mature ecosystem
- Raw SQL: No type safety, more boilerplate

### 3. Styling: TailwindCSS

**Decision**: Use TailwindCSS for styling

**Rationale**:
- Utility-first approach speeds development
- No CSS file management
- Excellent responsive design support
- Built-in design system consistency
- Small production bundle with purging

**Alternatives Considered**:
- CSS Modules: More setup, less rapid prototyping
- Styled Components: Runtime overhead, SSR complexity
- Plain CSS: Harder to maintain consistency

### 4. Email Service: Nodemailer with SMTP

**Decision**: Use Nodemailer for email notifications

**Rationale**:
- Simple SMTP-based sending
- No external service dependencies for MVP
- Can upgrade to SendGrid/AWS SES later
- Works in local development

**Alternatives Considered**:
- SendGrid: Requires account setup, overkill for MVP
- AWS SES: Complex setup for local development
- Resend: Good but adds external dependency

### 5. PDF Generation: @react-pdf/renderer

**Decision**: Use @react-pdf/renderer for profile downloads

**Rationale**:
- React-based PDF generation
- Server-side rendering compatible
- Good Chinese character support
- Declarative component syntax

**Alternatives Considered**:
- Puppeteer: Heavy dependency, browser required
- pdfkit: Lower-level API, more code
- html2pdf: Client-side only, less reliable

### 6. Testing Strategy

**Decision**: Three-tier testing approach

**Rationale**:
- **Unit tests (Jest)**: Engine logic, utility functions
- **Integration tests (Jest + Supertest)**: API routes
- **E2E tests (Playwright)**: Critical user flows

**Test Priority**:
1. Trigger rule evaluation engine (core business logic)
2. Profile generation algorithm
3. Questionnaire flow E2E
4. API endpoint contracts

### 7. Session Management

**Decision**: Database-backed sessions with UUID identifiers

**Rationale**:
- Persists across page refreshes (FR-023)
- Supports 30-day retention with automatic purge (FR-025)
- No cookies/JWT complexity for anonymous users
- Session ID in URL for shareability

**Implementation**:
- Generate UUID on questionnaire start
- Store session in PostgreSQL
- Pass sessionId in URL path
- Cron job or scheduled task for 30-day purge

### 8. Trigger Rule Engine Design

**Decision**: JSON-based rule definitions with JavaScript evaluation

**Rationale**:
- Flexible compound conditions (AND/OR)
- Stored in database as JSONB
- Evaluated server-side for consistency
- Easy to extend rule types

**Rule Structure**:
```typescript
interface TriggerRule {
  id: string;
  questionId: string;
  conditions: {
    type: 'AND' | 'OR';
    rules: Array<{
      field: 'company_type' | 'stage' | 'answer';
      operator: 'in' | 'not_in' | 'equals';
      value: string | string[];
      questionRef?: string; // for answer-based rules
    }>;
  };
  priority: number;
}
```

### 9. Confidence Score Algorithm

**Decision**: Weighted average based on question importance

**Rationale**:
- Each question has assigned weight (from spec)
- "不清楚" responses reduce confidence proportionally
- Skipped questions count as partial penalty
- Score normalized to 0-1 range

**Formula**:
```
confidence = sum(answered_weight * answer_quality) / sum(total_applicable_weight)
where answer_quality = 1.0 for definite answer, 0.3 for "unclear"
```

### 10. Admin Authentication

**Decision**: Simple password protection via environment variable

**Rationale**:
- Matches clarification decision (single shared password)
- No user management complexity
- Environment variable keeps password out of code
- Adequate for internal admin tool

**Implementation**:
- Middleware checks `ADMIN_PASSWORD` env var
- Session cookie after successful login
- `/admin` routes protected

## Best Practices Applied

### Next.js App Router Patterns

1. **Server Components by default**: Use client components only for interactivity
2. **Route Handlers for API**: Colocate API logic in `route.ts` files
3. **Loading states**: Implement `loading.tsx` for better UX
4. **Error boundaries**: Use `error.tsx` for graceful error handling

### Database Patterns

1. **Prisma singleton**: Prevent connection pool exhaustion in dev
2. **Soft deletes**: Use `deletedAt` for recoverable data
3. **Indexes**: Add indexes on frequently queried fields (sessionId, category)
4. **JSONB for rules**: Flexible schema for trigger rules

### State Management

1. **Server state**: Use React Query or SWR for API data
2. **Form state**: Use React Hook Form for questionnaire inputs
3. **URL state**: Session ID in URL for persistence
4. **Local storage**: Backup for offline resilience

## Open Questions Resolved

| Question | Resolution |
|----------|------------|
| Data retention period | 30 days (from clarification) |
| Contact delivery method | Email + Database (from clarification) |
| Admin authentication | Shared password (from clarification) |
| Tech stack | Next.js + PostgreSQL (from clarification) |

## Dependencies Summary

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@prisma/client": "^5.0.0",
    "tailwindcss": "^3.4.0",
    "@react-pdf/renderer": "^3.0.0",
    "nodemailer": "^6.9.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "prisma": "^5.0.0",
    "@types/node": "^20.0.0",
    "@types/react": "^18.2.0",
    "@types/nodemailer": "^6.4.0",
    "jest": "^29.0.0",
    "@testing-library/react": "^14.0.0",
    "@playwright/test": "^1.40.0",
    "eslint": "^8.0.0",
    "prettier": "^3.0.0"
  }
}
```
