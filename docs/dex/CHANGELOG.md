# DEX prototype change log

Running list of changes made during Adam's QA. SPEC.md is NOT edited per change any more; it gets one full refresh when the whole prototype is approved. Each line: PR, what changed, and any compliance flag. "In spec" means SPEC.md v0.1 already reflects it (items up to #367 were edited in as they happened).

## To fold into SPEC.md at the refresh
(none yet; add new entries below, newest last)

## Already reflected in SPEC.md (for the record)
- #358 Scroll-follow tracks layout every frame (no late vertical jump). Spec section 7 motion rules.
- #359 Play/pause on the Prototype button; auto-play stops when the tab is hidden. Spec section 20.
- #360 Comparison table columns fixed at 38/33/29%. In spec (step 12).
- #361 Monthly deposit shown on a white chip instead of a colored underline. Design only.
- #363 Contact step retitled "Your basic info". In spec (step 3).
- #364 User-facing "offer" is now "plan" (internal name stays `offer`). In spec (step 12).
- #365 Budget step opens with a "why we ask" message. In spec (step 10). Flag: "most common reason people don't finish" needs compliance check (LEGAL-07).
- #366 Plan explainer after debts are confirmed ("look like a fit", comparison card). In spec (step 8b). Flag: LEGAL-07.
- #367 "Plan, not a loan" at first look, "I was hoping for a loan" route, "Is this a loan?" chip, acknowledgement line. In spec. Flag: LEGAL-07.

## New since SPEC v0.1 (not yet in spec)
- Click feedback on every tappable element (press scale + brand ring + expanding ripple at the click point); auto-play shows the same press on the button for ~0.3s before it clicks so viewers see what was clicked. Reduced motion: no ripple, no scale. Spec: add to section 7 (motion rules).
- Phone audit (390 and 360 wide, both brands, all stages): no horizontal overflow, path nav tucks into a "Your path" strip that opens a bottom sheet, no console errors. Touch targets enlarged: suggestion chips, remove-debt buttons, header phone link. Spec: add the 44px minimum touch-target rule to section 17.
- Liv intro bubble: last sentence changed from "I won't ask you the same things twice." to "Let's see what we can do to help." Spec: none (copy only).
- Plan explainer caution box softened ("Every situation is different, so we will look at yours together. Settling debts will likely lower your credit score for a while, and we cannot promise specific results. You will see your real numbers before you decide anything."); button now "Let's explore". Substance kept (credit impact, no guarantee). Flag: LEGAL-07 should confirm the softer framing still satisfies the disclosure; this step is not the only place credit impact is stated (contact, first look, what to expect).
- Plan explainer now opens with a "What you would pay back in total" bar chart (minimums-only vs illustrative consolidation loan vs the plan, scaled to the largest, animated), using the person's confirmed debt total and the engine's estimates, plus a savings callout and a legal line. Loan is ILLUSTRATIVE (assumed 5 years at about 15% APR; model.loanTotal). New engine function loanTotal(debt, apr, months). Flag LEGAL-07: comparative savings claims and the assumed loan rate/term need compliance approval, and the pricing service must supply real figures later (INT-09). Spec: add bar chart to step 8b and loanTotal to section 11.
- Adam chose the bar chart; the "Pictures" alternate (and its toggle and ?compare=alt) was removed. Bar chart stays as in the entry above.
- "What to expect" (step 13, required juncture: risks before commitment) softened: titles now "Your credit along the way" and "Staying on track"; added "can start to rebuild as accounts are resolved", "a specialist will guide you", and "we size your deposit to your budget". Kept: score likely lowered, creditors may contact/report late payments/take legal action, settled accounts resolved in full incl. fees and interest, not everyone completes (most often deposits become hard to keep up), results not guaranteed. Changed "sue" to "take legal action". Flag LEGAL-07: confirm the softer wording and the "can start to rebuild" claim meet the required disclosure; the required-acknowledgement checkbox is unchanged. Spec step 13: update wording at refresh.
- OPEN (not built): add credit-recovery timing and "lawyers help if you're sued" to What to expect. Research 2026-12-18: (1) Legal help: the FDR positioning deck in the context .md claims "only program with legal and tax support included" (theory, not validated); public sources (Bills.com, which is FDR-affiliated, and Money.com) describe a Legal Partner Network attorney who negotiates enrolled debts but does not represent the client in court or file paperwork; creditors can still sue. So "lawyers will step in" is NOT confirmed for court. Needs LEGAL-08: FDR and Achieve to confirm the exact scope of legal support in their agreements. (2) Credit recovery: secondary sources say roughly 12 to 24 months after accounts are resolved (faster if other accounts stay current, years if already delinquent); a TransUnion analysis reported by Bloomberg Law found a median 96-point drop in six months for people current when they enrolled. No primary or company data yet. Recommend the company's own client data (DATA-01) rather than third-party blog figures.
