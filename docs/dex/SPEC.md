# Digital Enrollment Experience (DEX): Build Specification

**Audience:** a coding assistant (GitHub Copilot or similar) and the engineers using it.
**Use:** paste this whole document as the prompt, or feed it section by section. Every `[INT-xx]` and `[DB-xx]` tag is a **placeholder** for an integration or database call that is not yet defined. Build each as an interface plus a mock, never as a guess at a real vendor API. The registry is in section 14.
**Status:** v1.0, 2026-12-18. A working front-end prototype exists and is the visual and behavioral reference (section 2); figures in it are illustrative. **Section 20 lists every integration, database and calculation call point in one place.**

---

## Contents
1. Why we are building this
2. What exists today (the reference prototype)
3. Product principles (the rules every decision follows)
4. Overview of components
5. Architecture and repository layout
6. Brand configuration
7. Design system
8. Data model
9. Backend API contract
10. Step-by-step flow specification (17 steps)
11. Estimate and offer engine
12. The assistant ("Liv")
13. Human hand-off ("Talk to a person")
14. Integration and database placeholder registry
15. Legal and compliance matrix
16. Analytics and events
17. Non-functional requirements
18. Test plan and acceptance criteria
19. Open questions
20. Call-point map: where each step calls a service, the database, or a calculation
21. Behavior and copy register (details that are easy to miss)
22. Assets, styling and file bundle

---

## 1. Why we are building this

Debt relief enrollment today is a long form with a chat window bolted on. Research on the current Freedom Debt Relief (FDR) flow (stakeholder interviews and six participant sessions) found the same problems again and again:

- **People give personal data before they see any value.** "See your estimate" does not show an estimate. It asks for more data. Abandonment concentrates there.
- **The same facts are asked repeatedly** (name and phone twice; debts confirmed three times), and totals change silently ($25,000 entered, $28,800 reviewed, $38,800 quoted).
- **Trust-critical facts arrive late:** credit impact and "no upfront fees" were dealbreakers or top-rated, yet appear deep in the flow.
- **Hardship questions backfire when they are an interrogation.** "The debt is the debt." People do not want to explain how they got here, yet a qualifying hardship is a real eligibility requirement, so we ask once, as a single pick, with no story and nothing to upload.
- **The budget is the biggest drop-off.** Six modal pages, contradictory fields, no running total. About 1 in 7 finished the conversational version.
- **The flow dead-ends.** After the SSN form it sends people to "Talk to a Debt Consultant" with no way forward.
- **Progress is invisible** until late in the flow.

**Goal:** one continuous path from "how much debt do you have?" to "your account is funded and your first deposit is scheduled," in a hybrid of structured cards and an always-available assistant, with every legal disclosure at the moment it applies. The same product ships under two brands (Achieve, Freedom Debt Relief) from one codebase. Only colors, logo, phone numbers and brand-specific legal copy differ.

**Success looks like:** higher completion from first screen to funded account; fewer abandonments at the estimate and budget steps; fewer calls caused by confusion about fees and credit impact; every required disclosure and consent recorded and provable.

**Out of scope for this spec (and for the first version):** adding a spouse or family member (co-applicant) to a program, marketing site, post-enrollment client portal, creditor negotiation and settlement operations, collections of the monthly deposits beyond scheduling the first one.

---

## 2. What exists today (the reference prototype)

A static, no-build front end that demonstrates the whole flow. Treat it as the **source of truth for look, copy structure and behavior**. Production must keep the same experience, backed by real services.

| Item | Path (repository `xeiviex/adam-michaelson-site`) |
|---|---|
| Achieve-branded page | `public/achieve1/index.html` (live at `/achieve1/`) |
| FDR-branded page | `public/fdr/index.html` (live at `/fdr/`) |
| Shared engine | `public/dex/dex.js` (flow, cards, assistant), `dex.css` (design system), `model.js` (estimate math), `brands.js` (brand config and legal text), `dom.js` (helpers) |
| Flow map, problems found, required junctures, disclosure inventory | `public/dex/FLOW.md` |
| Original Achieve prototype (do not modify) | `public/achieve/` |
| QA change log | `docs/dex/CHANGELOG.md` |


**Production may use any framework** (React/TypeScript recommended) as long as the experience, copy structure, data contracts and disclosures in this document are preserved.

---

## 3. Product principles

These are the rules behind every choice. When the spec is silent, decide by these.

1. **Value before data.** Show a first-look estimate range right after name and contact details, before any credit check.
2. **Ask once.** Never re-ask a fact. Carry one confirmed debt total through every later screen.
3. **Say the hard things early and plainly.** Credit impact, "no upfront fees," and "not everyone completes the program" appear before commitment, in plain language.
4. **One path, always visible.** Six stages with sub-steps and a percent bar, from the first screen, on every device.
5. **No dead ends.** Every error, stop, or "not eligible" state offers a next action and a person. "Talk to a person" is on every screen.
6. **Choices as choices.** If an answer is one of a few, show buttons. Free text only when needed.
7. **Hardship is one pick, not a story.** Qualification needs debt plus a hardship, so ask the hardship once, as a single choice with an "other", in warm words. Never ask for a narrative, never ask for documents in this flow.
8. **Disclosures at the point of need,** and the full set closes the flow. Every consent is stored with the exact text shown.
9. **The person is in control.** Skippable where optional, editable where factual, and the assistant answers questions without derailing the step.
10. **Two brands, one product.** Nothing brand-specific lives outside brand configuration.
11. **Positive, plain and honest.** Say the hard things in calm, everyday words, never in a way that scares people away, and never by hiding them. A button that cannot be used yet looks disabled, so people see what is still needed.
12. **A plan, not a loan.** Say early and often that this is a debt relief plan that settles debts for less, not a loan, and that final approval comes after identity verification.

---

## 4. Overview of components

| # | Component | Responsibility |
|---|---|---|
| C1 | **Shell** | Header (logo, phone), progress path nav, scrolling conversation stream, assistant dock, footer legal, responsive layout |
| C2 | **Flow engine** | Runs the ordered steps, persists answers, supports resume, jump-back and deep-link to a stage |
| C3 | **Step cards** | One component per step (debt slider, state, contact, address and DOB, identity verification (device or questions), debts table, hardship, goal chips, budget, offer, expectations, SSN, agreement, bank, welcome) |
| C4 | **Estimate and offer engine** | First-look range, minimum-payment comparison, program options, budget fit |
| C5 | **Assistant ("Liv")** | Answers questions in context, never blocks the flow, escalates to a person |
| C6 | **Human hand-off** | "Talk to a person" modal, call or request a call back, with session context passed to the agent |
| C7 | **Consent and disclosure service** | Stores text shown, version, timestamp, IP, user agent for every consent |
| C8 | **Backend API** | Session, lead, eligibility, credit, identity, debts, budget, offer, enrollment, e-sign, bank, handoff |
| C9 | **Integration adapters** | Credit bureau, identity questions, SMS/dialer, e-sign, dedicated account, bank link, payments, LLM, CRM, analytics (all behind interfaces) |
| C10 | **Brand configuration** | Colors, logo, phone numbers, assistant name, minimum debt, legal text |

### The six stages and their steps

| Stage | Label | Steps |
|---|---|---|
| 1 | Get started | debt amount, state, contact details, first look |
| 2 | Verify you (goal: "Confirm your identity") | about you (address, DOB, credit authorization), identity check |
| 3 | Your debts | review debts, your situation (hardship), goal |
| 4 | Your budget | income and expenses, budget summary |
| 5 | Your program | your plan (internal id `offer`), what to expect |
| 6 | Enroll | confirm identity (SSN), agreement and e-sign, bank and first deposit (Plaid-style link), welcome (timeline and dashboard hand-off) |

---

## 5. Architecture and repository layout

```
/apps/web                  front end (shell, steps, assistant UI)
/apps/api                  backend (REST, session, orchestration)
/packages/model            pure functions: estimate, budget, formatting (shared by web and api)
/packages/brands           brand configs and legal text
/packages/contracts        TypeScript types and JSON schemas for every API shape in section 9
/packages/integrations     adapter interfaces + mock implementations (section 14)
/docs                      this specification
```

**Rules**
- The front end never calls a vendor directly. It calls `/apps/api`, which calls adapters.
- Every adapter has an interface, a mock (deterministic, used in dev and tests), and a real implementation to be added later. Ship mocks first.
- Sensitive fields (SSN, full DOB, bank account) are collected by the front end and sent over TLS to the API, never logged, never stored in analytics, and held only as long as the vendor call requires. `[DB-09]` defines tokenized storage.
- All estimates shown in the UI come from `/packages/model` (placeholder logic) or the pricing service `[INT-09]` when available. Never hard-code numbers in components.

---

## 6. Brand configuration

One object per brand. Nothing brand-specific may appear outside it.

```ts
// packages/brands/src/types.ts
export interface Brand {
  id: 'achieve' | 'fdr';
  name: string;                    // "Achieve", "Freedom Debt Relief"
  short?: string;
  color: string;                   // primary  (--ind)
  accent: string;                  // small accent (--acc)
  logo: string; mark: string;      // asset paths
  title: string;                   // <title>
  phone: string; phoneHref: string;
  dc: { phone: string; href: string; hours: [string, string][] | null }; // debt consultant line
  assistant: string;               // "Liv"
  minDebt: number;                 // minimum unsecured debt shown in copy (5000 FDR, 7500 Achieve)
  legal: LegalText;                // see section 15
}
```

Reference values from the prototype (`public/dex/brands.js`):

```js
achieve1: { color: '#3300ff', accent: '#38aa3a', phone: '(833) 435-2021', dc: { phone: '833-598-0058' }, minDebt: 7500 }
fdr:      { color: '#25408F', accent: '#D2242A', phone: '(888) 332-8180',
            dc: { phone: '833-561-3143', hours: [['Monday – Thursday','7 AM – 9 PM CST'],['Friday','7 AM – 8 PM CST'],['Saturday – Sunday','7 AM – 8 PM CST']] },
            minDebt: 5000 }
```

### 6.1 Brand routing by lead source (required)

Every lead that originates from an **Achieve property or ad campaign must land in the Achieve-branded experience**, and every lead from a **Freedom Debt Relief property or ad campaign must land in the FDR-branded experience**. The brand is chosen once, at entry, from the lead source (owning property or domain, ad campaign, UTM parameters, referrer or partner id) and then stays fixed for the whole session, including emails, texts, hand-off to a person and the dashboard. A person must never see the other brand's logo, colors, phone numbers or legal text. `POST /v1/sessions` takes `leadSource` and resolves `brand` server-side from the mapping table `[DB-10]`; unattributed traffic uses a default brand that is still to be decided (open question 11).

> **Placeholder:** the Achieve legal text in the reference is the FDR text with the name swapped. It is **not approved copy**. `[LEGAL-01]`: replace with Achieve-approved language before launch.

---

## 7. Design system

Same system for both brands. Colors derive from two brand variables.

```css
:root {
  --ind: #3300ff;  --acc: #38aa3a;                     /* set per brand at load */
  --ind-d: color-mix(in srgb, var(--ind) 80%, #000);
  --ind-t: color-mix(in srgb, var(--ind) 8%,  #fff);   /* tint */
  --ind-m: color-mix(in srgb, var(--ind) 28%, #fff);   /* mid */
  --ind-a: color-mix(in srgb, var(--ind) 14%, transparent);
  --acc-t: color-mix(in srgb, var(--acc) 10%, #fff);
  --ink:#1f2120; --mut:#666877; --line:#e4e5ee; --line-d:#d3d5e2; --tint:#f6f7fb;
  --space-min: 12px;  --space-section: 20px;           /* the only two spacing steps between elements */
  --ok:#38aa3a; --bad:#c8321a; --r:8px;
  --font: 'Figtree', -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}
```

**Layout**
- Desktop: header (logo left, phone right), left column is the conversation stream (max-width 640px, centered), **path nav on the right** (stages with sub-steps and a percent bar), assistant dock fixed at the bottom ("Ask a question…" field, suggestion chips, "Talk to a person" button).
- Phone: path nav becomes a **bottom sheet** opened from a progress strip under the header; suggestion chips become one horizontally scrolling row; "Talk to a person" collapses to an icon button.
- Typography: Figtree 400 to 800. Question 24px/600; lead-in 17px/500 muted; body 15 to 16px.

**Components:** question (typed in, character by character), card (white, 14px radius, soft brand-tinted shadow), answer bubble (brand color, right-aligned, replaces the card after submit), stage banner, working animation (checklist with spinner then check), stop card (blocking message with next actions), info cards, comparison table, segmented control, slider, chips, confetti on completion (brand's two colors).

**Interaction rules**
- **Disabled-until-ready buttons:** any button that needs something first (the what-to-expect checkbox, the three agreement checkboxes plus a typed name of at least 3 characters, a connected bank plus a deposit date, a goal pick, a state, a 9-digit SSN, identity answers) renders gray (`.btn.is-off`, no shadow, `aria-disabled=true`, no focus ring) and turns brand-colored the moment the requirement is met. Clicking it while gray still explains what is missing with an inline error.
- **Touch targets:** at least 44px high on phones for buttons, chips, remove buttons and the header phone link (small chips may be 34px minimum with spacing).
- **Plaid-style modal** (bank link) and **dashboard hand-off note** use one overlay pattern: centered 400px card, dimmed page, focus trapped, close button, Escape closes.
- **Timeline** (welcome screen): vertical line with dots, first dot filled, items fade in one after another; reduced motion shows all at once.
- **Payback bar chart** (plan explainer): horizontal bars scaled to the largest amount, animated growth; see step 8b.

**Motion rules**
- Cards fade and slide in, then **collapse** into an answer bubble. The scroll position follows the newest element and must not jump at the end of an animation (re-measure the target every frame while layout animates).
- Respect `prefers-reduced-motion` (no typing animation, instant scroll, no confetti).

**Accessibility:** WCAG 2.2 AA. Every input labeled; errors announced (`aria-live="polite"`); focus moves to the new card's first field; all controls reachable by keyboard; contrast of accent on white is not relied on for small text.

---

## 8. Data model

Relational (PostgreSQL shown). Names are suggestions. `[DB-xx]` placeholders in section 14 map to these tables.

```sql
-- [DB-01] lead + session
create table enrollment_session (
  id uuid primary key default gen_random_uuid(),
  brand text not null check (brand in ('achieve','fdr')),   -- fixed at creation from lead source [DB-10]
  status text not null default 'in_progress',     -- in_progress | stopped | handed_off | enrolled | abandoned
  stage text not null default 'start',
  step text not null default 'debt',
  utm jsonb, referrer text,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table applicant (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references enrollment_session(id),
  role text not null default 'primary',            -- primary (co-applicants are out of scope for v1)
  first_name text, last_name text, email text, phone text,
  address1 text, city text, state char(2), zip text,
  dob_token text,                                   -- [DB-09] tokenized, never plain
  ssn_token text,                                   -- [DB-09] tokenized, never plain
  identity_status text default 'unverified',        -- unverified | verified | needs_specialist | failed
  created_at timestamptz default now()
);

create table stated_debt (                          -- what they told us at step 1
  session_id uuid references enrollment_session(id) primary key,
  amount_cents bigint not null
);

-- [DB-10] lead source to brand routing (ops-managed)
create table lead_source_brand (
  match_type text not null,          -- property | campaign | utm_source | referrer | partner_id
  match_value text not null, brand text not null check (brand in ('achieve','fdr')),
  primary key (match_type, match_value)
);

-- [DB-02] eligibility configuration (managed by ops, read by API)
create table state_rule (
  state char(2) primary key, available boolean not null default true,
  min_debt_cents bigint, notes text, fee_rule jsonb, disclosures jsonb
);

-- [DB-03] consent records (append only)
create table consent (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references enrollment_session(id),
  applicant_id uuid references applicant(id),
  kind text not null,       -- sms | calls | credit_auth | estimate_ack | risk_ack | esign | agreement | dedicated_account | ach
  text_version text not null, text_shown text not null,   -- exact copy displayed
  granted boolean not null, ip inet, user_agent text,
  created_at timestamptz default now()
);

-- [DB-04] debts
create table debt (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references enrollment_session(id),
  creditor text not null, kind text,                 -- credit card | personal loan | medical | store card | other
  balance_cents bigint not null,
  source text not null default 'credit_report',      -- credit_report | user_added
  user_edited boolean default false, included boolean default true
);

-- [DB-05] budget
create table budget (
  session_id uuid primary key references enrollment_session(id),
  employment text, income_cents bigint, other_income_cents bigint default 0,
  housing_cents bigint, transport_cents bigint, food_cents bigint, utilities_cents bigint,
  misc_cents bigint, other_debt_cents bigint,
  goal text,
  hardship_reason text,                              -- one of the listed reasons, or free text when 'other'
  hardship_is_other boolean default false,           -- 'other' text is confirmed by a specialist later
  hardship_qualified boolean                         -- result of the qualification rule (section 10, step 8)
);

-- [DB-06] offer snapshots (what was shown, immutable)
create table offer (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references enrollment_session(id),
  eligible_debt_cents bigint, term_months int, monthly_cents bigint,
  total_cents bigint, savings_cents bigint, min_payment_baseline jsonb,
  pricing_version text, selected boolean default false, created_at timestamptz default now()
);

-- [DB-07] enrollment, agreement, funding
create table enrollment (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references enrollment_session(id), offer_id uuid references offer(id),
  esign_envelope_id text, signed_at timestamptz,
  dedicated_account_ref text, bank_link_ref text,
  first_deposit_date date, status text default 'pending'   -- pending | active | failed
);

-- [DB-08] hand-off and assistant
create table handoff (
  id uuid primary key default gen_random_uuid(), session_id uuid references enrollment_session(id),
  reason text, channel text, created_at timestamptz default now(), crm_ref text
);
create table assistant_message (
  id bigserial primary key, session_id uuid references enrollment_session(id),
  role text, content text, created_at timestamptz default now()
);
```

`[DB-09]` Sensitive-data vault: SSN, DOB and bank details are tokenized through a vault service (or encrypted with envelope encryption). Define: provider, retention, who can detokenize.

---

## 9. Backend API contract

REST, JSON, versioned `/v1`. Session id travels in an HTTP-only cookie. Every write returns the updated `session` summary (`stage`, `step`, `completed[]`) so the client can render progress. Money is integer **cents** on the wire, formatted in the UI.

```ts
// packages/contracts/src/api.ts
export type SessionSummary = { id: string; brand: 'achieve'|'fdr'; stage: StageId; step: string; completed: string[] };
export type StageId = 'start'|'verify'|'debts'|'budget'|'program'|'enroll';

// POST /v1/sessions
export type CreateSession = { req: { leadSource: { property?: string; campaign?: string; utm?: Record<string,string>; referrer?: string; partnerId?: string }; brandHint?: 'achieve'|'fdr' }; res: SessionSummary };   // brand resolved server-side from [DB-10]

// PUT /v1/sessions/:id/debt   (step 1)
export type PutDebt = { req: { amountCents: number }; res: SessionSummary };

// POST /v1/sessions/:id/eligibility   (step 2)
export type CheckState = { req: { state: string }; res: { eligible: boolean; reason?: 'state_unavailable'|'below_minimum'; session: SessionSummary } };

// POST /v1/sessions/:id/contact   (step 3) creates/updates the lead  [DB-01][INT-01]
export type PutContact = {
  req: { firstName: string; lastName: string; phone: string; email: string; consents: { sms: boolean; calls: boolean } };
  res: { session: SessionSummary; firstLook: FirstLook };
};
export type FirstLook = { monthsRange: [number, number]; monthlyRangeCents: [number, number]; totalCents: number };

// POST /v1/sessions/:id/credit-check   (step 5)  [INT-02]
export type CreditCheck = {
  req: { address1: string; city: string; state: string; zip: string; dob: string; authorizationAccepted: true };
  res: { status: 'ok'|'no_hit'|'thin_file'|'error'; identityQuestions?: IdentityQuestion[]; session: SessionSummary };
};
export type IdentityQuestion = { id: string; prompt: string; options: { id: string; label: string }[] };

// POST /v1/sessions/:id/identity   (step 6)  [INT-03]
export type VerifyIdentity = {
  req: { answers: { questionId: string; optionId: string }[]; skip?: boolean };
  res: { status: 'verified'|'needs_specialist'|'failed'; session: SessionSummary };
};

// GET /v1/sessions/:id/debts   (step 7)  [INT-02 -> DB-04]
export type GetDebts = { res: { debts: Debt[]; statedCents: number; foundCents: number; eligibleCents: number } };
export type Debt = { id: string; creditor: string; kind: string; balanceCents: number; source: 'credit_report'|'user_added'; included: boolean };
// PUT /v1/sessions/:id/debts  body: { debts: Debt[] }  -> recomputes eligibleCents

// PUT /v1/sessions/:id/hardship   (step 8)  [DB-05]
export type PutHardship = { req: { reason: HardshipReason | 'other'; otherText?: string }; res: { qualified: boolean; needsSpecialistConfirmation: boolean; session: SessionSummary } };
export type HardshipReason = 'job_loss_or_hours_cut'|'income_dropped'|'medical'|'divorce_or_separation'|'family_income_loss_or_death'|'unexpected_expense'|'disability_or_work_change';

// PUT /v1/sessions/:id/goal    body: { goal: string }
// PUT /v1/sessions/:id/budget  (step 10)  [DB-05]
export type PutBudget = { req: BudgetInput; res: { incomeCents: number; livingCents: number; leftCents: number; session: SessionSummary } };
export type BudgetInput = { employment: string; incomeCents: number; otherIncomeCents: number; housingCents: number; transportCents: number; foodCents: number; utilitiesCents: number; miscCents: number; otherDebtCents: number };

// GET /v1/sessions/:id/offer?term=36   (step 11)  [INT-09][DB-06]
export type GetOffer = { res: { options: number[]; selected: Offer; baseline: MinPaymentBaseline; budgetFit: { leftCents: number; spareCents: number; fits: boolean }; disclosures: string[] } };
export type Offer = { termMonths: number; monthlyCents: number; totalCents: number; savingsCents: number; eligibleDebtCents: number; pricingVersion: string };
export type MinPaymentBaseline = { monthlyCents: number; years: number; totalCents: number; capped: boolean };
// POST /v1/sessions/:id/offer/select  body: { term: number } ; POST .../acknowledgements body: { kind: 'estimate'|'risk' }

// POST /v1/sessions/:id/underwriting   (step 13)  [INT-04]
export type Underwrite = { req: { ssn: string }; res: { decision: 'approved'|'review'|'declined'; session: SessionSummary } };

// POST /v1/sessions/:id/agreement   (step 14)  [INT-05][DB-07]
export type CreateAgreement = { res: { envelopeId: string; signUrl?: string; documents: { id: string; title: string; url: string }[] } };
// POST /v1/sessions/:id/agreement/sign  body: { typedName: string; consents: { agreement: true; esign: true; dedicatedAccount: true } }

// POST /v1/sessions/:id/bank/link-token   [INT-07]  -> { linkToken }   (starts the Plaid Link flow)
// POST /v1/sessions/:id/bank   (step 15)  [INT-06][INT-07][INT-08][INT-16]  (publicToken is exchanged server-side)
export type LinkBank = { req: { publicToken: string; accountId: string; firstDepositDate: string }; res: { dedicatedAccountMasked: string; firstDepositDate: string; session: SessionSummary } };

// POST /v1/sessions/:id/dashboard-handoff   [INT-15]  -> { redirectUrl }  (one-time token into the client dashboard)
// GET  /v1/calendar/deposit-dates?from=   [INT-16]  -> next eligible bank business days
// POST /v1/sessions/:id/handoff   [INT-11]
export type Handoff = { req: { reason: string; channel: 'call'|'callback'|'chat'; phone?: string }; res: { ref: string; eta?: string } };

// POST /v1/sessions/:id/assistant   [INT-10]
export type AssistantAsk = { req: { text: string }; res: { answer: string; suggestions?: string[]; escalate?: boolean } };

// POST /v1/events   (analytics)  [INT-12]
```

**Errors:** `{ error: { code, message, field?, retryable } }`. Never leak vendor error text to the client. Every non-retryable error maps to a stop card with a person to talk to.

**Idempotency:** all POSTs that call a vendor accept an `Idempotency-Key` header.

---

## 10. Step-by-step flow specification

### 10.0 Step engine

Each step is an async function that **asks**, **waits for a valid submit**, **persists**, and returns. The engine renders the question (typed in), the card, then folds the card into an answer bubble.

```js
// reference: public/dex/dex.js
async function ask(spec) {
  // spec: { q, sub, lead, build(api) -> { nodes, get(), btn, secondary }, summary(values) }
  // 1. type the question (spec.q), fade in spec.sub
  // 2. build the card; focus first field
  // 3. wait for submit; get() returns the values or null (invalid -> shake + inline error)
  // 4. collapse the card into an answer bubble using spec.summary(values)
}
step('start', async () => {
  const v = await ask({
    q: 'Where do you live?', sub: 'Programs and consumer rules vary by state.', summary: (v) => v.state,
    build: () => { const f = stateSelect('state', 'State');
      return { nodes: [f.wrap], btn: 'Continue',
        get: () => f.inp.value ? { state: f.inp.value } : (f.bad('Please choose your state'), null) }; },
  });
  if (!v) return; Object.assign(D(), v);
  if (v.state === 'NJ') { await stopCard('state'); return 'stop'; }   // production: ask the API (state_rule) instead
  subDone('state');
});
```

**Production requirements for the engine**
- After each successful step, `PUT/POST` to the API; on success mark the sub-step done. On network failure, keep the answer in memory, show an inline retry, never lose input.
- **Resume:** reload restores the session by cookie, replays answered steps as bubbles (no typing animation), and continues at `session.step`.
- **Gated buttons** follow the disabled-until-ready rule in section 7: each card may provide a `ready()` predicate that is re-evaluated on every input, change, click and key event.
- **Back/edit:** tapping a completed sub-step in the path nav reopens that step; downstream totals recompute.
- **Stop states** (state unavailable, below minimum, declined, identity failed) render a stop card: what happened, why in plain words, a primary "Talk to a person," and where applicable an alternative.

### 10.1 Stage 1: Get started

**Step 1. Debt amount (`debt`)**
- Question: "About how much unsecured debt do you have?" Sub: "Add up credit cards, personal loans, store cards and medical bills. Leave out your mortgage and car loan. A rough number is fine."
- Control: slider `minDebt` to $100,000, step $500, label shows `$100K+` at the max. Note under it: "Programs generally start at {minDebt} in unsecured debt. Larger balances are welcome."
- API: `PUT /debt` → `[DB-01]` (`stated_debt`).
- Below `minDebt` is allowed to continue; the stop happens with a person offered (decided by `state_rule.min_debt_cents`, `[DB-02]`).

**Step 2. State (`state`)**
- Question: "Where do you live?" Select of 50 states + DC.
- API: `POST /eligibility` → `[DB-02]`. If unavailable → stop card "We can't enroll people in {state} online right now," with a person and an alternative `[LEGAL-02]` (confirm wording and states with compliance).

**Step 3. Contact (`contact`)**
- Question: "Your basic info" (neutral title: the step collects contact details and consents, not just who sees the estimate). Sub: "Checking your options will not affect your credit score."
- Fields: first name, last name, mobile phone (formatted), email.
- Two **unchecked, optional** checkboxes with full legal text beside them: SMS consent, calls consent (autodialer/prerecorded voice). Text: "Consent is not a condition for purchase." Stored in `consent` with `text_shown` `[DB-03]`.
- Same step states plainly, in a short card: **no upfront fees** and **credit impact** (see 10.5 wording).
- Button: **"See my estimate"**. Under it, a consent block: "By clicking 'See my estimate' you agree to the Terms of Use and Privacy Policy. Consent to texts and calls is optional and is not a condition of purchase. If you choose not to consent, you may call us to continue your inquiry."
- API: `POST /contact` creates the lead `[DB-01][INT-01]` and returns `firstLook`. Fire lead event `[INT-12]`.
- Validation: name 1 to 60 chars; phone 10 digits US; email RFC-valid; show inline errors; never block on consents.

**Step 4. First look (`first`)**
- Card: "Here's a first look": estimated monthly deposit **range**, program length **range**, total estimate. Under it the short estimate disclosure (section 15). A sentence says it is refined after the credit check.
- **"This is a plan, not a loan" (required):** one or two positive lines directly under the figures: "Instead of borrowing more, we negotiate with your creditors to settle for less than you owe, and you make one monthly deposit sized to your budget." Rationale: leads who expect a loan are the top retention problem; saying it at the moment of good news, before any credit pull, lets loan-seekers self-select out early. Wording needs compliance review `[LEGAL-07]`.
- **"I was hoping for a loan" link** under the button: opens "Talk to a person" with a loan-specific note (a specialist explains whether a loan or a debt relief plan fits better and can route to lending `[INT-11]`). Never a dead end.
- Source: `firstLook` from `[INT-09]` (placeholder logic in section 11).
- Button: **"Continue to refine my estimate"** (continues to Stage 2; the credit check is NOT here).

### 10.2 Stage 2: Verify you

**Step 5. About you (`about`)**
- Fields: street address, city, state (prefilled), ZIP, date of birth (MM/DD/YYYY, must be 18+).
- Above the button, the full **credit authorization** text with the button label **"Check my credit (no score impact)"**. Stored as `consent.kind = 'credit_auth'` `[DB-03]`.
- Working animation (checklist): "Confirming your identity", "Finding your accounts", "Checking eligible debts". Real call: `POST /credit-check` → soft pull `[INT-02]`. Soft inquiry only, no score impact.
- Results: `ok` → continue; `no_hit` or `thin_file` → stop card offering a person and the option to enter debts manually `[LEGAL-03]` (confirm policy); `error` → retry once, then a person.

**Step 6. Identity check (`id`)** has two verification paths. The system picks the path from the device and credit-file signals `[INT-03]`; the person can always fall back to the questions.
- **Path A, verified through the device (preferred when the signals allow):** no questions. The card shows "Checking your device…" with a spinner, then a large green circle with an animated check, the title "We've verified your identity" and "Confirmed through your device. No questions needed." The button reads "Continue" and is disabled until the check appears. The answer bubble reads "Verified through your device". The working list afterwards starts "Confirming your device". Production signals: phone-number-to-person match, carrier and SIM tenure, device and possession checks `[INT-03]`; the person's consent to the device check is part of the credit/identity authorization text `[LEGAL-01]`. Any mismatch or low confidence falls through to Path B.
- **Path B, three questions from the credit file:** title "Quick identity check". Three knowledge-based questions from the credit file, each with 4 to 5 options plus "None of these." `[INT-03]`.
- Questions are multiple choice (4 options plus "None of the above"); button **"Verify me"** is disabled until all three are answered. Skip link: "I'm not sure. Let a specialist verify me later" (summary bubble "Verify me later"). Skip: "I'll verify later with a specialist" → `identity_status = needs_specialist`; flow continues, enrollment is gated at step 13 (the SSN/underwriting step requires verified or specialist-cleared).
- Failure (2 attempts) → stop card with a person.

### 10.3 Stage 3: Your debts

**Step 7. Review debts (`review`)**
- Question: "Here's what we found." Editable table: creditor, balance (editable), remove, "Add a debt." Only **unsecured** debts are included by default `[INT-02]`; mortgages, auto loans and federal student loans are excluded and listed as excluded.
- Reconciliation note (required, always shown): "You told us about {stated}. Your credit report shows {found}." The confirmed total is `eligibleCents` and is the only total used afterwards. Persist edits `[DB-04]`. Button **"These look right"**. Each row says "on your credit report" or "added by you"; the total updates live as balances are edited; adding a debt needs a creditor name and a balance. A soft note lists what cannot be included (mortgages, auto loans, federal student loans).
- The assistant never re-asks whether the number is right.

**Step 8. Your situation (`hardship`): the qualification question**
- Qualification for a debt relief plan needs **debt plus a financial hardship**: state available, confirmed unsecured debt at or above the brand minimum, and a qualifying hardship. This step captures the hardship. Research (2026-12-18, secondary sources; both brands' own pages are the authority): debt settlement programs, including Freedom Debt Relief's stated criteria, require a qualifying financial hardship, commonly job loss, reduced income, unexpected major expenses, medical bills, divorce or separation, disability or illness, and the death of a spouse or income earner. Companies report that a meaningful share of prospects (about 20% for one provider) do not show a qualifying hardship. Confirm the list and any documentation rules with legal `[LEGAL-09]`.
- Placement: right after the debts are confirmed, before the plan explainer. The banner "Your debts are confirmed" shows here; the assistant (Liv) introduces herself and the debt total, then asks.
- Liv: "Debt relief is built for people going through a financial hardship, so I need to ask one thing: what has made money tight lately? Pick the closest match. You do not have to share details."
- Single choice, radio-style list (one pick), options in this order:
  1. I lost my job or my hours were cut
  2. My income dropped (pay cut, slower business, fewer shifts)
  3. Medical bills, illness or injury
  4. Divorce or separation
  5. A family member's income was lost, or a death in the family
  6. A large unexpected expense (home or car repair, legal costs)
  7. A disability or a change in my ability to work
  8. Something else (reveals a text field "Tell me in a few words"; the button stays disabled until it has text)
- Button "Continue", disabled until a choice is made. Answer bubble shows the chosen reason.
- **Rule:** options 1 to 7 qualify the person. "Something else" with text also moves forward but is flagged for a specialist to confirm later (`hardship_is_other`); a specialist decides whether it qualifies before final approval. Nothing here is verified or documented in this flow. If a brand decides some people can have no hardship, they get a stop card with a person, never a dead end `[LEGAL-09]`.
- Liv replies: "Thank you for telling me. That is one of the most common reasons people come to us, and it is exactly what a debt relief plan is meant for." (for "Something else", it adds "A specialist will go over this with you later.")
- API: `PUT /hardship` `[DB-05]`; the qualification result and the reason are stored with the offer snapshot context and passed to the specialist at hand-off `[INT-11]`.

**Step 8b. Plan explainer (inside the `goal` sub-step, before the goal question)**
- This is the first moment the debts are confirmed and the person is "pre-qualified" (state allowed, eligible unsecured debt at or above the minimum, and a qualifying hardship from step 8). **Never say "qualified" or "approved"**: final approval happens at underwriting (step 14). Say the debts "look like a fit" and that final approval comes after one more identity check `[LEGAL-07]`.
- The assistant's intro ends with "Let's see what we can do to help." (Not "I won't ask you the same things twice.")
- Liv explains in two short messages: your situation and these debts look like a fit; instead of paying every creditor every month the person makes one monthly deposit into an account they own, the team negotiates each debt for significantly less than the full balance, and the person approves every settlement.
- Then one card:
  1. **"What you would pay back in total" bar chart** (three horizontal bars scaled to the largest, animated left to right): *Paying minimums only* (years shown), *A consolidation loan* (labeled illustrative, with its assumed term and rate), *The {brand} plan* (estimated, fees included). Values come from the engine (section 11.1): `minPath(debt).total`, `loanTotal(debt).total`, `program(debt, recTerm).total`. A green savings line follows ("About $X less than paying minimums, and about $Y less than the loan above"), then a small legal line: illustration only, assumptions stated (about 19% APR on current accounts; loan 5 years at about 15% APR; plan figure is an estimate including fees), results vary and are not guaranteed.
  2. **"How a debt relief plan compares"**: three rows (paying minimums only, a consolidation loan, the brand's plan) in plain words, ending with "No upfront fees: we are paid only after a settlement you have approved."
  3. A soft caution box: "Every situation is different, so we will look at yours together. Settling debts will likely lower your credit score for a while, and we cannot promise specific results. You will see your real numbers before you decide anything."
  4. Button **"Let's explore"**; the answer bubble repeats "Let's explore".
- The loan comparison is **illustrative only**; production must source rate and term assumptions from the pricing service `[INT-09]` (never hard-coded), and every comparative claim needs compliance approval `[LEGAL-07]`.

**Step 9. Goal (`goal`)**
- Question: "What would you most like to do once you're debt-free?" Chips: Buy a home, Save for retirement, Pay for school, Start a business, Just breathe easier, Something else (free text). Stored `[DB-05]`. **No hardship questions.**
- The assistant speaks in chat bubbles (Liv mode) from the hardship step onward. It uses the goal in later copy.

### 10.4 Stage 4: Your budget

**Step 10. Budget (`budget`)**
- The assistant opens with a short **why** (required): the budget is asked so the plan fits what the person can really afford; an unaffordable deposit is the most common reason people don't finish; estimates are fine and editable later. Do not remove or shorten this to a bare instruction.
- One card, one screen: employment status (select), take-home pay per month, other income, housing, transportation, food, utilities, other living expenses, other debt payments (not in this program).
- A **running total** at the bottom updates live: income − living = "left each month." Monthly amounts only (no month/year duplicate fields).
- Validation: numeric, ≥ 0, formatted with $ and thousands separators; empty = 0 for optional rows.
- API: `PUT /budget` `[DB-05]`. Optional income verification `[INT-13]` (not in v1).

**Step 11. Budget summary (`bsum`)**
- Question: "Here's your budget." Three numbers: income, living costs, left each month. Edit link returns to step 10.

### 10.5 Stage 5: Your program

**Step 12. Your plan (`offer`)** (user-facing wording is "plan": the stage goal reads "Review your personalized plan" and the path-nav label is "Your plan". "Offer" stays as the internal name in code, API and database.)
- Header figure: "Estimated monthly deposit" with the amount on a white chip, "/month."
- Segmented control for **program length** (3 options from `termOptions`), labeled "Fastest" and "Lowest payment" on the ends. Changing it recomputes monthly, total, savings and budget fit **without moving the layout** (fixed column widths in the comparison table).
- Rows: estimated program length; estimated total you'll pay with "{monthly} × {months}. Fees included, 0% interest."; estimated savings vs full balance.
- **Budget fit** line: "Fits inside the {left} you have left each month, with {spare} to spare." If it does not fit, say so and offer a longer term or a person.
- **Comparison table** (fixed columns 38% / 33% / 29%): rows monthly payment¹, time to pay off², total cost of debt³; columns "Minimum creditor payments" vs the brand logo. Footnotes: "1. Minimum payments across your accounts today. 2. Time to pay off if you only make minimum payments. 3. Total of all payments, including interest. Program estimates include fees."
- Disclosure block (full estimate text, section 15) and a "How we calculate your total" expander.
- API: `GET /offer?term=` `[INT-09]`, then `POST /offer/select` `[DB-06]` (snapshot immutable).

**Step 13. What to expect (`expect`)**
- Liv: "Here's how it works, and what I'd want to know in your shoes." Then five plain-language items, in this order, in calm wording (the hard facts stay, the tone is reassuring):
  1. **One monthly deposit:** you deposit {monthly} into a dedicated, FDIC-insured account in your name; you control it and can see it any time.
  2. **{Brand} negotiates:** our team contacts your creditors to negotiate reduced settlements; no fee until an account is settled and you approve it.
  3. **You approve every settlement:** each offer comes to you for sign-off before any money moves.
  4. **Your credit along the way:** settling for less than you owe will likely lower your score for a while; for many people it starts to recover within a year or so after accounts are resolved, depending on their credit history; while you save, creditors may still contact you, report late payments or take legal action; "our legal partners can help negotiate with creditors on your enrolled accounts, and a specialist will guide you on what to do"; a settled account is resolved in full, including fees and interest. **Do not say lawyers will represent the person in court** unless legal confirms that for the brand `[LEGAL-08]`. The recovery-timing statement must be backed by company data `[DATA-01]`.
  5. **Staying on track:** programs take about {term} months; not everyone completes a program, most often because deposits become hard to keep up; results are not guaranteed; the deposit is sized to the budget and a specialist is there if things change.
- Required checkbox (the button reads "Enroll in this program" and is **disabled until checked**): "I understand this is a debt relief plan, not a loan. I have read and understand how the program works, including the effect on my credit and that results are not guaranteed. I understand I will review all program materials before I enroll." Stored `consent.kind = 'risk_ack'` `[DB-03]`. Secondary link "I have questions. Talk to a person."

### 10.6 Stage 6: Enroll

**Step 14. Confirm identity and underwrite (`ssn`)**
- Liv: "Last stretch. First I need to confirm your identity so underwriting can open your dedicated account. It takes about 5 minutes in all." Question: "To finish, confirm your identity." SSN field (button disabled until 9 digits) (masked, show/hide toggle, `inputmode=numeric`), a lock icon, plain statement how it's used and protected.
- Working animation: "Verifying your Social Security number", "Reviewing your information for approval", "Setting up your dedicated account." Real call `POST /underwriting` `[INT-04]` (SSN match or full pull plus internal rules `[INT-09]`).
- `approved` → continue; `review` → specialist stop card with the person's progress saved; `declined` → stop card with reasons permitted by `[LEGAL-04]` and alternatives.

**Step 15. Agreement and e-sign (`sign`)**
- Document list (program agreement, dedicated account agreement, disclosures) each with a "Read" action opening the PDF `[INT-05]`.
- **Risks section (plain language, expandable)** with three short paragraphs: (1) this only works if you can make your monthly deposit of {monthly} for the whole program, tell us early if deposits get hard, not everyone finishes and that is the most common reason; (2) we cannot guarantee creditors will settle, for what amount or how fast; the service is not available in every state and in some states the program is run through a law firm; (3) settling debts will likely lower your credit score for a while, creditors may still contact you and some may take legal action while you save, late fees and interest can keep adding to enrolled accounts until settled. The **original verbatim legal Risks text** is kept in `docs/dex/CHANGELOG.md` and in `brands.js` (`footer`); legal decides which wording ships `[LEGAL-01]`.
- Three required checkboxes: I have reviewed the agreement; I consent to sign electronically (E-Sign Act consent); I authorize the dedicated account. Typed full-name signature field must match applicant name (case-insensitive). The "Sign agreement" button is disabled until all three boxes are checked and a name of at least 3 characters is typed. All stored `[DB-03]`, envelope recorded `[DB-07]`.
- API: `POST /agreement` then `/agreement/sign`.

**Step 16. Bank and first deposit (`bank`)**
- Liv: "Nice! Almost there. Now connect the bank account your deposits will come from, and pick your first deposit date."
- **Connect your bank with Plaid `[INT-07]`.** A "Connect your bank" button opens the provider's hosted link flow (Plaid Link), with these four screens: *Select your bank* (searchable list) → *Sign in to {bank}* (credentials go to the bank, never to us) → *Choose an account* (checking or savings, masked number) → *Connected*. After linking the card shows "{bank} {account} ••1234, Connected with Plaid" with a Change link. **Never collect routing or account numbers in our own fields.** The server exchanges the Link `public_token` for an access token, calls Auth (account and routing) and Balance (optional sufficiency check), and stores only tokens/refs `[DB-09][DB-07]`.
- **First deposit date:** radio list of the next 4 eligible dates, starting about 5 days out. **Skip weekends and bank holidays** (US federal reserve holidays: New Year's Day, MLK Day, Presidents Day, Memorial Day, Juneteenth, Independence Day, Labor Day, Columbus Day, Veterans Day, Thanksgiving, Christmas, with Saturday holidays observed Friday and Sunday holidays observed Monday). Production reads the holiday calendar from the processor or a business-calendar service `[INT-16]` and also applies the processor's cutoff times `[INT-08]`. Note under the list: "Weekends and bank holidays are skipped."
- Note in a green box: the bank connection is secured by Plaid, we never see or store the bank login, and the monthly deposit amount.
- ACH authorization checkbox stored `[DB-03]`; schedule via processor `[INT-08]`; open the dedicated account `[INT-06]`. The "Confirm deposit plan" button is disabled until a bank is connected and a date picked.
- Result: masked account and first deposit date.

**Step 17. Welcome (`welcome`)**
- Confetti in the brand's two colors and a "You're enrolled" banner. Liv: "Welcome, {firstName}. You're enrolled in {brand}'s debt relief program." and "Your first deposit of {monthly} is scheduled for {date}. Between now and then we will set up your dashboard and introduce you to your team. Tell us right away if you receive any legal papers." (The earlier line "Keep paying essentials" was removed as confusing: **the client does not keep paying enrolled debts**. Deposits go to the dedicated account and settlements are paid from it only after the client approves each one.)
- **"What happens next" is an animated vertical timeline:** Today (agreement signed, account being opened); Within a day (a specialist reaches out) `[OPS-01]`; {first deposit date} (first deposit of {monthly}); Then (settlements begin, each sent to the client to approve before any money moves); About {term} months (enrolled debts resolved, timing depends on creditors).
- Questions card with the consultant phone number and hours.
- **Large primary CTA "Go to your dashboard".** In production this **hands off to the client dashboard** (a separate product): create or link the dashboard identity, pass the session and enrollment ids, sign the user in with a one-time token, and land on the first dashboard screen `[INT-15]`.
- Full footer legal (section 15). Send confirmation email/SMS `[INT-01][INT-14]`.

> The 17 steps above match the 17 sub-steps in the path nav. Numeric limits in this spec that are not from the reference (identity retries, vendor timeouts, assistant timeout) are proposals to confirm.

---

## 11. Estimate and offer engine

**Placeholder.** The reference model is calibrated, simple logic. Production must call the pricing service `[INT-09]`. Keep the model package as the **fallback and the test oracle**, and keep its function signatures as the service contract.

```js
// packages/model (reference: public/dex/model.js). Pure functions, no DOM. All figures illustrative.
// Calibrated so $38,800 gives about $1,003/mo minimums, 48 months at about $644/mo, $30,912 total.
export const money = (n) => '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
export const num = (s) => Number(String(s == null ? '' : s).replace(/[^0-9.]/g, '')) || 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const SETTLE_RATE = 30912 / 38800;      // program total as a share of enrolled debt, fees included

/* What happens if you only pay minimums: payments shrink as the balance falls; capped at 40 years. */
export function minPath(debt) {
  const apr = 0.19 / 12;
  let bal = debt, months = 0, paid = 0;
  const first = Math.round(debt * (0.01 + apr));
  while (bal > 1 && months < 480) {
    const interest = bal * apr;
    const pay = Math.min(bal + interest, Math.max(35, interest + bal * 0.01));
    bal -= pay - interest; paid += pay; months++;
  }
  return { monthly: first, years: Math.min(40, Math.round(months / 12)), capped: months >= 480, total: Math.round(paid) };
}
export const recTerm = (debt) => clamp(Math.round(debt / 808), 24, 48);
export function program(debt, term) {
  const t = term || recTerm(debt);
  const total = Math.round(debt * SETTLE_RATE);
  return { term: t, total, monthly: Math.round(total / t), savings: Math.max(0, debt - total) };
}
export function termOptions(debt) {
  const r = recTerm(debt);
  return [...new Set([Math.max(24, r - 12), Math.max(24, r - 6), r])].sort((a, b) => a - b);
}
/* A first look before anything is verified: a range, not a promise. */
export function ballpark(debt) {
  const r = recTerm(debt), p = program(debt, r);
  const lo = Math.max(24, r - 12), hi = 48;
  return { months: [lo, hi], monthly: [Math.round(p.total / hi), Math.round(p.total / lo)], total: p.total };
}
export function budget(b) {
  const income = num(b.income) + num(b.other);
  const living = num(b.housing) + num(b.transport) + num(b.food) + num(b.utilities) + num(b.misc) + num(b.otherdebt);
  return { income, living, left: income - living };
}
```

Also in the reference model: `loanTotal(debt, apr = 0.15, months = 60)` returns the illustrative consolidation loan used in the payback chart (standard amortization: `payment = P*r/(1-(1+r)^-n)`, `total = payment*n`).

### 11.1 Calculation inputs and where they come from

Every number the UI shows is a function of a few inputs. In production the inputs come from services or the database, never from constants.

| Calculation | Inputs | Source of each input | Output used in |
|---|---|---|---|
| First look range | stated debt, state, brand | stated debt `[DB-01]`; state rules and fee rules `[DB-02]`; pricing `[INT-09]` | Step 4 |
| Confirmed debt (`eligibleCents`) | tradelines, user edits, secured/excluded flags | bureau `[INT-02]` stored in `[DB-04]` | Steps 7 to 16 (the only total used after step 7) |
| Minimums-only path (`minPath`) | per-account balance, APR, minimum payment rule | balances `[DB-04]`; **real per-account APR and minimum-payment terms from the bureau tradeline `[INT-02]`** (the reference model assumes about 19% APR) | Step 8b chart, step 12 comparison table |
| Illustrative consolidation loan (`loanTotal`) | confirmed debt, assumed APR and term | **rate and term assumptions from pricing/compliance `[INT-09][LEGAL-07]`**, ideally by credit tier; never hard-coded | Step 8b chart |
| Program estimate (`program`) | confirmed debt, term, settlement rate, fee schedule | settlement rate and fees by state and brand `[INT-09][DB-02]`; **historical settlement and completion data `[DATA-01]`** | Steps 8b, 12, 13, 15, 16, 17 |
| Term options and recommended term | confirmed debt, minimum and maximum program length | pricing `[INT-09]` | Step 12 |
| Budget summary | income, expenses, other debt payments | user input `[DB-05]`; optional income verification `[INT-13]` | Step 11, budget fit at step 12 |
| Budget fit | monthly deposit vs money left each month | engine output vs `[DB-05]` | Step 12 |
| Credit-recovery statement | company data on score recovery after settlement | `[DATA-01]` (the "within a year or so" wording must be supported by data) | Step 13 |
| Underwriting decision | SSN match, full pull, internal rules, state rules | `[INT-04][INT-09][DB-02]` | Step 14 |
| First deposit date | today, processor cutoffs, bank holiday calendar | `[INT-08][INT-16]` | Step 16 |
| Savings footnote averages | client outcomes for a stated period | `[DATA-01]`, refreshed each release `[LEGAL-01]` | Closing disclosure |

Every offer shown is stored as an immutable snapshot with the `pricingVersion` and the assumptions used `[DB-06]`.

**Pricing service contract `[INT-09]`**

```ts
export interface PricingService {
  firstLook(input: { brand: BrandId; state: string; statedDebtCents: number }): Promise<FirstLook>;
  offer(input: { brand: BrandId; state: string; eligibleDebtCents: number; debts: Debt[]; termMonths?: number }): Promise<{
    options: number[]; selected: Offer; baseline: MinPaymentBaseline; pricingVersion: string; disclosures: string[];
  }>;
}
```

Rules: the offer **must** carry `pricingVersion`; the snapshot shown is stored `[DB-06]`; the estimate disclosure text is returned with the offer so legal can change it without a release. Display rounding: whole dollars; never show cents.

---

## 12. The assistant ("Liv")

**Role:** answer questions about cost, timing, credit impact, what happens if payments stop, where money sits, eligibility and privacy, in context, without blocking the step. Not a decision-maker: it never approves, quotes outside the offer, or gives legal, tax or financial advice.

**UI:** the dock is always present: "Ask a question…" field, 3 to 5 suggestion chips (Is this a loan? What does it cost? How long will it take? How will this affect my credit? What if I can't keep up? Where does my money sit?), "Talk to a person," and under it the line "AI can make mistakes. Check important info." Answers appear as bot bubbles with a "Back to your step" link. From stage 3, the assistant also asks the step questions in bubbles ("Liv mode").

**Reference behavior:** a keyword-matched knowledge base (`KB`) returns canned answers using brand and offer values; production replaces it with the assistant service below.

```js
const KB = [
  [/fee|cost|price|charge|pay for|how much (do|will) (i|you)/i, () => `There are no upfront fees. ${B.name} earns a fee only when a debt is settled and you have approved the settlement. ...`],
  [/how long|how many months|timeline/i, () => `Most programs run about two to four years. ...`],
  [/credit|score|fico/i, () => `Checking your options is a soft check and does not affect your score. ...`],
  [/fail|can.?t keep|miss|stop|quit|cancel/i, () => `Not every client completes the program ... tell us early and a specialist ...`],
  [/where.*(money|deposit)|account|fdic|safe/i, () => `Your deposits go into a dedicated, FDIC-insured account in your name. ...`],
  [/person|human|agent|call|consultant/i, () => `Of course. You can talk to a person any time ... call ${B.dc.phone}.`],
];
```

**Production `[INT-10]`:** an LLM service behind `POST /assistant`.

```ts
export interface AssistantService {
  answer(input: {
    brand: BrandId; sessionContext: { stage: StageId; step: string; state?: string; offer?: Offer; eligibleDebtCents?: number };
    history: { role: 'user'|'assistant'; content: string }[]; text: string;
  }): Promise<{ answer: string; suggestions?: string[]; escalate?: boolean }>;
}
```

System prompt template (fill `{…}`):

```
You are {assistant}, the enrollment assistant for {brandName}. You help a person finish enrolling in a debt relief program.
Rules:
- Use ONLY the facts in CONTEXT and the approved FAQ. If unsure, say you are not sure and offer a person.
- Never promise results, never give legal, tax or financial advice, never quote numbers that are not in CONTEXT.
- State plainly: no upfront fees; credit score will likely drop; not everyone completes the program; creditors may still collect or sue.
- Keep answers under 80 words. Do not ask for SSN, bank details or passwords in chat.
- If the person is distressed, mentions legal action, hardship, or asks for a human, set escalate=true.
CONTEXT: {json}   FAQ: {approvedFaq}   DISCLOSURES: {approvedDisclosures}
```

Guardrails: log every exchange `[DB-08]`; block PII patterns (SSN, card numbers) before sending to the model; a compliance review `[LEGAL-05]` of the FAQ and prompt is required before launch; fall back to the keyword KB if the model times out (2.5s).

---

## 13. Human hand-off ("Talk to a person")

Available on **every** screen (dock button, stop cards, error states).

- Modal: "Talk to a person" with the consultant phone number as a tap-to-call link, hours (FDR shows them), and "Request a call back" (phone prefilled from step 3).
- Request creates a `handoff` row `[DB-08]` and a CRM task `[INT-11]` containing **session context**: stage, step, stated and confirmed debt, offer shown, goal, last 10 assistant messages, consent flags, and a one-click link to resume the session.
- After hand-off the session stays resumable; the agent can complete steps on the person's behalf `[OPS-02]`.
- Never a dead end: closing the modal returns to the exact step.

---

## 14. Integration and database placeholder registry

Build each as an **interface + mock**. Vendor names are examples of the class of provider, **not decisions**.

| Tag | What | Called when | Example class | Notes |
|---|---|---|---|---|
| INT-01 | CRM / lead capture, messaging triggers | contact step; each milestone | Salesforce, HubSpot | Create lead, upsert on resume |
| INT-02 | Credit bureau soft pull (+ tradelines) | about-you step | TransUnion, Experian, Equifax | Soft inquiry only; filter unsecured |
| INT-03 | Identity verification: device and phone-based verification first, knowledge-based questions as fallback | identity step | device/phone identity provider, LexisNexis, bureau KBA | Specialist fallback; device path needs the person's consent |
| INT-04 | SSN verification / underwriting | step 14 | bureau full pull + internal rules | Decision: approved / review / declined |
| INT-05 | E-signature and document generation | step 15 | DocuSign, Adobe Sign | Store envelope id, signed PDFs |
| INT-06 | Dedicated settlement account | step 16 | account/escrow provider | Open account, return masked ref |
| INT-07 | Bank account linking and verification | step 16 | Plaid (Link, Auth, optional Balance), MX | Hosted widget only; server exchanges public token; store only token refs |
| INT-08 | ACH / payment processor | step 16 | processor | Schedule first deposit |
| INT-09 | Pricing and offer engine | first look, offer, underwriting | internal service | Returns `pricingVersion` and disclosures |
| INT-10 | LLM for the assistant | assistant | LLM API | Section 12 |
| INT-11 | Contact center / CRM hand-off | talk to a person | telephony + CRM | Pass session context |
| INT-12 | Analytics and event tracking | every step | analytics platform | No PII |
| INT-13 | Income verification (optional, later) | budget | payroll/bank income provider | Not in v1 |
| INT-14 | Transactional email and SMS | welcome, resume links | ESP, SMS | Respect consent flags |
| INT-15 | Client dashboard hand-off (identity link, one-time sign-in token, deep link) | welcome CTA "Go to your dashboard" | internal dashboard / identity provider | Separate product; pass session and enrollment ids |
| INT-16 | Business calendar (bank holidays) and processor cutoffs | first deposit dates | processor or calendar service | Reference code hard-codes US federal reserve holidays |
| DB-01 | Lead and session store | every step | PostgreSQL | |
| DB-02 | State rules and eligibility config | state step | config table | Ops-managed |
| DB-03 | Consent ledger (append only) | every consent | | Text shown + version |
| DB-04 | Debts | review step | | Source and edits |
| DB-05 | Budget and goal | budget step | | |
| DB-06 | Offer snapshots | offer step | | Immutable |
| DB-07 | Enrollment and agreement | sign, bank | | |
| DB-08 | Hand-off and assistant transcript | assistant, hand-off | | |
| DB-09 | Sensitive data vault (SSN, DOB, bank) | credit, SSN, bank | tokenization service | Define retention |
| DB-10 | Lead source to brand routing | session creation | config table | Section 6.1; default brand for unattributed traffic TBD |
| DATA-01 | Company outcome data: settlement rates, completion rates, credit-score recovery | pricing, what to expect, savings footnote | analytics warehouse | Replaces blog figures; needed to back "recover within a year or so" |
| LEGAL-01 | Achieve-approved legal copy | all disclosures | | Reference copy is placeholder |
| LEGAL-02 | State availability and wording | state step | | |
| LEGAL-03 | Thin-file / no-hit policy | credit result | | |
| LEGAL-04 | Decline reasons that may be shown | underwriting | | |
| LEGAL-05 | Assistant FAQ and prompt review | assistant | | |
| LEGAL-07 | Pre-qualification wording, plan-comparison claims, payback chart assumptions, credit-impact framing | plan explainer, what to expect | | Compliance review |
| LEGAL-09 | Qualifying hardship list, whether documentation is ever required, and how "other" is decided, per brand and state | hardship step | | Research list in step 8 is a starting point only |
| LEGAL-08 | Exact scope of legal support per brand (negotiation only vs court representation) | what to expect | | Copy says "legal partners can help negotiate"; Achieve scope unconfirmed |
| OPS-01 | Post-enrollment next steps and SLAs | welcome | | |
| OPS-02 | Agent-assisted completion | hand-off | | |

**Adapter pattern (apply to every INT)**

```ts
// packages/integrations/src/creditBureau.ts   [INT-02]
export interface CreditBureau {
  softPull(input: { applicant: ApplicantInput; authorizationConsentId: string }): Promise<
    | { status: 'ok'; identityQuestions: IdentityQuestion[]; tradelines: Tradeline[] }
    | { status: 'no_hit' | 'thin_file' | 'error'; message?: string }>;
}
export type Tradeline = { creditor: string; kind: string; balanceCents: number; secured: boolean };

// mock: deterministic, used by dev and tests
export const mockCreditBureau: CreditBureau = {
  async softPull() {
    return { status: 'ok', identityQuestions: MOCK_QUESTIONS, tradelines: [
      { creditor: 'Chase', kind: 'Credit card', balanceCents: 1330000, secured: false },
      { creditor: 'Bank of America', kind: 'Credit card', balanceCents: 1250000, secured: false },
      { creditor: 'Wells Fargo', kind: 'Credit card', balanceCents: 300000, secured: false },
      { creditor: 'US Bank', kind: 'Credit card', balanceCents: 1000000, secured: false },
    ] };
  },
};
// real: TODO([INT-02]) implement against the chosen bureau; do not invent endpoints.
```

Provide the same shape for: `IdentityVerifier`, `Underwriter`, `ESign`, `DedicatedAccountProvider`, `BankLinker`, `PaymentProcessor`, `PricingService`, `AssistantService`, `Crm`, `Messenger`, `Analytics`.

Configuration is environment variables only, with a `.env.example` listing each `INT_*_BASE_URL`, `INT_*_API_KEY` as empty placeholders. Feature flag `INTEGRATIONS=mock|live` per adapter.

---

## 15. Legal and compliance matrix

Every disclosure is stored as versioned text per brand (`LegalText`) and every consent records the **exact text and version shown**.

```ts
export interface LegalText {
  footer: string[];        // main disclosure, closes the flow; shown in full on the welcome screen
  estimate: string[];      // estimate disclosure (short form at first look, full at the offer)
  sms: string; calls: string;               // contact step checkboxes
  creditAuth: string;                       // credit authorization
}
```

| Disclosure / consent | Where | Required behavior |
|---|---|---|
| Unsecured-only; not a loan; not credit repair; "debt-free" refers to enrolled debt; estimates not guaranteed; credit impact; collections and lawsuits possible; tax; fees vary by state; registration number (FDR) | Footer; closing screen in full; "what to expect" repeats the risks | Always reachable; full text on welcome |
| Savings claims footnote (averages for clients who completed or terminated in 2023) | Closing screen | Update the year and data source on each release `[LEGAL-01]` |
| SMS consent | Contact step | Optional, unchecked, full text, not a condition of purchase |
| Calls consent (autodialer / prerecorded voice) | Contact step | Optional, unchecked, full text |
| Credit report authorization (soft inquiry) | About-you step, above the button | Button label "Check my credit"; stored before the pull |
| Estimate disclosure (not actual amounts; assumptions; 29.99% for delinquent cards; military benefits SCRA/MLA) | First look (short), offer (full) | Text returned by pricing service with the offer |
| Table footnotes 1, 2, 3 | Offer comparison | Always |
| Risk acknowledgement | What to expect | Required checkbox |
| E-Sign consent, agreement review, dedicated account authorization | Agreement | Three required checkboxes + typed signature |
| ACH authorization | Bank step | Required checkbox |
| "AI can make mistakes. Check important info." | Under the question bar | On every screen |
| Cookie / session replay notice, Privacy Policy, Terms links | Site-level | Add per brand `[LEGAL-01]` |

Reference text for FDR was transcribed from the current flow's screenshots; Achieve text is a name swap and is placeholder only. **Do not ship either without legal sign-off.**

---

## 16. Analytics and events

Events (no PII; session id and brand on all): `session_started`, `step_viewed{step}`, `step_completed{step,ms}`, `step_error{step,code}`, `stop_shown{kind}`, `first_look_shown{monthlyRange}`, `credit_check_result{status}`, `identity_result{status}`, `debts_edited{delta}`, `budget_completed{left}`, `offer_viewed`, `term_changed{from,to}`, `risk_ack`, `underwriting_result{decision}`, `agreement_signed`, `bank_linked`, `enrolled`, `assistant_asked{chip|typed}`, `handoff_requested{reason,channel}`, `abandon{step}` (on page hide).

Funnel dashboard: stage-to-stage conversion, median time per step, drop-off at first look, credit check, budget and SSN.

---

## 17. Non-functional requirements

- **Security:** TLS everywhere; HTTP-only, SameSite cookies; CSRF protection; field-level encryption or vault for SSN, DOB and bank data `[DB-09]`; no sensitive values in logs, URLs, analytics or error messages; rate limit credit-check and underwriting; audit log of every consent and every vendor call (request id, not payload).
- **Privacy:** data minimization; honor deletion requests for abandoned sessions after the retention window `[LEGAL-06]`.
- **Performance:** first paint under 1.5s on 4G; step transitions under 300ms excluding vendor calls; vendor calls show a working animation, with a 20s timeout and graceful fallback to a person.
- **Reliability:** idempotent vendor calls; resume after reload; if a vendor is down, save progress and offer a person and a callback.
- **Browsers:** current Chrome, Safari, Edge, Firefox; iOS Safari 16+, Android Chrome.
- **Responsive:** 360px to 1920px; test 390, 768, 1280.
- **i18n:** copy lives in message files per brand; English first; Spanish planned `[OPS-03]`.

---

## 18. Test plan and acceptance criteria

**Unit:** model functions (use the calibration case: $38,800 → minimums ≈ $1,003/mo, 48 months ≈ $644/mo, total ≈ $30,912); budget math; phone/DOB/ZIP validators; consent text storage.

**Contract:** each adapter mock and real implementation passes the same contract tests.

**End-to-end (Playwright), for both brands:**
1. Happy path from slider to welcome, using mocks; asserts a funded-account summary and stored consents with exact text.
2. State unavailable → stop card → "Talk to a person" opens, session resumable.
3. Identity skipped → flow continues → blocked at underwriting until specialist-cleared.
4. Edit a debt, add a debt, remove a debt → total recomputes → every later screen uses the new total.
5a. Every gated button (what to expect, agreement, bank, goal, state, SSN, identity) is gray and non-submitting until its requirement is met, then brand-colored.
5b. Bank step: mock link flow completes; deposit dates never fall on weekends or bank holidays (test with Dec 25 and Jan 1).
5. Change program length three times → comparison table **column widths do not change** and nothing jumps vertically.
6. Budget does not fit the offer → message and longer-term option shown.
7. Reload mid-flow → resumes at the same step with previous answers shown as bubbles.
8. Phone viewport: path nav bottom sheet, chip row scrolls, no horizontal overflow.
9. Reduced motion: no typing, no confetti, scroll instant.
10. Assistant: each chip returns an answer; "Back to your step" returns to the card; model timeout falls back to the KB.

**Acceptance (definition of done):** all 17 steps implemented against mocks; both brands pass the E2E suite; every `[INT]` and `[DB]` has an interface, mock, contract test and a `TODO` for the real implementation; a11y audit passes; legal has signed off copy (`LEGAL-01..05`, `07`, `08`); no secrets in the repo.

---

## 19. Open questions

1. Assistant name: keep "Liv" for both brands, or give Achieve its own?
2. Achieve's approved legal copy and registration text (`LEGAL-01`).
3. States served by each brand, and per-state fee rules (`DB-02`).
4. Policy for thin-file or no-hit credit results (`LEGAL-03`).
5. Which bureau, identity, e-sign, account, bank-link and processor vendors (all `INT-*`).
6. Is income verification wanted in v1 (`INT-13`)?
7. Real pricing logic and who owns it (`INT-09`); how often disclosures change.
8. Should the flow keep the SSN step before the offer is signed, or earlier, given underwriting needs?
9. Post-enrollment handoff: what the person sees next (`OPS-01`).
10. Retention periods for abandoned sessions (`LEGAL-06`).
11. Default brand for traffic with no attributable lead source (section 6.1, `DB-10`).
12. Scope of legal support per brand: negotiation only, or court representation (`LEGAL-08`)?
13. Real credit-recovery and settlement statistics to cite (`DATA-01`).
14. Dashboard hand-off mechanics: identity, token and landing screen (`INT-15`).
15. Which bank holidays and processor cutoffs apply to first deposit dates (`INT-16`).

---

## 20. Call-point map: where each step calls a service, the database, or a calculation

Read this table first when planning the back end. "Calc" means a function in `packages/model` that must be backed by real inputs in production (section 11.1).

| Step | Reads (DB / service) | Writes (DB / service) | Calculation | Vendor calls |
|---|---|---|---|---|
| Entry | `[DB-10]` lead-source to brand mapping | `[DB-01]` create session (brand fixed) | none | `[INT-12]` session_started |
| 1 Debt amount | brand `minDebt` | `[DB-01]` stated debt | none | none |
| 2 State | `[DB-02]` state rule (available, min debt, fees) | `[DB-01]` | availability check | none |
| 3 Contact | none | `[DB-01]` lead, `[DB-03]` SMS and calls consents | none | `[INT-01]` create lead; `[INT-12]` |
| 4 First look | `[DB-02]`, pricing | `[DB-06]` first-look snapshot (optional) | `ballpark(debt)` via `[INT-09]` | `[INT-09]` |
| 5 About you | none | `[DB-01]` address; `[DB-09]` DOB token; `[DB-03]` credit authorization | none | `[INT-02]` soft pull (returns tradelines and identity questions) |
| 6 Identity check | questions from the pull | `[DB-01]` identity status | none | `[INT-03]` verify answers |
| 7 Review debts | `[DB-04]` debts (from pull) | `[DB-04]` edits, additions, removals | confirmed total `eligibleCents` (unsecured only) | none |
| 8 Your situation (hardship) | none | `[DB-05]` hardship reason, qualification flag | qualification rule (state + debt minimum + hardship) | none |
| 8b Plan explainer | `[DB-04]` confirmed debts, pricing | none | `minPath`, `loanTotal`, `program(recTerm)` via `[INT-09]` | `[INT-09]` |
| 9 Goal | none | `[DB-05]` goal | none | none |
| 10 to 11 Budget | none | `[DB-05]` budget | `budget()` (income, living, left) | `[INT-13]` optional income verification |
| 12 Plan | `[DB-05]` left each month, `[DB-04]` total, `[DB-02]` fee rules, pricing | `[DB-06]` immutable offer snapshot with `pricingVersion` | `program(term)`, `termOptions`, budget fit, comparison table via `[INT-09]` | `[INT-09]` |
| 13 What to expect | offer snapshot, disclosure text | `[DB-03]` risk acknowledgement with exact text | none (statistics from `[DATA-01]`) | none |
| 14 Confirm identity (SSN) | none | `[DB-09]` SSN token; `[DB-01]` decision | underwriting rules | `[INT-04]` SSN match or full pull plus rules `[INT-09]` |
| 15 Agreement | offer snapshot | `[DB-03]` e-sign, agreement and dedicated-account consents; `[DB-07]` envelope | none | `[INT-05]` generate and sign documents |
| 16 Bank | deposit calendar | `[DB-07]` bank link ref, first deposit date; `[DB-03]` ACH authorization; `[DB-09]` account tokens | next eligible business days | `[INT-07]` Plaid Link, Auth (Balance optional); `[INT-06]` open dedicated account; `[INT-08]` schedule ACH; `[INT-16]` holidays |
| 17 Welcome | enrollment summary | `[DB-07]` status active | none | `[INT-14]` confirmation email and SMS; `[INT-01]` CRM milestone; `[INT-15]` dashboard hand-off |
| Assistant (any time) | session context | `[DB-08]` transcript | none | `[INT-10]` LLM |
| Talk to a person (any time) | session context | `[DB-08]` hand-off row | none | `[INT-11]` contact center and CRM |

---

## 21. Behavior and copy register (details that are easy to miss)

The reference code in `public/dex/` is the source of truth. This register lists behavior and copy that are easy to miss.

**Shell and navigation**
- Header: brand logo (left, links to the page), "{Stage label}: n of m steps" text, tap-to-call phone link (phone icon and number; icon only on small phones), 4px progress bar under the header (minimum visible width 4%).
- Path nav (right column on desktop): "Your path to a debt solution", animated percent (tween 700ms), thin progress bar, six stages. Done stages show a check and are green; the current stage shows its sub-steps with done markers; later stages show their number. Percent = (completed stages + done sub-steps of current / its total) / 6.
- Phone: a strip under the header ("{pct}% · Stage n of 6" and "Your path") opens the path as a bottom sheet with a backdrop and close button.
- Stage banners appear between stages: "Your debts are confirmed", "Your budget is set", "Your program is chosen", "You're enrolled".
- Working cards (checklist with spinner then check, fades out): after About you ("Verifying your information", "Running a soft credit check", "Finding your accounts"), after Identity ("Matching your answers", "Pulling your accounts from your credit report"), at underwriting (step 14).
- Stream: the newest element sits about 14% below the top; a gradient mask fades the top edge; the first message has top margin so it never sits under the mask; `follow()` re-measures every frame for 1.2s after an animation starts.
- Cards collapse into right-aligned answer bubbles (brand color, white text); the question stays above as the assistant's bubble. Before stage 3 questions are typed as headings; from stage 3 the assistant (Liv) speaks in chat bubbles with an avatar (white circle ring in the accent color).

**Forms and validation (exact)**
- Phone: formats as (###) ###-####, 10 digits required. Email: simple RFC check. ZIP: 5 digits. DOB: MM/DD/YYYY auto-formatted, month 1 to 12, day 1 to 31, year 1900 to (this year minus 18). SSN: masked password field with ###-##-#### formatting and show/hide, 9 digits required. Money fields: $ prefix, thousands separators, numeric keypad.
- Errors are inline under the field (red, `aria-live`), the field border turns red, and the card shakes. Required: first and last name; state; income and employment on the budget step.
- Stop state (unavailable state): production reads `[DB-02]`. Stop card: "We can't enroll you online just yet" plus a "Talk to a person" button.

**Exact button labels:** Continue (debt, state), See my estimate, Continue to refine my estimate, Check my credit (no score impact), Verify me, These look right, Continue (hardship, goal, budget), Let's explore, Looks right, show me my program, This works for me (plan), Enroll in this program, Confirm (SSN), Sign agreement, Confirm deposit plan, Go to your dashboard.

**Goal step chips:** Get out of debt faster, Lower my monthly payments, Buy a home, Rebuild my savings, Something else (reveals a text field; the button stays disabled until it has text).

**Budget:** employment chips (Full-time, Part-time, Self-employed, Retired, Unemployed, Other). Fields: take-home pay (help text "After taxes. Leave out government assistance and investment income."), other income (optional), housing, transportation, food and personal care, utilities, other expenses, other loan payments. Live card "Estimated left each month" (turns red and shows a minus when negative) with a two-part meter (living costs vs left). The assistant opens with the why-we-ask message (section 10, step 10).

**Plan step:** program length control with three options; monthly amount on a white chip; changing length recomputes without any layout shift (fixed table columns 38/33/29%, tabular numerals).

**Assistant dock:** suggestion chips: Is this a loan? / What does it cost? / How long will it take? / How will this affect my credit? / What if I can't keep up? / Where does my money sit? The keyword knowledge base covers: fees, timeline, credit, failing to keep up, what to do meanwhile (collectors, lawsuits: "Your housing, utilities and food are not part of the program, so keep paying those. A specialist will confirm what to do for each enrolled account"), where money sits, privacy, eligibility and minimum, why we ask, loan vs relief, talk to a person; anything else gets a graceful "I only know the basics" answer and a person. Answers type in at about 9ms per character and end with a "Back to your step" link.

**Talk to a person modal:** consultant phone as a large tap-to-call button, hours table (FDR only), "Back to my enrollment" closes it, backdrop click closes it. With `loan: true` the intro changes to the loan-specific note.


**Copy that is placeholder or needs approval:** Achieve legal text (name swap), all dollar figures, loan assumptions, "within a year or so" credit recovery, "our legal partners can help negotiate", the identity questions, bank list in the link flow.

---

## 22. Assets, styling and file bundle

Each brand folder uploaded to Google Drive is **self-contained**: everything needed to run that brand without the other folder or the website repository.

```
{Brand}/
  index.html            brand page (sets window.DEX = { brand }, the two brand colors, logo heights)
  logo.png              brand logo (header); Achieve also mark.png (favicon); FDR also favicon.png, favicon-32.png, apple-touch-icon.png (sunrise)
  dex/                  shared engine copied into the bundle
    dex.js  dex.css  model.js  brands.js  dom.js  FLOW.md
  tests/dex-model.test.mjs   engine tests
  README.md             how to run (static server) and where each file is used
```

- **Fonts:** Figtree 400 to 800 from Google Fonts (`<link>` in `index.html`). For production, self-host the font files.
- **Icons:** inline SVG paths in `dom.js` (`icon(name, size, strokeWidth)`): check, up, x, edit, headset, phone, send, card, debt, home, bag, dots, lock, eye, upload, camera, file, info, plus, sparkle, mic, search, copy, thumb, refresh, share, clip, sidebar, chat, speaker, play, pause, menu, compose, list, shield, link, star. No icon font or external icon library.
- **Colors:** two brand variables `--ind` (primary) and `--acc` (accent). Achieve `#3300ff` and `#38aa3a`; FDR `#25408F` and `#D2242A`. Everything else is derived with `color-mix()` (section 7). Fixed neutrals: ink `#1f2120`, muted `#666877`, lines `#e4e5ee` and `#d3d5e2`, tint `#f6f7fb`, ok `#38aa3a`, bad `#c8321a`. Disabled buttons: background `#d8dae6`, text `#8a8ea3`.
- **FDR favicon:** the sunrise (red rays) from the FDR logo on a transparent background: `favicon.png` (256px), `favicon-32.png` (32px) and `apple-touch-icon.png` (180px, white background), linked in the FDR `index.html`. Achieve uses its mark (`mark.png`).
- **Logos:** header height 54px desktop and 42px phone for FDR (`--logo-h`, `--logo-hm`); Achieve uses its default height. Logos are PNG; production should use SVG.
- **CSS:** `dex.css` is the complete design system (about 380 lines): tokens, shell and layout, path nav and bottom sheet, cards and answer bubbles, form fields, chips and option lists, slider, tables and figures, comparison table, payback chart (`.pb*`), working checklist, timeline (`.tl*`), Plaid-style modal (`.pl*`), modals, assistant dock, disabled buttons (`.btn.is-off`), mobile rules and reduced-motion rules.
- **Brand config** (`brands.js`) holds colors, logos, phone numbers, assistant name, minimum debt and **all legal text per brand** (footer, estimate disclosure, SMS, calls, credit authorization). It is reproduced in Appendix A of this document.
- **No build step:** plain ES modules; serve the folder statically (for example `python3 -m http.server`) and open `index.html`. Paths in the bundle's `index.html` are relative so it runs from any folder.

### Appendix A: `brands.js` (brand configuration and legal text, verbatim)

```js
/* Brand configuration for the two brands. The flow, copy structure, layout and components are identical;
   only the color pair, logo, phone numbers and brand-specific legal text differ.
   LEGAL: the Freedom Debt Relief text is transcribed from the current flow's screenshots (Dec 2026). The Achieve text is the
   same substance with the brand name swapped and the FDR-only registration number removed. It is placeholder copy for the
   reference and must be replaced by Achieve's own approved language before anything real is built. */

const legalFor = (n, reg) => ({
  footer: [
    `${n} enrolls only unsecured debts, such as unsecured loans and credit cards. Any claims including “debt-free” statements are only referring to enrolled debt. ${n} is not a loan and does not provide relief for federally backed student loans or secured debt, such as auto loans or mortgages. All estimates for ${n}’s services are based on prior results, which will vary depending on your specific enrolled creditors and your individual program terms, including your ability to maintain your program deposits. ${n}’s services are estimated to resolve your debt faster and for a lower amount than your current monthly minimum payments. Not all ${n} clients are able to complete their program for various reasons, including their ability to save sufficient funds. ${n} does not guarantee that your debts will be resolved for a specific amount or percentage or within a specific period of time. ${n} is not a lender, creditor, or debt collector and is not a credit repair organization and does not provide or offer services or advice to repair, modify, or improve your credit. ${n} does not assume your debts, make monthly payments to creditors or provide tax, bankruptcy, accounting or legal advice. ${n}’s services are not available in all states and some programs may be offered through a law firm for legal services. ${n}’s fees may vary from state to state. Please contact a tax professional to discuss potential tax consequences of less than full balance debt resolution. The use of ${n} services will likely adversely affect your creditworthiness, may result in you being subject to collections or being sued by creditors or collectors and may increase the outstanding balances of your enrolled accounts due to the accrual of fees and interest. However, negotiated settlements ${n} obtains on your behalf resolve the entire account, including all accrued fees and interest. It is expected that you read and understand all program materials prior to enrollment.${reg ? ' ' + reg : ''}`,
    `Savings claims are an average, inclusive of ${n}’s fees, for all clients who either completed or terminated a debt resolution program in the year 2023. Individual results will vary based on your circumstances. If debt resolution ends up being a suitable option for you, we’ll provide you a tailored estimate of your program.`,
  ],
  estimate: [
    `Our estimates are based on prior results, which will vary depending on your specific enrolled creditors and your individual program terms. Not all clients are able to complete their program for various reasons, including their ability to save sufficient funds. We do not guarantee that your debts will be resolved for a specific amount or percentage or within a specific period of time. We do not assume your debts, make monthly payments to creditors or provide tax, bankruptcy, accounting or legal advice or credit repair services. Our service is not available in all states, including New Jersey, and our fees may vary from state to state. Please contact a tax professional to discuss potential tax consequences of less than full balance debt resolution. The use of debt settlement services will likely adversely affect your creditworthiness, may result in you being subject to collections or being sued by creditors or collectors and may increase the outstanding balances of your enrolled accounts due to the accrual of fees and interest. However, negotiated settlements we obtain on your behalf resolve the entire account, including all accrued fees and interest.${reg ? ' ' + reg : ''}`,
    `These estimates are not actual amounts or periods and are based on information you have provided, information from your credit report and/or information from third parties. Estimates are not for general use and are an approximation and not a guarantee. These estimates are based on assumptions derived from prior experience and publicly available information on interest rates, charges and minimum payment requirements for consumer debt, including the average APR on credit card accounts as reported in the Federal Reserve Board of Governor’s statistical release on Consumer Credit for the previous quarter and 29.99% for delinquent credit cards. These rates are blended with any other fixed term repayment and high interest loans you may have. Your actual rates, charges, fees and minimum payment requirements may be higher or lower. Actual estimates could also vary based on receipt of military benefits (SCRA and/or MLA).`,
  ],
  sms: `I consent to receive text messages, including marketing and account notifications, from ${n} at any mobile telephone number I provide. Message and data rates may apply. Consent is not a condition for purchase. Reply HELP for help. Reply STOP to cancel. If you choose not to consent, you may call us to continue your inquiry. Your SMS opt-in will not be shared with third parties for marketing purposes.`,
  calls: `I consent to receive calls, including marketing and promotional messages, from ${n}, including through the use of an automatic telephone dialing system or an artificial or prerecorded voice, at any telephone number I provide.`,
  creditAuth: `By clicking “Check my credit” I hereby confirm my written authorization for ${n} to verify my identity and obtain my credit report in order for ${n} to confirm my outstanding unsecured debts and evaluate potential debt solutions. This is a soft inquiry and does not affect my credit score.`,
});

export const BRANDS = {
  achieve1: {
    id: 'achieve1', name: 'Achieve', color: '#3300ff', accent: '#38aa3a',
    logo: '/achieve1/logo.png', mark: '/achieve1/mark.png', title: 'Achieve | Get out of debt',
    phone: '(833) 435-2021', phoneHref: '+18334352021',
    dc: { phone: '833-598-0058', href: '+18335980058', hours: null },
    assistant: 'Liv', minDebt: 7500,
    legal: legalFor('Achieve', ''),
  },
  fdr: {
    id: 'fdr', name: 'Freedom Debt Relief', short: 'Freedom', color: '#25408F', accent: '#D2242A',
    logo: '/fdr/logo.png', mark: '/fdr/logo.png', title: 'Freedom Debt Relief | Get out of debt',
    phone: '(888) 332-8180', phoneHref: '+18883328180',
    dc: { phone: '833-561-3143', href: '+18335613143', hours: [['Monday – Thursday', '7 AM – 9 PM CST'], ['Friday', '7 AM – 8 PM CST'], ['Saturday – Sunday', '7 AM – 8 PM CST']] },
    assistant: 'Liv', minDebt: 5000,
    legal: legalFor('Freedom Debt Relief (FDR)', 'C.P.D. Reg. No. T.S.12-03825.'),
  },
};

```

### Appendix B: `model.js` (estimate engine, verbatim)

```js
/* The numbers behind the estimate and offer. Pure functions, no DOM. All figures are illustrative.
   Calibrated so a $38,800 balance gives about $1,003/mo in minimums, 48 months at about $644/mo, and $30,912 total. */
export const money = (n) => '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
export const num = (s) => Number(String(s == null ? '' : s).replace(/[^0-9.]/g, '')) || 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const SETTLE_RATE = 30912 / 38800; // total program cost as a share of enrolled debt, fees included

/* What happens if you only pay minimums: payments shrink as the balance falls; capped at 40 years. */
export function minPath(debt) {
  const apr = 0.19 / 12;
  let bal = debt, months = 0, paid = 0;
  const first = Math.round(debt * (0.01 + apr));
  while (bal > 1 && months < 480) {
    const interest = bal * apr;
    const pay = Math.min(bal + interest, Math.max(35, interest + bal * 0.01));
    bal -= pay - interest; paid += pay; months++;
  }
  return { monthly: first, years: Math.min(40, Math.round(months / 12)), capped: months >= 480, total: Math.round(paid) };
}

/* An illustrative consolidation loan: fixed payments at an assumed rate and term (a real rate depends on credit). */
export function loanTotal(debt, apr, months) {
  const a = apr || 0.15, n = months || 60, r = a / 12;
  const pmt = (debt * r) / (1 - Math.pow(1 + r, -n));
  return { monthly: Math.round(pmt), total: Math.round(pmt * n), apr: a, months: n };
}
export const recTerm =(debt) => clamp(Math.round(debt / 808), 24, 48);
export function program(debt, term) {
  const t = term || recTerm(debt);
  const total = Math.round(debt * SETTLE_RATE);
  return { term: t, total, monthly: Math.round(total / t), savings: Math.max(0, debt - total) };
}
export function termOptions(debt) {
  const r = recTerm(debt);
  return [...new Set([Math.max(24, r - 12), Math.max(24, r - 6), r])].sort((a, b) => a - b);
}
/* A first look before anything is verified: a range, not a promise. */
export function ballpark(debt) {
  const r = recTerm(debt), p = program(debt, r);
  const lo = Math.max(24, r - 12), hi = 48;
  return { months: [lo, hi], monthly: [Math.round(p.total / hi), Math.round(p.total / lo)], total: p.total };
}
export function budget(b) {
  const income = num(b.income) + num(b.other);
  const living = num(b.housing) + num(b.transport) + num(b.food) + num(b.utilities) + num(b.misc) + num(b.otherdebt);
  return { income, living, left: income - living };
}

```
