# PRD: Cynbit Smart Project Discovery
## 1. Problem

### 1.1 Verified observations

Source: text summaries of stored copies of cynbit.in pages, retrieved 22 December 2026. The site was not rendered or clicked through.

| ID | Observation |
| --- | --- |
| V1 | The contact form has full name, email, company (optional), industry (optional) and message. |
| V2 | The form has no fields for goals, current systems, budget or timeline. |
| V3 | "Start discovery" on the home page leads to the contact page. |
| V4 | The services page covers AI agents and automation, software and cloud, and digital marketing and SEO. |
| V5 | No questionnaire, recommender or brief generator was found on the home, services, contact, products or case studies pages. |
| V6 | The products page presents TenantEase, Revio and Cynbit Studio. |
| V7 | The contact page states a 24-hour response time. |

### 1.2 Hypotheses (not validated)

| ID | Hypothesis | How it could be tested |
| --- | --- | --- |
| H1 | Non-technical customers find it hard to describe their needs in one message box. | Ask 3 people to write an inquiry for a given scenario. |
| H2 | Guided questions produce more complete inquiries. | Compare those messages with briefs for the same scenario. |
| H3 | An optional four-step flow is short enough to finish. | Observe completion and time taken. |

No claim is made that this feature improves conversion, lead quality or any business outcome.

### 1.3 Problem statement

A business owner who knows their problem but not the technology has no guided way, on the pages checked, to turn it into a structured request.

## 2. Goals and boundaries

**Goals**

- Help a non-technical customer explain a business problem.
- Produce a brief they can review and edit.
- Suggest a service with a plain-language reason.
- Demonstrate a validated, persisted, deployed full-stack flow.

**In scope:** the items marked Must in section 5.

**Optional, only after all Musts pass:** product suggestions, brief download, case study suggestions.

**Excluded:** external AI APIs, price estimates, authentication, admin dashboard, email, CRM, payments, and any communication with Cynbit's systems.

## 3. Users and journey

**Primary user:** an owner or manager of a small business with no technical background.

**Secondary user:** the assessment reviewer, who needs to complete the flow quickly with sample data.

1. **Start:** a landing screen explains the four steps, shows the disclaimer and offers two choices: "Help me describe my project" or "I already know what to write".
2. **Quick route:** the second choice links to Cynbit's public contact page, labelled "Leaves this prototype". It sends no data. The prototype does not replace or modify that form.
3. **Answer:** four steps with Back and Next.
4. **Review:** the server returns a recommendation and draft brief. The user edits the brief.
5. **Submit:** the user adds fictional contact details and consents.
6. **Confirm:** a reference ID is shown, stating that this is a demonstration and nobody will reply.

Do not repeat the 24-hour response claim (V7) on the confirmation screen. Nothing reaches Cynbit, so it would be false.

## 4. Questionnaire

"Exclusive" means selecting that option clears the others.

### Step 1: What would you like to improve? (required, 1 to 2)

| Value | Label |
| --- | --- |
| `manual_work` | We do too much work by hand |
| `disconnected_tools` | We type the same information into different places |
| `outdated_system` | Our current system is old or hard to use |
| `new_product` | We need a new website or app |
| `not_found` | Customers have trouble finding us online |
| `slow_replies` | We are slow to answer inquiries or follow up |
| `reliability` | Our system is slow or often unavailable |
| `reviews` | We struggle to keep up with customer reviews |
| `rentals` | We manage tenants and rent by hand |
| `not_sure` | Not sure, or something else (exclusive) |

### Step 2: What do you use today? (required, 1 or more)

| Value | Label |
| --- | --- |
| `paper` | Paper records |
| `spreadsheets` | Spreadsheets |
| `messaging` | Phone, email or chat apps |
| `website` | A website |
| `business_software` | Business software |
| `nothing` | Nothing yet (exclusive) |
| `not_sure` | Not sure (exclusive) |

### Step 3: Who is this for?

| Field | Rule |
| --- | --- |
| `audience` | Required, one: `team`, `customers`, `both`, `not_sure` |
| `industry` | Optional text, up to 80 characters |
| `description` | Optional, up to 1000 characters: "Describe a recent time this caused trouble." Warn against entering real personal or confidential information. |

### Step 4: Timing and budget

| Field | Rule |
| --- | --- |
| `timeline` | Required, one: `within_1_month`, `1_to_3_months`, `3_to_6_months`, `flexible`, `not_sure` |
| `budget` | Optional, one: `under_50k`, `50k_to_2l`, `2l_to_5l`, `over_5l`, `not_sure` |

Budget labels are in INR. Use non-overlapping ranges: below ₹50,000; ₹50,000 to under ₹2 lakh; ₹2 lakh to under ₹5 lakh; ₹5 lakh or more. These are illustrative brackets, not Cynbit pricing. Budget never affects the recommendation.

## 5. Functional requirements

| ID | Priority | Requirement |
| --- | --- | --- |
| F1 | Must | Show the unofficial prototype disclaimer on every screen. |
| F2 | Must | Show "Step n of 4" and validate each step before Next. |
| F3 | Must | Back preserves all answers. |
| F4 | Should | Answers survive a page refresh in the same tab (`sessionStorage`, failing safely). Clear them after success. |
| F5 | Must | The server validates answers and generates the recommendation and draft brief. |
| F6 | Must | The user can edit the brief's title, problem summary and notes. |
| F7 | Must | If answers change after an edit, keep the edit, show a notice and offer "Regenerate from answers". |
| F8 | Must | Recommendation and reasons are read-only. |
| F9 | Must | Submission requires name, sample email and consent. Company is optional. |
| F10 | Must | A "Use sample details" button fills fictional contact data. |
| F11 | Must | The server recalculates the recommendation on submit and ignores any client-supplied one. |
| F12 | Must | Store the inquiry in PostgreSQL and return a unique reference ID. |
| F13 | Must | Retrying the same submission does not create a duplicate. |
| F14 | Must | Show loading, error and success states. Errors keep the user's input and allow retry. |
| F15 | Could | Suggest a product (section 6.4). |
| F16 | Could | Download the brief as a `.txt` file, generated in the browser. |
| F17 | Could | Suggest one related case study (section 6.6). |

### Brief contents

Title, problem summary, current tools, audience, industry, timeline, budget (or "Not provided"), suggested service with reasons, questions for a discovery call, and the user's notes. The summary is assembled from fixed sentence templates plus the user's own description.

## 6. Recommendation rules

Rules live in one server module as data, with a `rulesVersion` of `"1"`. They are deterministic and use no AI.

Service codes: **AI** = AI agents and automation; **SW** = software development and cloud; **MK** = digital marketing and SEO.

### 6.1 Base scores, reasons and call questions

| Problem | AI | SW | MK | Reason shown | Call questions |
| --- | --- | --- | --- | --- | --- |
| `manual_work` | 3 | 1 | 0 | Repeated manual tasks may be candidates for automation. | Which task takes longest? How often is it done? |
| `disconnected_tools` | 2 | 3 | 0 | Connecting your tools could reduce repeated entry. | Which tools hold the information? What gets re-typed? |
| `outdated_system` | 0 | 4 | 0 | An old system may need redesign or modernisation. | What is hardest to do today? What data must be kept? |
| `new_product` | 0 | 4 | 0 | A new website or app needs design and development. | What must a visitor be able to do? Who updates it? |
| `not_found` | 0 | 0 | 4 | Search and marketing work targets online visibility. | Where do customers come from now? Which areas matter? |
| `slow_replies` | 3 | 0 | 1 | Automated assistance could help with first replies and follow-up. | Where do inquiries arrive? Which questions repeat? |
| `reliability` | 0 | 4 | 0 | Speed and downtime point to software or hosting work. | When does it fail? Where is it hosted? |
| `reviews` | 0 | 0 | 2 | Reviews are part of your online presence. | Which sites carry your reviews? Who replies? |
| `rentals` | 0 | 2 | 0 | Tenant and rent tracking is a software need. | How many units? What do you track? |
| `not_sure` | 0 | 0 | 0 | A conversation is the best next step. | What prompted you to look for help? What would success look like? |

### 6.2 Adjustments

| Condition | Change |
| --- | --- |
| `manual_work` and (`paper` or `spreadsheets`) | SW +1 |
| `slow_replies` and `messaging` | AI +1 |
| `not_found` and `website` | MK +1 |

### 6.3 Selection

1. **Primary:** the highest score. Ties resolve in the order SW, AI, MK.
2. **Secondary:** the next highest, only if it scores 3 or more.
3. **No match:** if every score is 0, show "Start with a discovery call" and name no service.
4. **Reasons:** show the reason for each selected problem that scored for a shown service. Do not show numeric scores or confidence percentages.

### 6.4 Products (optional)

| Problem | Suggestion |
| --- | --- |
| `reviews` | Revio |
| `rentals` | TenantEase |

Word it as "may also be worth a look". Do not suggest Cynbit Studio, which is aimed at learners.

### 6.5 Required test cases

| Problems | Tools | Primary | Secondary | Product |
| --- | --- | --- | --- | --- |
| `manual_work` | `paper` | AI (3) | none (SW 2) | none |
| `manual_work`, `disconnected_tools` | `business_software` | AI (5) | SW (4) | none |
| `disconnected_tools` | `spreadsheets` | SW (3) | none | none |
| `not_found`, `disconnected_tools` | `website` | MK (5) | SW (3) | none |
| `slow_replies` | `messaging` | AI (4) | none | none |
| `reviews` | `website` | MK (2) | none | Revio |
| `rentals` | `paper` | SW (2) | none | TenantEase |
| `not_sure` | `not_sure` | none | none | none |

Product results apply only if F15 is built.

### 6.6 Case studies (optional)

Show at most one, as "A related example", linking to the page under `https://www.cynbit.in/case-studies/`.

| Problem | Slug |
| --- | --- |
| `outdated_system` | `sofiasa-erp-modernization` |
| `not_found` | `retail-seo-growth` |
| `reliability` | `evento-ticketing-scalability` |

Only the Sofiasa detail page has been read. The other two mappings rest on listing descriptions, so open each page before shipping. Do not copy page text or repeat outcome figures.

## 7. Technical design

**Stack:** React and Vite, JavaScript, Tailwind CSS, Node.js, Express, PostgreSQL on Neon, Drizzle ORM, Zod, Render.

One Express service serves the Vite production build and the REST API from the same origin.

Suggested layout: `client/`, `server/` (`routes`, `rules`, `db`, `middleware`), `shared/` (option values and Zod schemas), `tests/`.

### 7.1 API

| Method and path | Request | Success |
| --- | --- | --- |
| `POST /api/recommendations` | `{ answers }` | `200 { recommendation, solutionPreview, brief, rulesVersion }`; stores nothing |
| `POST /api/inquiries` | `{ submissionId, answers, brief, contact, consent, website }` | `201 { referenceId }`; a repeat returns `200` with the same ID |
| `GET /api/health` | none | `200 { status: "ok" }` |

`brief` contains only `title` (1 to 120 characters), `summary` (1 to 2000) and `notes` (0 to 1000). `website` is a hidden honeypot and must be empty.

There is deliberately no endpoint to read or list inquiries, because there is no authentication.

> **Post-MVP Extension (Phase 6.1 — Personalized Solution Preview):** `POST /api/recommendations` also returns a `solutionPreview` object (`title`, `description`, `capabilities`, `benefits`, `currentWorkflow`, `proposedWorkflow`) assembled from deterministic, predefined templates in `server/rules/solutionTemplates.js` using selected problems, existing tools, and intended audience. No external AI or LLM APIs are used, and `solutionPreview` is not persisted to PostgreSQL.

### 7.2 Validation and errors

- Zod validates every request on the server; reject unknown fields and values.
- Name: 2 to 80 characters. Company: up to 120.
- Email must end in `@example.com`, `@example.org`, `@example.net` or `.test`, so real addresses are not collected. Say so beside the field.
- `consent` must be `true`. Trim text before length checks.
- Request body limit: 20 KB.
- One error handler returns `{ error: { code, message, fields? } }` with 400, 404, 413, 429, 500 or 503. Never expose stack traces or database messages.
- Unknown `/api` routes return JSON 404, not the React page.

### 7.3 Rate limiting and security

- Per IP, per 10 minutes: 30 recommendation requests and 10 submission attempts.
- Configure Express `trust proxy` for Render and check that the limiter sees client addresses.
- An in-memory limiter is acceptable for one instance; record it as a limitation.
- Use Helmet. Keep secrets in environment variables. Render user text as text, never as HTML.

### 7.4 Data model: `inquiries`

| Column | Type and constraint |
| --- | --- |
| `id` | UUID primary key |
| `reference_id` | text, unique, not null |
| `submission_id` | UUID, unique, not null |
| `answers` | JSONB, not null |
| `brief_title`, `brief_summary` | text, not null |
| `brief_notes` | text, nullable |
| `primary_service`, `secondary_service` | text, nullable |
| `rules_version` | text, not null |
| `contact_name`, `contact_email` | text, not null |
| `company` | text, nullable |
| `consented_at`, `created_at` | timestamp with time zone, not null |

Reference format: `CPD-` plus 8 random characters from an unambiguous alphabet, generated with Node's `crypto`. Retry on collision.

## 8. Accessibility and responsiveness

- Works at 360 px width with no horizontal scrolling.
- Fully usable by keyboard with visible focus.
- Each question group uses `fieldset` and `legend`; every input has a label.
- Focus moves to the step heading on navigation.
- Errors are text linked to their fields and announced to screen readers.
- Selection is not shown by colour alone.
- Target WCAG 2.1 AA contrast. This is a target, not a certification.

## 9. Privacy

- **Disclaimer:** "Unofficial assessment prototype. Not affiliated with or operated by Cynbit. Nothing is sent to Cynbit. Use fictional details only."
- Consent text states that answers and sample details are stored in a demonstration database.
- Collect no phone number. Add no analytics or tracking.
- Do not log request bodies or contact details.
- Free text may still contain real information despite warnings.
- Delete stored records within 30 days of the assessment result.
- Do not copy Cynbit's logo, brand assets or page text.

## 10. Testing

| Level | Coverage |
| --- | --- |
| Unit (Vitest) | All cases in 6.5, tie-breaking, exclusive options |
| API (Supertest) | Valid submission, invalid fields, unsafe email domain, honeypot, duplicate `submissionId`, 429, database failure, unknown route |
| Database | A submission creates exactly one row; use a separate Neon branch |
| Manual | Back and edit behaviour, refresh, keyboard only, 360 px, slow network, production link in a private window |
| Audit | Lighthouse on the deployed prototype; report the actual scores and conditions |

## 11. Acceptance criteria

| ID | Criterion |
| --- | --- |
| A1 | A user can complete the flow from start to reference ID on the deployed link. |
| A2 | Going back and forward loses no answer. |
| A3 | The flow completes with budget skipped and every "Not sure" option selected. |
| A4 | All section 6.5 cases pass. |
| A5 | Invalid requests sent directly to the API are rejected and store nothing. |
| A6 | Sending one `submissionId` twice produces one row and one reference ID. |
| A7 | A forced server error shows a retry option and keeps the input. |
| A8 | Exceeding a rate limit returns 429 with a readable message. |
| A9 | The disclaimer is visible on every screen and no request goes to Cynbit's systems. |
| A10 | The keyboard and 360 px checks pass. |
| A11 | The public repository contains no secrets and has meaningful commits. |

## 12. Deployment

- **Render:** one Node web service. Build installs dependencies and builds the client. Start applies committed Drizzle migrations, then starts Express on `process.env.PORT`.
- **Neon:** store the connection string in `DATABASE_URL` with SSL required.
- **Environment:** `DATABASE_URL`, `NODE_ENV`; commit `.env.example` only.
- **Node version:** pin it in `package.json`.
- **Health check:** `/api/health`.
- Free hosting and databases can sleep when idle. Check current limits, show a clear loading state and open the link before submitting it.

## 13. Delivery plan

| Step | Work | Hours | Example commit |
| --- | --- | --- | --- |
| 1 | Scaffold and deploy an empty app | 1.00 | `chore: scaffold and deploy app` |
| 2 | Schema and migration | 0.75 | `feat: add inquiry schema` |
| 3 | Rules and unit tests | 1.25 | `feat: add recommendation rules` |
| 4 | API, validation, errors, rate limits | 1.50 | `feat: add inquiry API` |
| 5 | Questionnaire | 2.50 | `feat: add four-step questionnaire` |
| 6 | Review, edit, submit, success | 1.50 | `feat: add brief review and submit` |
| 7 | Accessibility and responsive pass | 0.75 | `fix: improve accessibility` |
| 8 | API and manual testing | 0.50 | `test: cover submission flow` |
| 9 | README and technical report | 1.50 | `docs: add report` |
| | **Essential total** | **11.25** | |

Optional, in order: F15 (0.25 h), F16 (0.25 h), F17 (0.5 h). F15 and F16 bring the total to 11.75; add F17 only if earlier steps finish early.

The H1 to H3 user checks take about an hour and sit outside build time.

## 14. Deliverables and report

- Public GitHub repository.
- Live deployed prototype.
- Technical report: problem (observations and hypotheses kept separate), technology choices, implementation, measured results (tests, Lighthouse, any user checks with sample size), limitations and next steps.

## 15. Risks

| Risk | Response |
| --- | --- |
| Flow feels longer than the contact form | Keep it optional and four steps |
| Recommendations look simplistic | Explain reasons; state that rules are a first draft Cynbit would need to review |
| Time overrun | Drop optional features; keep validation, persistence and tests |
| Deployment surprises | Deploy in step 1 |
| Mistaken for an official Cynbit site | Disclaimer, own visual identity, sample-only email |
