# Digital Enrollment Experience (DEX): Build Specification

**Audience:** a coding assistant (GitHub Copilot or similar) and the engineers using it.
**Use:** paste this whole document as the prompt, or feed it section by section. Every `[INT-xx]` and `[DB-xx]` tag is a **placeholder** for an integration or database call that is not yet defined. Build each as an interface plus a mock, never as a guess at a real vendor API. The registry is in section 14.
**Status:** v0.1 draft, 2026-12-17. A working front-end prototype exists and is the visual and behavioral reference (section 2). Figures in it are illustrative.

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
20. Appendix: prototype-only controls

---

## 1. Why we are building this

Debt relief enrollment today is a long form with a chat window bolted on. Research on the current Freedom Debt Relief (FDR) flow (stakeholder interviews and six participant sessions) found the same problems again and again:

- **People give personal data before they see any value.** "See your estimate" does not show an estimate. It asks for more data. Abandonment concentrates there.
- **The same facts are asked repeatedly** (name and phone twice; debts confirmed three times), and totals change silently ($25,000 entered, $28,800 reviewed, $38,800 quoted).
- **Trust-critical facts arrive late:** credit impact and "no upfront fees" were dealbreakers or top-rated, yet appear deep in the flow.
- **Hardship questions backfire.** "The debt is the debt." People do not want to explain how they got here.
- **The budget is the biggest drop-off.** Six modal pages, contradictory fields, no running total. About 1 in 7 finished the conversational version.
- **The flow dead-ends.** After the SSN form it sends people to "Talk to a Debt Consultant" with no way forward.
- **Progress is invisible** until late in the flow.

**Goal:** one continuous path from "how much debt do you have?" to "your account is funded and your first deposit is scheduled," in a hybrid of structured cards and an always-available assistant, with every legal disclosure at the moment it applies. The same product ships under two brands (Achieve, Freedom Debt Relief) from one codebase. Only colors, logo, phone numbers and brand-specific legal copy differ.

**Success looks like:** higher completion from first screen to funded account; fewer abandonments at the estimate and budget steps; fewer calls caused by confusion about fees and credit impact; every required disclosure and consent recorded and provable.

**Out of scope for this spec:** marketing site, post-enrollment client portal, creditor negotiation and settlement operations, collections of the monthly deposits beyond scheduling the first one.

---

## 2. What exists today (the reference prototype)

A static, no-build front end that demonstrates the whole flow with sample data. Treat it as the **source of truth for look, copy structure and behavior**. Production must keep the same experience but replace every sample with a real service.

| Item | Path (repository `xeiviex/adam-michaelson-site`) |
|---|---|
| Achieve-branded page | `public/achieve1/index.html` (live at `/achieve1/`) |
| FDR-branded page | `public/fdr/index.html` (live at `/fdr/`) |
| Shared engine | `public/dex/dex.js` (flow, cards, assistant), `dex.css` (design system), `model.js` (estimate math), `brands.js` (brand config and legal text), `dom.js` (helpers) |
| Flow map, problems found, required junctures, disclosure inventory | `public/dex/FLOW.md` |
| Original Achieve prototype (do not modify) | `public/achieve/` |

Prototype URL switches: `?auto=0` turns auto-play off; `?stage=verify|debts|budget|program|enroll` starts mid-flow with sample answers.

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
7. **No hardship interrogation.** Ask for a goal, not a story.
8. **Disclosures at the point of need,** and the full set closes the flow. Every consent is stored with the exact text shown.
9. **The person is in control.** Skippable where optional, editable where factual, and the assistant answers questions without derailing the step.
10. **Two brands, one product.** Nothing brand-specific lives outside brand configuration.

---

## 4. Overview of components

| # | Component | Responsibility |
|---|---|---|
| C1 | **Shell** | Header (logo, phone), progress path nav, scrolling conversation stream, assistant dock, footer legal, responsive layout |
| C2 | **Flow engine** | Runs the ordered steps, persists answers, supports resume, jump-back and deep-link to a stage |
| C3 | **Step cards** | One component per step (debt slider, state, contact, address and DOB, identity questions, debts table, co-applicant, goal chips, budget, offer, expectations, SSN, agreement, bank, welcome) |
| C4 | **Estimate and offer engine** | First-look range, minimum-payment comparison, program options, budget fit |
| C5 | **Assistant ("Liv")** | Answers questions in context, never blocks the flow, escalates to a person |
| C6 | **Human hand-off** | "Talk to a person" modal, call or request a call back, with session context passed to the agent |
| C7 | **Consent and disclosure service** | Stores text shown, version, timestamp, IP, user agent for every consent |
| C8 | **Backend API** | Session, lead, eligibility, credit, identity, debts, budget, offer, enrollment, e-sign, bank, handoff |
| C9 | **Integration adapters** | Credit bureau, identity questions, SMS/dialer, e-sign, dedicated account, bank link, payments, LLM, CRM, analytics (all behind interfaces) |
| C10 | **Brand configuration** | Colors, logo, phone numbers, assistant name, minimum debt, legal text |
| C11 | **Prototype controls (dev only)** | Auto-play, jump to stage, start over. Disabled in production |

### The six stages and their steps

| Stage | Label | Steps |
|---|---|---|
| 1 | Get started | debt amount, state, contact details, first look |
| 2 | Verify you | about you (address, DOB, credit authorization), identity check |
| 3 | Your debts | review debts, add someone (optional), goal |
| 4 | Your budget | income and expenses, budget summary |
| 5 | Your program | your plan (internal id `offer`), what to expect |
| 6 | Enroll | confirm identity (SSN), agreement and e-sign, bank and first deposit, welcome |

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

> **Placeholder:** the Achieve legal text in the prototype is the FDR text with the name swapped. It is **not approved copy**. `[LEGAL-01]`: replace with Achieve-approved language before launch.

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
  brand text not null check (brand in ('achieve','fdr')),
  status text not null default 'in_progress',     -- in_progress | stopped | handed_off | enrolled | abandoned
  stage text not null default 'start',
  step text not null default 'debt',
  utm jsonb, referrer text,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table applicant (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references enrollment_session(id),
  role text not null default 'primary',            -- primary | coapplicant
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
  kind text not null,       -- sms | calls | credit_auth | coapp_auth | estimate_ack | risk_ack | esign | agreement | dedicated_account | ach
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
  goal text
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
export type CreateSession = { req: { brand: 'achieve'|'fdr'; utm?: Record<string,string> }; res: SessionSummary };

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

// POST /v1/sessions/:id/coapplicant   (step 8) optional  [INT-02]
export type AddCoApplicant = { req: { firstName: string; lastName: string; dob: string; authorizationAccepted: true }; res: { debts: Debt[]; session: SessionSummary } };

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

// POST /v1/sessions/:id/bank   (step 15)  [INT-06][INT-07][INT-08]
export type LinkBank = { req: { linkToken: string; firstDepositDate: string }; res: { dedicatedAccountMasked: string; firstDepositDate: string; session: SessionSummary } };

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

Each step is an async function that **asks**, **waits for a valid submit**, **persists**, and returns. The engine renders the question (typed in), the card, then folds the card into an answer bubble. Auto-play (dev only) fills a card with sample data then submits.

```js
// reference: public/dex/dex.js
async function ask(spec) {
  // spec: { q, sub, lead, build(api) -> { nodes, get(), sample(), btn, secondary }, summary(values) }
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
- API: `POST /contact` creates the lead `[DB-01][INT-01]` and returns `firstLook`. Fire lead event `[INT-12]`.
- Validation: name 1 to 60 chars; phone 10 digits US; email RFC-valid; show inline errors; never block on consents.

**Step 4. First look (`first`)**
- Card: "Here's a first look": estimated monthly deposit **range**, program length **range**, total estimate. Under it the short estimate disclosure (section 15). A sentence says it is refined after the credit check.
- **"This is a plan, not a loan" (required):** one or two positive lines directly under the figures: "Instead of borrowing more, we negotiate with your creditors to settle for less than you owe, and you make one monthly deposit sized to your budget." Rationale: leads who expect a loan are the top retention problem; saying it at the moment of good news, before any credit pull, lets loan-seekers self-select out early. Wording needs compliance review `[LEGAL-07]`.
- **"I was hoping for a loan" link** under the button: opens "Talk to a person" with a loan-specific note (a specialist explains whether a loan or a debt relief plan fits better and can route to lending `[INT-11]`). Never a dead end.
- Source: `firstLook` from `[INT-09]` (placeholder logic in section 11).
- Button: "Check my credit" is NOT here; this card only continues to Stage 2.

### 10.2 Stage 2: Verify you

**Step 5. About you (`about`)**
- Fields: street address, city, state (prefilled), ZIP, date of birth (MM/DD/YYYY, must be 18+).
- Above the button, the full **credit authorization** text with the button label "Check my credit". Stored as `consent.kind = 'credit_auth'` `[DB-03]`.
- Working animation (checklist): "Confirming your identity", "Finding your accounts", "Checking eligible debts". Real call: `POST /credit-check` → soft pull `[INT-02]`. Soft inquiry only, no score impact.
- Results: `ok` → continue; `no_hit` or `thin_file` → stop card offering a person and the option to enter debts manually `[LEGAL-03]` (confirm policy); `error` → retry once, then a person.

**Step 6. Identity check (`id`)**
- Question: "Let's confirm it's you." Three knowledge-based questions from the credit file, each with 4 to 5 options plus "None of these." `[INT-03]`.
- Skip: "I'll verify later with a specialist" → `identity_status = needs_specialist`; flow continues, enrollment is gated at step 13 (the SSN/underwriting step requires verified or specialist-cleared).
- Failure (2 attempts) → stop card with a person.

### 10.3 Stage 3: Your debts

**Step 7. Review debts (`review`)**
- Question: "Here's what we found." Editable table: creditor, balance (editable), remove, "Add a debt." Only **unsecured** debts are included by default `[INT-02]`; mortgages, auto loans and federal student loans are excluded and listed as excluded.
- Reconciliation note (required, always shown): "You told us about {stated}. Your credit report shows {found}." The confirmed total is `eligibleCents` and is the only total used afterwards. Persist edits `[DB-04]`.
- The assistant never re-asks whether the number is right.

**Step 8. Add someone (`coapp`) optional**
- Question: "Is there a spouse or family member whose debts you'd like to include?" Choices: "Add someone" / "No thanks".
- If added: first name, last name, DOB, and the **co-applicant authorization** text (`coappAuth`), consent stored `[DB-03]`. Second soft pull `[INT-02]`; debts merge into the table with a "joint/other applicant" tag.

**Step 8b. Plan explainer (inside the `goal` sub-step, before the goal question)**
- This is the first moment the debts are confirmed and the person is "pre-qualified" (state allowed, eligible unsecured debt at or above the minimum). **Never say "qualified" or "approved"**: final approval happens at underwriting (step 14). Say the debts "look like a fit" and that final approval comes after one more identity check `[LEGAL-07]`.
- Liv explains in two short messages, then a "How a debt relief plan compares" card with three rows (paying minimums only, using the minimum-payment figures from the engine; a consolidation loan; the brand's plan) and a neutral caution line: not right for everyone, credit score will likely drop, results not guaranteed. Button "Got it, continue".
- Required framing: one monthly deposit into an account the person owns; negotiated settlements for significantly less than the full balance; the person approves every settlement; no upfront fees. All comparative statements must be reviewed by compliance `[LEGAL-07]` (no guarantees, no claims about bankruptcy or other products beyond neutral facts).

**Step 9. Goal (`goal`)**
- Question: "What would you most like to do once you're debt-free?" Chips: Buy a home, Save for retirement, Pay for school, Start a business, Just breathe easier, Something else (free text). Stored `[DB-05]`. **No hardship questions.**
- From here the assistant speaks in chat bubbles (Liv mode). It uses the goal in later copy.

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
- Plain-language cards, in this order: how it works (one monthly deposit into your own account; we negotiate; you approve every settlement; debts resolved one by one), **credit impact** (settling for less than owed will likely lower your score for a while), **risks** (creditors may continue collection or sue; not all clients complete the program, often because they can't keep up deposits; tax implications may apply), **no upfront fees** (fee only after a settlement you approved).
- The acknowledgement text opens with "I understand this is a debt relief plan, not a loan."
- Required acknowledgement checkbox: "I have read and understand this." Stored `consent.kind = 'risk_ack'` `[DB-03]`. Cannot continue without it.

### 10.6 Stage 6: Enroll

**Step 14. Confirm identity and underwrite (`ssn`)**
- Question: "To finish, confirm your identity." SSN field (masked, show/hide toggle, `inputmode=numeric`), a lock icon, plain statement how it's used and protected.
- Working animation: "Verifying your Social Security number", "Reviewing your information for approval", "Setting up your dedicated account." Real call `POST /underwriting` `[INT-04]` (SSN match or full pull plus internal rules `[INT-09]`).
- `approved` → continue; `review` → specialist stop card with the person's progress saved; `declined` → stop card with reasons permitted by `[LEGAL-04]` and alternatives.

**Step 15. Agreement and e-sign (`sign`)**
- Document list (program agreement, dedicated account agreement, disclosures) each with a "Read" action opening the PDF `[INT-05]`.
- Three required checkboxes: I have reviewed the agreement; I consent to sign electronically (E-Sign Act consent); I authorize the dedicated account. Typed full-name signature field must match applicant name (case-insensitive). All stored `[DB-03]`, envelope recorded `[DB-07]`.
- API: `POST /agreement` then `/agreement/sign`.

**Step 16. Bank and first deposit (`bank`)**
- Link a bank account through the provider's secure widget `[INT-07]` (never collect routing/account numbers in our own fields). Choose first deposit date from the next 5 eligible business days; show the amount.
- ACH authorization checkbox stored `[DB-03]`; schedule via processor `[INT-08]`; open the dedicated account `[INT-06]`.
- Result card shows masked account and date.

**Step 17. Welcome (`welcome`)**
- Confetti in the brand's two colors; "You're enrolled, {firstName}." Summary: monthly deposit, first deposit date, what happens next (specialist call within X, portal access) `[OPS-01]`, and the full footer legal (section 15). Send confirmation email/SMS `[INT-01][INT-14]`.

> The 17 steps above match the 17 sub-steps in the prototype's path nav. Numeric limits in this spec that are not from the prototype (identity retries, vendor timeouts, deposit-date window, assistant timeout) are proposals to confirm.

---

## 11. Estimate and offer engine

**Placeholder.** The prototype uses a calibrated toy model. Production must call the pricing service `[INT-09]`. Keep the model package as the **fallback and the test oracle**, and keep its function signatures as the service contract.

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

**Prototype behavior (reference):** a keyword-matched knowledge base (`KB`) returns canned answers using brand and offer values.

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
| INT-02 | Credit bureau soft pull (+ tradelines) | about-you step; co-applicant | TransUnion, Experian, Equifax | Soft inquiry only; filter unsecured |
| INT-03 | Identity verification (knowledge-based questions) | identity step | LexisNexis, bureau KBA | Specialist fallback |
| INT-04 | SSN verification / underwriting | step 14 | bureau full pull + internal rules | Decision: approved / review / declined |
| INT-05 | E-signature and document generation | step 15 | DocuSign, Adobe Sign | Store envelope id, signed PDFs |
| INT-06 | Dedicated settlement account | step 16 | account/escrow provider | Open account, return masked ref |
| INT-07 | Bank account linking and verification | step 16 | Plaid, MX | Use hosted widget only |
| INT-08 | ACH / payment processor | step 16 | processor | Schedule first deposit |
| INT-09 | Pricing and offer engine | first look, offer, underwriting | internal service | Returns `pricingVersion` and disclosures |
| INT-10 | LLM for the assistant | assistant | LLM API | Section 12 |
| INT-11 | Contact center / CRM hand-off | talk to a person | telephony + CRM | Pass session context |
| INT-12 | Analytics and event tracking | every step | analytics platform | No PII |
| INT-13 | Income verification (optional, later) | budget | payroll/bank income provider | Not in v1 |
| INT-14 | Transactional email and SMS | welcome, resume links | ESP, SMS | Respect consent flags |
| DB-01 | Lead and session store | every step | PostgreSQL | |
| DB-02 | State rules and eligibility config | state step | config table | Ops-managed |
| DB-03 | Consent ledger (append only) | every consent | | Text shown + version |
| DB-04 | Debts | review step | | Source and edits |
| DB-05 | Budget and goal | budget step | | |
| DB-06 | Offer snapshots | offer step | | Immutable |
| DB-07 | Enrollment and agreement | sign, bank | | |
| DB-08 | Hand-off and assistant transcript | assistant, hand-off | | |
| DB-09 | Sensitive data vault (SSN, DOB, bank) | credit, SSN, bank | tokenization service | Define retention |
| LEGAL-01 | Achieve-approved legal copy | all disclosures | | Prototype copy is placeholder |
| LEGAL-02 | State availability and wording | state step | | |
| LEGAL-03 | Thin-file / no-hit policy | credit result | | |
| LEGAL-04 | Decline reasons that may be shown | underwriting | | |
| LEGAL-05 | Assistant FAQ and prompt review | assistant | | |
| LEGAL-07 | Pre-qualification wording and plan-comparison claims | plan explainer | | Compliance review |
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
  creditAuth: string; coappAuth: string;    // credit authorizations
}
```

| Disclosure / consent | Where | Required behavior |
|---|---|---|
| Unsecured-only; not a loan; not credit repair; "debt-free" refers to enrolled debt; estimates not guaranteed; credit impact; collections and lawsuits possible; tax; fees vary by state; registration number (FDR) | Footer; closing screen in full; "what to expect" repeats the risks | Always reachable; full text on welcome |
| Savings claims footnote (averages for clients who completed or terminated in 2023) | Closing screen | Update the year and data source on each release `[LEGAL-01]` |
| SMS consent | Contact step | Optional, unchecked, full text, not a condition of purchase |
| Calls consent (autodialer / prerecorded voice) | Contact step | Optional, unchecked, full text |
| Credit report authorization (soft inquiry) | About-you step, above the button | Button label "Check my credit"; stored before the pull |
| Co-applicant authorization | Add-someone step | Only if added; stored for that person |
| Estimate disclosure (not actual amounts; assumptions; 29.99% for delinquent cards; military benefits SCRA/MLA) | First look (short), offer (full) | Text returned by pricing service with the offer |
| Table footnotes 1, 2, 3 | Offer comparison | Always |
| Risk acknowledgement | What to expect | Required checkbox |
| E-Sign consent, agreement review, dedicated account authorization | Agreement | Three required checkboxes + typed signature |
| ACH authorization | Bank step | Required checkbox |
| "AI can make mistakes. Check important info." | Under the question bar | On every screen |
| Cookie / session replay notice, Privacy Policy, Terms links | Site-level | Add per brand `[LEGAL-01]` |

Prototype text for FDR was transcribed from the current flow's screenshots; Achieve text is a name swap and is placeholder only. **Do not ship either without legal sign-off.**

---

## 16. Analytics and events

Events (no PII; session id and brand on all): `session_started`, `step_viewed{step}`, `step_completed{step,ms}`, `step_error{step,code}`, `stop_shown{kind}`, `first_look_shown{monthlyRange}`, `credit_check_result{status}`, `identity_result{status}`, `debts_edited{delta}`, `coapplicant_added`, `budget_completed{left}`, `offer_viewed`, `term_changed{from,to}`, `risk_ack`, `underwriting_result{decision}`, `agreement_signed`, `bank_linked`, `enrolled`, `assistant_asked{chip|typed}`, `handoff_requested{reason,channel}`, `abandon{step}` (on page hide).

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
5. Change program length three times → comparison table **column widths do not change** and nothing jumps vertically.
6. Budget does not fit the offer → message and longer-term option shown.
7. Reload mid-flow → resumes at the same step with previous answers shown as bubbles.
8. Phone viewport: path nav bottom sheet, chip row scrolls, no horizontal overflow.
9. Reduced motion: no typing, no confetti, scroll instant.
10. Assistant: each chip returns an answer; "Back to your step" returns to the card; model timeout falls back to the KB.

**Acceptance (definition of done):** all 17 steps implemented against mocks; both brands pass the E2E suite; every `[INT]` and `[DB]` has an interface, mock, contract test and a `TODO` for the real implementation; a11y audit passes; legal has signed off copy (`LEGAL-01..05`); no secrets in the repo.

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

---

## 20. Appendix: prototype-only controls (do not ship)

- **Prototype menu** (bottom left): play/pause auto-play, jump to a stage, start over. Auto-play fills each card with sample data and presses the button; any tap, key press or question takes control; it stops when the tab is hidden.
- **URL parameters:** `?auto=0`, `?stage=<id>`.
- **Sample data:** Jordan Rivera, Lehi UT, four sample credit cards totalling $38,800. Test-only.
- In production these are removed or gated behind a non-production flag, and sample data is never bundled.
