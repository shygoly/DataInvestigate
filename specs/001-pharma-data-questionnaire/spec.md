# Feature Specification: Pharma Data Requirements Intelligent Questionnaire

**Feature Branch**: `001-pharma-data-questionnaire`
**Created**: 2025-12-14
**Status**: Draft
**Input**: User description: "智能动态问卷应用 - 将药企数据需求问卷升级为智能动态问卷应用，实现药企数据需求智能捕获系统"

## Clarifications

### Session 2025-12-14

- Q: How long should session and profile data be retained? → A: 30 days - Standard retention for lead follow-up
- Q: How should contact requests be delivered to sales team? → A: Both email notification AND database storage
- Q: How should admin access be controlled? → A: Simple password protection (single shared admin password)
- Q: What technology stack should be used? → A: Next.js full-stack framework with PostgreSQL database (localhost:5432, mac user)

## Overview

This system transforms a traditional pharmaceutical data requirements questionnaire into an intelligent, dynamic questionnaire application. The system intelligently adapts questions based on user responses, company type, and business stage to efficiently capture pharmaceutical company data requirements and generate actionable data requirement profiles.

**Core Value Proposition**: Users complete a 3-minute adaptive questionnaire that generates a comprehensive data requirements profile, which can be used for sales enablement, quotation generation, and data product matching.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Complete Dynamic Questionnaire Flow (Priority: P1)

A pharmaceutical company representative visits the questionnaire to understand their data requirements. They answer initial profiling questions (company type, data stages of interest, team capabilities), and the system dynamically presents only relevant follow-up questions based on their profile. The questionnaire adapts in real-time, skipping irrelevant sections.

**Why this priority**: This is the core functionality - without the adaptive questionnaire engine, there is no product. It delivers immediate value by reducing questionnaire completion time from 15+ questions to only 6-8 relevant questions.

**Independent Test**: Can be fully tested by completing the questionnaire as different company types (e.g., innovative drug company vs. CRO) and verifying different question paths are shown.

**Acceptance Scenarios**:

1. **Given** a user selects "创新药" (innovative drug) as company type and "临床试验" (clinical trials) as their focus stage, **When** they proceed through the questionnaire, **Then** they see clinical trial-specific questions (Q-C1, Q-C2) but NOT commercial/sales questions (Q-S1)

2. **Given** a user selects "医疗器械" (medical devices) as company type and "商业化" (commercialization) as focus stage, **When** they proceed, **Then** they see commercial data questions but NOT R&D-specific questions

3. **Given** a user starts the questionnaire, **When** they complete all relevant questions, **Then** the system displays a progress bar that accurately reflects completion percentage

4. **Given** a user encounters a question they cannot answer, **When** they select "不清楚" (unclear), **Then** the system accepts this response and continues without penalizing the profile confidence score significantly

---

### User Story 2 - Generate Data Requirements Profile (Priority: P1)

After completing the questionnaire, the system generates a structured data requirements profile (画像) that summarizes: focus stages, required data types, data granularity needs, compliance level, budget level, and confidence score.

**Why this priority**: The profile is the primary deliverable - it transforms raw answers into actionable business intelligence for sales teams.

**Independent Test**: Can be tested by completing any questionnaire path and verifying the generated profile contains all expected fields with reasonable values.

**Acceptance Scenarios**:

1. **Given** a user completes all required questions, **When** they reach the results page, **Then** the system displays a profile card showing: focus_stage, data_types, granularity, compliance_level, budget_level, and confidence score

2. **Given** a user's answers indicate high-sensitivity data needs (patient-level data), **When** the profile is generated, **Then** the compliance_level is marked as "高" (high)

3. **Given** a user skips multiple questions or selects "不确定" frequently, **When** the profile is generated, **Then** the confidence score reflects lower certainty (below 0.7)

---

### User Story 3 - View Welcome Page and Start Questionnaire (Priority: P2)

A new user lands on the welcome page, sees a clear value proposition ("3 minutes to understand your data needs"), and can start the questionnaire with a single click.

**Why this priority**: Essential for user acquisition but simpler to implement; the core engine must work first.

**Independent Test**: Can be tested by loading the application and clicking the start button.

**Acceptance Scenarios**:

1. **Given** a user visits the application URL, **When** the page loads, **Then** they see a welcome message, estimated completion time, and a prominent "开始" (Start) button

2. **Given** a user clicks the start button, **When** the questionnaire loads, **Then** the first profiling question (company type) appears within 2 seconds

---

### User Story 4 - Download or Share Results (Priority: P2)

After viewing their data requirements profile, users can download the results or request to be contacted by a sales representative.

**Why this priority**: Converts questionnaire completion into business opportunities; dependent on profile generation working correctly.

**Independent Test**: Can be tested by completing any questionnaire and using the download/contact buttons on the results page.

**Acceptance Scenarios**:

1. **Given** a user views their completed profile, **When** they click "下载" (download), **Then** a formatted document (PDF or similar) is generated containing their profile summary

2. **Given** a user wants sales follow-up, **When** they click "联系我们" (contact us) and provide contact information, **Then** the system captures their profile + contact info for sales team review

---

### User Story 5 - Question Bank Management (Priority: P3)

System administrators can view and manage the question bank, including adding new questions, modifying trigger rules, and adjusting question weights.

**Why this priority**: Administrative functionality needed for long-term maintenance but not required for initial launch.

**Independent Test**: Can be tested by logging in as admin and performing CRUD operations on questions.

**Acceptance Scenarios**:

1. **Given** an administrator accesses the question management interface, **When** they view the question bank, **Then** they see all questions organized by category (A-H) with their trigger rules

2. **Given** an administrator modifies a question's trigger rule, **When** they save the change, **Then** new questionnaire sessions use the updated trigger logic

---

### Edge Cases

- What happens when a user refreshes the page mid-questionnaire? (Session should persist answers)
- How does the system handle when all trigger rules fail to match any follow-up questions? (Should skip to budget/closing questions)
- What happens when a user's company type doesn't clearly match predefined categories? (They can select "其他" and still receive generic questions)
- How does the system behave when network connectivity is lost during submission? (Should cache locally and retry)

## Requirements *(mandatory)*

### Functional Requirements

**Core Questionnaire Engine**
- **FR-001**: System MUST present questions one at a time (or 1-2 per screen) in a card-based interface
- **FR-002**: System MUST evaluate trigger rules after each answer to determine next question(s)
- **FR-003**: System MUST support single-choice and multi-choice question types
- **FR-004**: System MUST always provide a "不清楚" (unclear) or skip option for non-mandatory questions
- **FR-005**: System MUST display a progress indicator showing estimated completion percentage
- **FR-006**: System MUST automatically skip question categories that don't match user's profile

**Question Bank Structure**
- **FR-007**: System MUST support questions organized into categories: 企业背景(A), 研发(B), 临床(C), 市场准入(D), 商业化(E), 竞争分析(F), 数据治理(G), 预算(H)
- **FR-008**: System MUST enforce mandatory questions in category A (enterprise profiling) before proceeding
- **FR-009**: Each question MUST have associated trigger rules defining when it should appear
- **FR-010**: System MUST support question weights for profile confidence calculation

**Trigger Rules Engine**
- **FR-011**: Trigger rules MUST evaluate based on: company_type, stage selection, and previous answers
- **FR-012**: System MUST apply trigger rule priority: company_type > stage > previous_answer > confidence_threshold
- **FR-013**: System MUST support compound conditions (AND/OR logic) in trigger rules

**Profile Generation**
- **FR-014**: System MUST generate a data requirements profile upon questionnaire completion
- **FR-015**: Profile MUST include: focus_stage (array), data_types (array), granularity, compliance_level, budget_level, confidence score
- **FR-016**: Confidence score MUST be calculated based on question weights and answer completeness
- **FR-017**: System MUST mark compliance_level as "高" when user indicates need for patient or physician data

**Results & Export**
- **FR-018**: System MUST display the generated profile in a visually appealing card format
- **FR-019**: System MUST allow users to download their profile summary
- **FR-020**: System MUST provide a contact/callback request option with profile attachment
- **FR-021**: System MUST send email notification to configured sales email address when contact request is submitted
- **FR-022**: System MUST store contact requests with associated profiles in database for admin viewing

**Session Management**
- **FR-023**: System MUST persist questionnaire progress to allow session recovery
- **FR-024**: System MUST handle session timeout gracefully with data preservation
- **FR-025**: System MUST automatically purge session and profile data after 30 days of inactivity

**Admin Access**
- **FR-026**: System MUST protect admin interfaces with password authentication
- **FR-027**: System MUST use a single shared admin password configured via environment variable

### Key Entities

- **Question**: Represents a single questionnaire item with ID, category, text, type (single/multi choice), options, weight, sensitivity_level, and trigger_rules
- **TriggerRule**: Defines conditions for question visibility with company_type filters, stage filters, dependency on previous answers, and priority
- **Answer**: User's response to a question, linked to session and question
- **Session**: Represents a questionnaire attempt with user context, answers collection, and completion status
- **Profile**: Generated output summarizing data requirements with focus stages, data types, granularity, compliance level, budget level, and confidence score
- **Enterprise**: Company information including type, current stages of interest, and data team maturity
- **ContactRequest**: Lead capture record linking user contact info (name, email, phone) with their generated profile, submission timestamp, and processing status

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users complete the questionnaire in under 3 minutes on average (measured from start to profile generation)
- **SC-002**: Questionnaire completion rate exceeds 75% (users who start actually finish)
- **SC-003**: Users answer an average of 6-10 questions (vs. 15+ in a static questionnaire), demonstrating effective filtering
- **SC-004**: Generated profiles achieve minimum 0.7 confidence score for 80% of completions
- **SC-005**: Profile accuracy validated by sales team as "actionable" in 90% of cases (qualitative feedback)
- **SC-006**: System supports 100 concurrent users without performance degradation
- **SC-007**: Page load and question transitions occur within 1 second
- **SC-008**: Contact request conversion rate (users requesting sales follow-up) exceeds 30%

## Assumptions

1. **Question content is provided**: The complete question bank (categories A-H) with Chinese text has been pre-defined in the feature description
2. **Trigger rules are pre-defined**: Initial trigger rule mappings (company_type + stage combinations) are provided
3. **Single language**: Initial version supports Chinese only; internationalization is out of scope
4. **Anonymous usage**: Users can complete the questionnaire without creating an account; contact info is optional
5. **No real-time admin editing**: Question bank changes require application redeployment in initial version
6. **Standard web browser**: Users access via modern web browsers (Chrome, Safari, Firefox, Edge)

## Technical Constraints

- **Framework**: Next.js (full-stack: React frontend + API routes backend)
- **Database**: PostgreSQL
  - Host: localhost:5432
  - User: mac
- **Deployment**: Local development environment initially

## Out of Scope

- User authentication/accounts for questionnaire respondents
- Multi-language support
- Real-time question bank editing interface (admin)
- Integration with external CRM systems
- Historical questionnaire analytics dashboard
- A/B testing framework for questions
