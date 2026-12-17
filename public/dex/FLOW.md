# Digital enrollment prototype: flow map, fixes and required junctures

Prototype URLs: `/achieve1/` (Achieve) and `/fdr/` (Freedom Debt Relief). Same engine (`public/dex/`), same design system as the first Achieve prototype (`/achieve/`, untouched). Only the colors, logo, phone numbers and brand-specific legal text differ (`public/dex/brands.js`). Achieve: primary #3300ff, accent green. FDR: primary #25408F (blue), accent #D2242A (red).

## 1. The current FDR flow, as mapped from the 31 screenshots

| # | Screen (current) | What it does |
|---|---|---|
| 1 | Choose your debt amount | Slider $5,000 to $100K+, "Get a Free Estimate Now". Trust marks, cookie banner. |
| 2 | What state do you live in? | State select. Footer carries the full FDR disclosure. |
| 3 | See your estimate | First, last, phone, email. SMS and call consent text below the button. |
| 4 | Last step to view your estimate | First, last, phone again, plus address, city, state, ZIP, DOB. Credit authorization text below the button. |
| 5 | Verify your identity | Three credit-file questions as dropdowns (test data in the screenshot). |
| 6 | Review Account Information | Creditors found with editable balances, add creditor. Total $28,800. |
| 7 | Add a spouse or family member? | Name and DOB, "No thanks". Credit authorization line. |
| 8 | Liv: "about $38,800 in unsecured debt... sound about right?" | Chat begins. Step counter appears only here ("0 of 5 steps complete"). |
| 9 to 12 | Liv: which card, when did it get tough, what tipped it, specific goal | Four open questions (hardship and goals). |
| 13 to 15 | Debts card, cost-of-doing-nothing comparison | Eligible debt $38,800 (4 debts), min payments $1,003/mo, 25 yrs, $85,158 vs program $644/mo, 4 yrs, $30,912. |
| 16 | "Let's begin" | Hand-off to the budget. |
| 17 to 22 | Budget modal, 6 pages | Job status, take-home pay (month and year fields), pay frequency, last and next pay date, other income, housing, other living expenses, other debt payments. |
| 23, 24 | Budget summary | $5,000 income, $3,000 expenses, $2,000 left. |
| 25 to 27 | Personalized program | $644/mo, 48 months, $30,912, saving $7,888, "How we calculate", comparison table. |
| 28 | "Looks great" and how it works | One deposit, Freedom negotiates, you approve first, debts resolved. |
| 29 | "Ok? Next step?" | "A secure form" for the SSN (steps counter says 4 of 5). |
| 30 | Thank-you page | "Talk to a Debt Consultant", call 833-561-3143 and hours. The online flow ends here. |

## 2. Problems found and how the prototype resolves them

| Problem in the current flow | Resolution in the prototype |
|---|---|
| Name and phone are asked twice (screens 3 and 4). | Asked once, in one contact step. Address and DOB are a separate "verify you" step. |
| "See your estimate" does not show an estimate. The next screens ask for more personal data first (research: abandonment at this step). | A "first look" range appears right after contact details and before any credit check. It is refined later. |
| Credit impact and "no upfront fees" are stated late (research: a dealbreaker for 2 of 6 participants; "no upfront fees" rated 5 of 5 but came late). | Both are stated in the contact step and in the first look. |
| Total debt changes silently: $25,000 slider, $28,800 on review, $38,800 in chat. | The review step says: "You told us about $25,000. Your credit report shows..." and the one confirmed total is carried through every later screen. |
| Debts are confirmed three times (review, Liv's "sound right?", the debts card). | Confirmed once, in the review step. Liv refers to the number and does not ask again. |
| Step counter appears only after the intake (0 of 5), as if the person had done nothing. | One path from the first screen: six stages, progress percent, sub-steps, on desktop and as a sheet on phones. |
| Four open hardship and goal questions (research: "the debt is the debt", hardship backfires). | One goal question with tappable answers. No hardship questions. |
| Chat suggestions read as multiple choice (research). | Questions that need a choice are shown as choices. |
| Budget is six modal pages with two income fields (month and year) that disagree ("$36/year"), a pay-date format error that contradicts the input, and no running total (research: 1 in 7 finished the conversational budget). | One card, a running "left each month" total, and a single money format. Pay dates are not needed for the offer and are dropped. |
| The comparison appears late; the offer cannot be adjusted (research: offer first, customizable offer). | The offer shows right after the budget, with a program length choice. It also says whether the payment fits the budget. |
| The flow ends in a dead end: "Next step?" leads to a secure form, then to a "Talk to a Debt Consultant" page with no way back. | The online flow continues: confirm identity, approval, agreement and e-sign, bank and first deposit date, welcome. A person is available at every step ("Talk to a person"), and it returns to the same place. |
| Footer legal is shown on some screens and not others; the chat screens show a long estimate disclosure only at the bottom. | Each disclosure sits where it applies (section 4 below). The full set closes the flow. |

## 3. Required junctures (steps the flow cannot drop)

1. State check. The service is not available in every state (New Jersey is named). The prototype stops New Jersey residents with a clear message and a person to talk to.
2. Contact consent (texts and calls, including autodialer and prerecorded voice). Consent is optional and not a condition of purchase.
3. Written authorization to pull a credit report (soft inquiry, no score impact), and the same authorization for any added family member.
4. Identity verification from the credit file, with a path to verify by a specialist.
5. Debt confirmation: the eligible debts (unsecured only) and the total.
6. Budget and cash flow assessment (the affordability signal).
7. Offer with the estimate disclosures: estimates are not guarantees, assumptions, 29.99% for delinquent cards, military benefits (SCRA/MLA).
8. Plain statements of the credit impact, possible collection or lawsuits, and that not all clients complete the program, before the person commits.
9. Acknowledgement that program materials are read and understood.
10. SSN confirmation and underwriting before the account is opened.
11. Agreement review and e-signature (E-Sign consent), dedicated account authorization.
12. Bank and first deposit date.

## 4. Disclosure inventory (where each lives in the prototype)

| Disclosure | Source screen | Where it appears |
|---|---|---|
| Main footer disclosure ("enrolls only unsecured debts...", not a loan, not credit repair, estimates not guaranteed, credit impact, collections, tax, fees vary by state, C.P.D. Reg. No.) | 2, 4, 7, 15, 30 | Closing screen (full text). The Risks section of the agreement quotes the relevant sentences. |
| Savings claims footnote (averages, clients who completed or terminated in 2023) | 2 | Closing screen. |
| Text-message consent | 3 | Contact step, as a checkbox with the full text. |
| Call and autodialer/prerecorded voice consent | 3 | Contact step, as a checkbox with the full text. |
| Credit report authorization | 7, 4 | "About you" step, above the button. |
| Co-applicant authorization | 7 | Added only if the person chooses to add someone. |
| Estimate disclosure (assumptions, 29.99%, military benefits) | 15 | First look (short form) and the offer (full). |
| Table footnotes 1, 2, 3 | 14, 25 | Offer comparison table. |
| "AI can make mistakes. Check important info." | 8 to 29 | Under the question bar on every screen. |
| Cookie and session replay notice | 1 | Not in the prototype. A site-level banner, not part of the flow. |
| Privacy Policy and Terms of Use links | many | Not linked in the prototype. |

The FDR text is transcribed from the screenshots. The Achieve text (`legalFor('Achieve', '')`) is the same text with the brand name swapped and the FDR registration number removed. It is placeholder copy and needs Achieve's own approved language.

## 5. Things that are invented for the prototype, to confirm
- The assistant is named Liv in both brands (Liv is FDR's assistant today).
- The first-look range, the program-length options and the minimum-payment comparison are modeled so that a $38,800 balance gives the screenshot figures ($1,003/mo, 48 months, $644/mo, $30,912). They are illustrative.
- Identity questions, bank list, deposit dates and the "no upfront fees" statement are sample content. The Achieve consultant number is the one the first prototype used (833-598-0058). Hours are shown for FDR only.
- Auto-play is on by default, as in the first prototype: it fills each card, and any tap, key press or question takes control. Use `?auto=0` to turn it off, and `?stage=budget` (or debts, verify, program, enroll) to start mid-flow with sample answers.
