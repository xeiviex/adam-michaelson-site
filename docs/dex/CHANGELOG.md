# DEX prototype change log

## 2026-12-24: Final handoff design (R-043 v2, ChatGPT)
- Person / Persona appears only in the persistent header (.hbar on web and ChatGPT version, phone header on the mock). Dana's name and initial stay on messages; the role tag is gone from bubbles and accessible names. One live announcement on join and return. Fragment merged into dex.css, assistant.css and the phone mock; person.svg added under dex/voice/assets.
- /achieve/mobile hand-off: PR #526 merged without its code by mistake; landed here.

## 2026-12-23: Human hand-off in /fdr/chatgpt
- No Liv here: the host assistant says it is passing the conversation to a person at Freedom Debt Relief, Dana joins in a clearly different message block (PERSON tag), then hands back and the host assistant recaps and the scene continues. Phone variant uses a call screen. Auto-play shows chat once after the credit item; Prototype menu has "Jump to a moment" for chat and phone. Look is a draft; ChatGPT designs the final.

## 2026-12-23: Human in the loop (simulated hand-off to a person)
- Shared core: `public/dex/core/human.js` holds the states, rules, wording and scripts (persona-neutral). Surfaces render it their own way.
- /fdr and /achieve1: asking for a person (typed, voice, or the "Talk to a person" link) hands off at once. Liv passes the context, a person (Dana, debt specialist) joins with a clearly different look (dark bubbles, name plus PERSON tag, a bar above the input, a different placeholder), then hands back; Liv recaps and the journey resumes at the exact step.
- Phone variant: a call sheet (ringing, timer, live captions), then back to Liv. Voice "talk to a person" now starts it and ends the voice session.
- Auto-play: one believable moment in the honest part, right after the credit item (chat). Prototype menu has "Jump to a moment": talk to a person by chat, or by phone.
- Compliance/LEGAL: the person never gives legal advice or promises outcomes; Liv stays labeled an AI assistant at all times.
- Open: /achieve/mobile phone mock and /fdr/chatgpt (host assistant takes back control, no Liv).

Running list of changes made during Adam's QA. SPEC.md is NOT edited per change any more; it gets one full refresh when the whole prototype is approved. Each line: PR, what changed, and any compliance flag. "In spec" means SPEC.md v0.1 already reflects it (items up to #367 were edited in as they happened).

## To fold into SPEC.md at the refresh
SPEC.md v1.0 (2026-12-18) folds in everything below. New entries after that date go under "After SPEC v1.0".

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
- What to expect, "Your credit along the way": added (a) "For many people it starts to recover within a year or so after accounts are resolved, depending on their credit history" (Adam asked for "should recover within a year or so"; worded as a hedged expectation because secondary sources say about 12 to 24 months and longer for already-delinquent accounts) and (b) "Our legal partners can help negotiate with creditors on your enrolled accounts" (negotiation only, NOT court representation). Both unverified: LEGAL-07/LEGAL-08 must confirm the recovery claim against company data and the exact scope of legal support per brand (applies to Achieve too; Achieve's version is unconfirmed). Adam to allow freedomdebtrelief.com so the legal wording can be checked against FDR's own page.
- Verify stage goal now reads "Confirm your identity" (was "Confirm who you are"); also the stage 6 Liv line.
- Gated buttons (What to expect, agreement, bank, goal, state, SSN, identity) look disabled until their requirement is met.
- Agreement "Risks" section rewritten in plain language (monthly deposit dependence, no guarantee creditors settle, states/law firm, credit, collections or lawsuits, fees and interest). Original verbatim text, kept for the legal-approved version:
  "Not all Freedom Debt Relief (FDR) clients are able to complete their program for various reasons, including their ability to save sufficient funds. Freedom Debt Relief (FDR) does not guarantee that your debts will be resolved for a specific amount or percentage or within a specific period of time. Freedom Debt Relief (FDR)'s services are not available in all states and some programs may be offered through a law firm for legal services. The use of Freedom Debt Relief (FDR) services will likely adversely affect your creditworthiness, may result in you being subject to collections or being sued by creditors or collectors and may increase the outstanding balances of your enrolled accounts due to the accrual of fees and interest."
- Bank step: Liv line now "Nice! Almost there. Now connect the bank account..."; bank chips replaced by a Plaid-style link (pick bank, sign in, choose account, connected; mocked). Spec note: real Plaid Link plus Auth/Balance products, INT placeholder. First deposit dates now skip weekends and US bank holidays (Dec 25 etc.).
- Welcome message: removed "Keep paying essentials". Spec note: enrolled debts are NOT paid by the client; deposits go to the dedicated account.
- "What happens next" is now an animated vertical timeline (adds "About N months" milestone).
- Welcome card ends with a large "Go to your dashboard" CTA. Spec note: this hands off to the dashboard (separate product, INT placeholder); prototype shows a handoff note.
- SPEC NOTE (add in final spec pass): Brand routing by lead source. Every lead that originates from an Achieve property or ad campaign must land in the Achieve-branded enrollment experience, and every lead from a Freedom Debt Relief property or ad campaign must land in the FDR-branded experience. The brand is chosen at entry from the lead source (owning property or domain, ad campaign, UTM parameters, referrer or partner ID) and then stays fixed for the whole session, including emails, texts and the dashboard handoff. Placeholder INT: lead-source-to-brand mapping table, with a default brand for unattributed traffic (to be decided).
- Fixed stray "null" text in the Plaid-style modal (Connecting and Connected screens).
- Removed blue focus outline from disabled-looking buttons.

## After SPEC v1.0
- 2026-12-25 Grok QA fixes: account auto-play uses "Add to resolution account" on phones and presses "See what's next" at the Summit; auto-play intro dialog grows with its text and scrolls on short screens; Spanish strings for the intro dialog and Prototype menu; demo order (Continue on Get the app, settlement question through Ask Liv, all four honest-part cards before the specialist joins; same on the phone mock).
- 2026-12-25 Analytics wired in: setStep on flow, hub and phone-mock steps; Liv mode, voice start/stop, hangup, human handoff, layers, Face ID, vault, celebrations; data-track ids assigned automatically by dex/track-tags.js (never from visible text).
- 2026-12-23 Original /achieve takes comparison and honest-part content from the shared core; full run passed. Two older step-order tests updated for the new compare and real steps (they had been failing since those steps were added).
- 2026-12-23 Phone mock takes stage names, program savings, comparison/recommendation and honest-part items from the shared core. Full runs on both brands passed.
- 2026-12-23 Web flow (/fdr, /achieve1) now takes its step order, program-message figures, comparison/recommendation and honest-part items from the shared core; Liv's knowledge comes from core/knowledge.js (old liv-kb.js kept unused, revert by switching the import in functions/_lib/liv-prompt.js). Full runs on both brands at four amounts passed.
- 2026-12-23 Shared core built off to the side (public/dex/core: steps, meaning, knowledge, index; scripts/check-core.mjs, build-core-knowledge.mjs, check-core-parity.mjs). Nothing live imports it yet. Spec 14G.
- 2026-12-23 Phone mock: numbers now come from dex/model.js (inline copy removed, formulas were identical); the options message is split into a short recommendation and a side-by-side message; auto-play waits at most 14s on long messages (it waited over a minute on the long options text).
- 2026-12-23 Reliability: model.js is now imported with the cache-bust string everywhere (it was the one unversioned module, so a stale copy could lose the new savedLine at the program step); savedLine call guarded; a step that throws now shows "something went wrong on my side" with a Continue button (auto-play continues by itself) instead of dying silently, and stops with a reload message after 3 failures in a row. Rule: every module imported by the flow carries the version string.
- 2026-12-23 Spacing: a title that directly follows an image ("Your commitment" under the goal image) now has 20px above it.
- 2026-12-23 Loan-down-the-road block now states it is only open to people who start debt relief first, and that on-time deposits are the track record. Liv prompt, KB, spec updated.
- 2026-12-23 "A loan down the road" block in the options comparison (LOAN_PATH in compare.js; dex, mobile, original /achieve, Liv prompt, KB). All terms are placeholders; wording is always "may qualify". LEGAL: loan offer language needs review before any real use. Spec 14F.2.
- 2026-12-23 Fixed plan comparison table misalignment: the new options comparison reused the .cmp class and turned the plan table into a grid; renamed to .opt-cmp.
- 2026-12-23 Program message closes with computed time and money saved versus minimums (savedLine in model.js), in dex, mobile, Liv prompt and KB. Spec 14F.4.
- 2026-12-23 Program intro message reworded: program figures first and bold, minimum payments second, unbolded, labeled "without the program" (Dennis Harrison feedback). Same rule in mobile, Liv's live instructions and the KB. Spec 14F.4.
- 2026-12-23 Original /achieve gets the options comparison step (recommendation, credit counseling, partner paths, bills question); mobile mock gets the bills scene.
- 2026-12-23 New light question before the comparison ("How are your bills going right now?", stored as bills); recommendation reasons now tie to the four qualifiers (income, cannot pay all bills, excessive debt, hardship). Thresholds are assumptions. Spec 14F.2.
- 2026-12-23 Options comparison opens with a personalised recommendation (recommend() in compare.js) only when the numbers support it; tradeoffs follow. Spec 14F.2.
- 2026-12-23 Credit counseling added as a fifth option in the comparison (assumed 8% APR, 5 years, $40 fee, illustrative) with a partner button; comparison cells now 2 per row with our plan full width. Spec 14F.2.
- 2026-12-23 Partner path buttons (loan, bankruptcy) under the options comparison with a neutral placeholder partner; mobile gets the comparison scene. Spec 14F.2.
- 2026-12-23 Deposits follow payday (payday.js; enrollment, hub Profile, mobile, original /achieve). Assumptions: next business day, 3-business-day lead, 45-day max, monthly cadence on /fdr and /achieve1, per-period on original /achieve. Spec 14F.1.
- 2026-12-23 "The honest part" before signing on every prototype (reality.js). LEGAL: the lawsuit item uses generic "legal assistance" wording because Achieve's legal-support scope is unconfirmed; "a year or two" credit recovery is Adam's wording. Passive credit bullet in What to expect trimmed to a pointer. Spec 14F.3.
- 2026-12-23 Options comparison rebuilt (compare.js): adds bankruptcy, five criteria, honest winners per row, reserved CTA slot per option (CTA itself open question). Spec 14F.2.
- Assistant answer about meanwhile payments now says housing, utilities and food are not part of the program (no more "keep paying essentials").
- FDR favicon: the sunrise rays from the logo (favicon.png, favicon-32.png, apple-touch-icon.png in public/fdr), linked in the FDR page. Spec asset list updated.
- Spec cleaned of prototype-only features (click ripple, auto-play, prototype menu, URL switches, sample data); it describes the product to build, with the prototype referenced only as an example.

## 2026-12-18 (evening): identity paths, co-applicant removed, hardship step
- Identity check now has two paths: verified through the device (spinner, then a green check animation, "We've verified your identity", no questions) and the existing three questions. The prototype shows a toggle on the card to preview either one; production picks the path from signals (INT-03) and falls back to questions. Spec step 6 updated.
- Removed the "add a spouse or family member" step (co-applicant) from the flow and the spec; out of scope for v1. Removed coappAuth legal text, API, consent kind and events.
- New qualification step "Your situation" (hardship) after the debts are confirmed and before the plan explainer: one pick from seven qualifying reasons plus "Something else" (free text, flagged for a specialist). Research basis: job loss or reduced hours or income, medical, divorce or separation, unexpected major expense, disability, death or loss of a family member's income. LEGAL-09 added to confirm the list per brand and state. Principle 7 rewritten (hardship is one pick, not a story). Plan explainer wording now says "your situation and these debts look like a fit".

## 2026-12-18 (night): account hub after enrollment (NOT in spec or Drive yet, waiting for Adam's approval)
- New post-enrollment experience in the shared engine (public/dex/hub.js and hub.css), same for /achieve1 and /fdr, brand colors only differ. The welcome step's large CTA is now "Go to your account" and opens it. Nothing is called "dashboard".
- Welcome and onboarding: full-screen "Welcome, {first}" with a rising sun, then four story-style slides (your climb, connect all your banks using the Plaid mock, notification choices, then into the hub). Skippable.
- Hub shell: mobile is an app (top bar, bottom tab bar with a raised Move money button, bottom sheets with drag to dismiss); desktop is a left sidebar with centered panels. Tabs: Home, My climb, Accounts, Grow. Inbox, Documents, Help, Profile and chat are reachable from the top bar or sidebar.
- Debt journey is the center: a mountain graphic with one camp per debt and a summit flag, a marker that moves up as debts are resolved, a faint next peak labeled with the client's goal, resolution account balance, a 12-pip deposit streak, the next debt up, "Finish sooner" (extra per month slider, shows months saved), and a settled-debt list with savings. After the last debt: "Choose your next peak" (celebrate, car, home, career, retirement).
- Accounts: all connected banks plus the resolution account, balances, transactions with filter, transaction detail (category, note), connect another bank, Spending view (budget vs actual by category, from the enrollment budget).
- Move money: transfer between accounts at any bank (review and confirm, now or scheduled), remote check deposit (mock front and back photos, amount, pending), add to resolution account.
- Grow: open checking, high-yield savings, investing, IRA; borrow (personal, auto, home) with a sample rate and specialist handoff. Banner while in program: finish the climb first, new credit can slow the program. Sample rates are illustrative.
- Also: inbox (sign documents, deposit reminder, welcome call, possible new debt found), document upload by type, help and support, chat that continues between web and app, profile and notification switches.
- Prototype only: a "Prototype: jump ahead" strip (Day 1, Early, Midway, Nearly there, Debt free) so reviewers can see the climb progress. All balances, rates, transactions and debts are sample data.
- Inferred from FDR's current dashboard screenshots: home snapshot with deposit streak, enrolled debt list and detail, dedicated account with activity and history, acceleration, notifications, resources, support, document upload by type, orientation call, chat with Liv.
- Open: Achieve branded product names and real products; whether withdrawals from the resolution account are allowed (hub assumes not); LEGAL-10 wording on new credit during a program, savings product rates, loan pre-qualification.
- Hub update: "Get the app" is now the second onboarding slide, marked "Most important step" (phone mockup, QR code on desktop, App Store and Google Play buttons on phones, "Text me a download link"), and the first item under "Your next steps" until done. Placeholder QR and store links.
- Hub auto-play, same pattern as enrollment: the welcome, onboarding and a tour of the hub (transfer, finish sooner, spending, grow, debt free) play on their own, a play/pause pill sits in the top bar and the jump-ahead strip, and any tap or typing by the viewer stops it. Continues automatically from the enrollment auto-play setting.

## 2026-12-18 (late): free-form commitment questions (NOT in spec yet)
- Deliberate friction to build engagement and psychological commitment. Four free-form questions (no options, no chips), each read by the assistant, auto-categorized, and answered with validation that quotes the client's own words: (1) Hardship: "what happened that made this hard to keep up with?" (2) Why it matters: what getting out of debt will do for you. (3) Life after debt: the first thing you will do. (4) What you are willing to sacrifice, followed by a "Your commitment" card that shows their three answers back in their words and an "I am in" button.
- Hardship escape: answers like "nothing happened" get a straight, kind reply that the program is built for a specific hardship and may not fit, with "Let me explain" (asks again) or "Talk to a person". Very short answers get one nudge to say more.
- Categories: hardship (job or income loss, medical, divorce, loss of a family member, disability, unexpected expense, other), why (peace of mind, family, freedom, security, taking control), after (home, travel, kids' education, retirement, business, car, savings), sacrifice (everyday spending, time and extra income, new credit, instant gratification). In the prototype the reading is a keyword pass standing in for a model call. `D().goal` is now the category from question 3. The old multi-select hardship list and the "what would you like this to do for you" chips are gone. Sub-steps: Your situation, Why it matters, Life after debt, and Your commitment (program stage).
- Hub: the client's own words come back on Home and My climb in a "Why you are climbing" card; "Start budgeting" added to next steps; the notifications slide became "How we will stay with you" (push, text, email, weekly budget check-in, check-in call cadence: weekly, every two weeks, monthly, only when needed). Download the app and connect accounts were already slides. Legal flag LEGAL-11: the hardship nudge and "may not be a fit" wording, retention of free-text answers, and use of the text by reps.
- Hub uses the same Prototype control as enrollment (play/pause plus menu, bottom-left on desktop, top-right on phones), shared state, and auto-play turns on when the hub opens. The Prototype menu's stage jumps and Start over close the hub. The separate "Play tour" pill is gone.
- Get the app: App Store and Google Play badges are now Adam's supplied artwork (cropped, no watermark, rounded; public/dex/badge-app-store.png and badge-google-play.png). QR code only on desktop; phones never see it (onboarding slide and the "Download the app" next step show the badges instead).
- Enrollment: a submitted step now shows as completed (green outline and check) for a beat, then the card folds into the answer bubble in the same place. The turn is no longer removed and a separate bubble added, so nothing disappears and reappears while the stream scrolls up. Spec: motion rules (answer fold).
- Hub store badges: removed leftover styles that drew a shaded box and a stray check/caret around the badges; desktop QR no longer sits in a bordered card.
- Hub: the black "Jump ahead" banner is gone. Inside the account, the Prototype menu lists Day 1, Early, Midway, Nearly there and Debt free (current one highlighted) in place of the enrollment stage list; Start over still returns to the beginning.
- Store badges and QR caption: root cause of the unstyled badges (gray box, stray check) was a cached stylesheet; hub.css, hub.js, dex.js, dex.css and the badge images are now loaded with a version string, bumped on every release (currently 20261219a), and the badges no longer depend on the stylesheet for their essentials. More space around the "Scan with your phone" caption. Release note: bump the version string in public/fdr/index.html, public/achieve1/index.html, dex.js (hub import) and hub.js (V) together.

## 2026-12-19 Mountain hero, flight to the next peak
- The account mountain is now Adam's supplied Everest illustration (public/dex/mountain.jpg, original trail and flag painted out) with the live route, camps, progress marker and summit flag drawn over it. Camps are still one per debt, spaced along the route.
- The mountain is a full-width hero at the top of Home and My climb: edge to edge, no card, never in a row with another card. On phones the view crops tighter so the route and K2 stay in frame. Headline and stats sit directly under it.
- K2 stands in the background as the next peak, labeled with the client's goal.
- At debt free the camera flies toward K2 (about four seconds, cloud pass in the middle, Everest route fades out), K2 becomes the target ("Your next peak: <goal>") with a new dashed route and flag. Plays once on reaching debt free, shown static afterwards, resets when jumping back to an earlier stage. Reduced-motion users get the end state.
- Release string bumped to 20261219b.

## 2026-12-19 Grow page imagery, Liv portrait
- Grow, "Your next peaks": matches Adam's ChatGPT mock-up. Big title and subtitle, the client's goal as a large card ("Your goal", "Explore my plan") with illustration, the other four peaks as 2x2 image cards. Illustrations (public/dex/peaks/*.jpg) are cropped from the mock-up at modest resolution; drop in higher-res files with the same names to replace. Account and loan rows get colored icon tiles.
- Liv now has one illustrated portrait (public/dex/liv.svg, not a photo) wherever she appears: enrollment chat messages, hub "Ask Liv" cards, sidebar "Chat with Liv", Help and support, and the chat sheet (header with avatar, avatar on each Liv message). Marked as an AI assistant in the chat header, sidebar, Ask card and Liv's first enrollment message. Photos are reserved for human specialists.
- Release string 20261219c.

## 2026-12-19 Resolution button
- The prominent sidebar button and the raised center tab on phones are now "Add to my resolution account" (opens the add-money flow). "Move money" is a regular menu item in the sidebar, after Grow. Phones reach Move money from Accounts and Quick actions. Auto-play tour adjusted to the new flow. Release string 20261219d.

## 2026-12-19 Account path
- The account now has its own address: /fdr/account/ and /achieve1/account/. "Go to your account" at the end of enrollment moves the address bar there (no reload, so state carries over). Opening the address directly boots straight into the account with sample data (welcome, then home). Start over returns to /fdr/ or /achieve1/. Browser back and forward open and close the account. Release string 20261219e.

## 2026-12-19 Home width and peak imagery
- Home and My climb content now fills the whole main area (side to side, capped at 1700px) instead of a narrow centered column.
- Debt-free Home reuses the Grow image cards: "You are free. What is next?" with the client's goal as the large card and the other four peaks as image cards. Release string 20261219f.

## 2026-12-19 Notifications page
- The Inbox modal is replaced by a Notifications page in the account (sidebar item and the bell both open it). Needs-your-attention and earlier items are cards with the action as a real button and a Mark as read option, plus a "How we reach you" summary and Ask Liv on the right. Actions open a single sheet, no modal on top of a modal. Fixed the document rows in the sign sheet (icon was stretched). Release string 20261219h.

## 2026-12-19 Documents and Profile areas
- Documents is now a page: program documents (agreement, authorization to settle with Review and sign if unsigned, welcome letter), statements, the client's uploads, and an Upload a document list on the right. Each file has a Download button (prototype toast).
- Profile and settings is now a page with: name and contact (editable phone, email, mailing address, best time to reach), funding bank and change bank, monthly deposit and deposit day, linked banks, trusted contact, success team, notifications (push, text, email, weekly budget check-in, check-in call cadence), security (two-step verification, Face ID or fingerprint, change password), preferences (paperless, offers and tips, language), legal rows (terms, privacy notice, communication consent), change or pause my program, log out. Edits open a single small sheet.
- Help and support stays a modal. Release string 20261219i.

## 2026-12-20 Voice skeleton (Phase 1-2)
- Mic control beside the chat field on /fdr and /achieve1 (add ?voice=off to hide). Pre-permission sheet, denied and error sheets, live indicator, captions, speaker toggle, End control, 15-minute cap.
- `functions/api/liv/session.js` mints a short-lived OpenAI Realtime secret server-side; `functions/_lib/liv-prompt.js` holds Liv's persona, rules and tools; `functions/_lib/liv-kb.js` embeds the knowledge base.
- `public/dex/voice/` : voice.js (client), flow-adapter.js (DOM bridge, sensitive fields never read or written by voice), voice-base.css (placeholder styles; voice-ui.css from design loads over it if present).
- Spoken digits that look like SSN, card or DOB are removed from the model's context and never captioned.
- Not yet: account hub and /achieve/mobile mic, Plaid, vault, goals, Face ID.

## 2026-12-20 Group A integrated
- voice-ui.css (design Group A) loads after voice-base.css; mic is now the 48px stop/start control beside the chat field (no separate End button), speaker 44px, indicator with waveform/dots, two-line captions (user, Liv). Labels load from voice/copy.en.json and copy.es.json (host added a mic.start/mic.stop pair).
- Mockups and the 14 MB zip stay out of the repo; they live in Drive.
- Speaker toggle moved beside Liv's name, before the waveform (design follow-up).
- Ribbon (Option C) replaces the vertical waveform: 48-frame mask sprite animated by CSS (1.56 s listening, 0.74 s speaking, level-driven while hearing), speaker beside "Liv / AI assistant", mobile status under the ribbon.

## 2026-12-20 Voice test feedback round 1
- Sliders and unlabeled inputs (for example total debt) are now controllable by voice: set_field accepts numbers like "40k" and snaps to the slider's step; every control gets a stable id.
- submit_step waits for the next screen and returns it, so Liv asks the next question immediately. A screen watcher also prompts Liv when the person taps Continue themselves.
- Prompt rewritten: carry the person field by field, no "step completed" or "on your screen" narration, press Continue without asking, ask the exact on-screen question.

## 2026-12-20 Group B integrated
- Pre-permission, denied and fallback sheets restyled by voice-ui.css; inner sheet hooks added (contract v1.1); connecting ring and "Connecting" label; one quiet reconnect that keeps the conversation; original ribbon waveform.svg used unchanged; approved pre-permission wording.

## 2026-12-20 Group C integrated
- Contextual layer host (public/dex/voice/layer.js): native dialog data-vo="layer", dock moves inside, values/scroll/focus restored on close. Liv tools show_layer and close_layer (numbers must come from the person or tools). Dock wrapper renamed .vo-dock (R-006). Cumulative voice-ui.css, close-layer.svg, layer.back copy.

## 2026-12-20 Korean caption fix
- Transcription is pinned to the session language (English or Spanish) and re-pinned on set_language; captions drop any non-Latin text; Liv is told to speak only English or Spanish.

## 2026-12-20 End voice by speaking
- "Hang up", "stop listening", "goodbye", "end the call" (and Spanish equivalents) end the session: a deterministic phrase match plus an end_voice tool for natural phrasing. Liv says one short goodbye, then voice stops when her audio ends (6 s cap).

## 2026-12-20 Group D integrated
- Confirmation cards and Face ID (public/dex/voice/confirm.js): propose_action tool (transfer, offer, goal), Face ID via WebAuthn user verification with prototype stand-in, retry and cancel, focus restore. data-layer content kinds, "Sin datos", spending total and direct value labels (R-007 to R-010).

## Voice build, Group E integration (2026-12-20)
- Group E stylesheet, four vault SVGs and EN/ES copy integrated byte-exact. Face ID: unsupported devices no longer show a timer-based "verified"; they show "Device verification unavailable" with an explicitly simulated walkthrough (status simulated). Visible Cancel while waiting. data-layer returns to none and data-faceid to idle on close. Asset version voice10. Vault page, forget-me logic and human-link placement still to come.
- R-014 implemented (Adam, 2026-12-20): persistent human button removed from the dock; quiet "Talk to a person" link (data-vo="human", copy human.link) appears when Liv is opened by text focus, send, or mic tap; inline form links removed; explicit typed request opens the panel at once; Liv prompt offers a person on repeated failure, frustration or judgment cases. Spec 13A added. Asset version voice11.
- Vault vision (Adam, 2026-12-20): spec section 10 split into A production capabilities, B prototype limits, C customer-facing requirements; target headline and copy recorded; implementation terms de-emphasized.
- Group F integrated: celebrations (small inline, medium inline with rays, big overlay on the summit art, tier from the verified event, blocked during distress) via voice/milestone.js and a Liv `celebrate` tool; helpline card (voice/helpline.js) replaces the placeholder, also triggered by typed distress phrases in the text chat; copy keys helpline.call/text/consultant/paused, celebrate.continue. Not yet wired to real enrollment or deposit events. Asset version voice12.
- R-014/R-016 design follow-up integrated: cumulative voice-ui.css, vault.privacy apostrophe normalized; newer host keys preserved.
- Vault page and Forget me built (voice/vault.js; hub tab "vault" reached from Profile "Your private vault", Forget me from Profile "Clear Liv’s notes"): AES-GCM in IndexedDB with a non-extractable key, device verification (Face ID, else labelled simulation) to open, reveal (15 s) and delete, auto-relock on tab hide and after 5 min, activity log with labels only, vault-details disclosure on both. Copy keys added (vault.*, forget.done). Prototype security only. Asset version voice13.

## Guided goal journey, debt playbook (2026-12-20)
- New public/dex/journey.js and a "Your plan" card on Home (client accounts only). Six peaks: See it clearly, Stop the bleeding, Find the money, Starter cushion, Pay it down, Debt free and staying free. One next step with time estimate and reason; each peak completes on a real exit check (debts reviewed, autopay on, one trim chosen, cushion target reached, last debt resolved, next peak picked). Peak reached closes the sheet and plays the hub's celebrate on the summit art. Peak 5 follows the existing program for both brands (Adam: no product-specific step). Monthly check-in (three questions, CFPB well-being style) from the plan sheet and a Notifications item; Liv chat answers "my plan / check-in / cushion". Approach doc: "Guided goal journeys: approach". Tests: tests/dex-journey.test.mjs. Next: second peak (K2) playbook. Cushion amounts and trim shares are illustrative.

## Guided goal journey, K2 playbooks (2026-12-20)
- journey.js: second journey for the goal-priority-2 peak, shown on Home as "Up next · <goal>" while the debt plan is running (light planning; nothing moves money). Buy a home has a six-peak playbook (Is now the time, Money readiness, Save and prepare, Choose your path, Get pre-approved, Find offer and close) built from choose/number/check/confirm components, with an illustrative 28%-of-income affordability check and a down-payment plus 3% closing-cost target. Any other goal (car, travel, retirement, business) uses a four-peak generic save-for-it playbook. Peak reached plays the celebrate tool. Figures are illustrative (6.5% rate); verify against current CFPB guidance before launch. Tests added to tests/dex-journey.test.mjs.
- Final QA delivery integrated: stylesheet, ES copy revisions, visible form labels, helpline interrupts celebrations and Face ID, Face ID cancel/retry fix, Spanish host labels, 44px Send, reliable vault deletion with failure/retry. R-022 Summit proposal in HANDOFF-REQUESTS. Asset version voice14.

## Guided goal journey, product templates and new-goal research (2026-12-20)
- journey.js: ready-made templates for each product category (Adam, 2026-12-20): Buy a home, Get a car, Remodel or update your home (HELOC or personal loan), Invest for retirement, Open checking/savings/money market, plus the generic save-for-it for goals outside our products; debt relief stays the main climb. Typed goals are classified into a template (classifyGoal). Home Home screen has an "Other goals" card with "Add a goal" (typed goal or tile). A goal with no template triggers a canned research run (prototype only; a live agent would fill the same shape) and a labeled Draft plan composed from the same choose/number/check/confirm library. What Achieve offers per category is shown honestly: official products are personal loans, HELOC, debt relief and the Acceleration Loan; home purchase, auto, investing and banking are partner placeholders (knowledge base gaps). Tests extended.
- R-022 The Summit built: debt_free only (voice/milestone.js summit(), static markup mounted once, host sets data-stage at 0/.18/3.12/4.0/4.48/5.1/7.25 s, Skip and Escape jump to action, reduced motion starts at action, only Continue advances, helpline interrupt wins). hub.js debt-free overlay now calls window.DEX.milestone("debt_free") when the voice layer is loaded (falls back to the old overlay otherwise). Other goals keep the hub celebration. Assets summit-range.jpg, summit-sky.svg, summit-gold.svg; copy summit.*; ES forget.failed per ChatGPT. Asset version voice15.

## Naming consistency and loan-account plan (2026-12-20)
- Vocabulary (Adam): "peaks" are goals only (Everest, K2, "Your next peaks"); the six steps of the plan are "stages" ("Stage 2 of 6", "Stage reached"); the markers on the mountain are "milestones" (was "camps": "Your milestones", "Milestone 2 of 4", "Milestone 1" rows). "Base camp" kept for the start. Tab stays "My climb" and header "Your climb": SPEC change to fold in at the refresh: the 14C rename of My climb to Goals is withdrawn.
- The plan card now also shows on loan-product accounts (Achieve loan path, /achieve1) with payment wording; its payoff step opens Make a payment.
- Loan accounts: plan stage names, next steps and Liv lines use "loan" and "payment" wording (stagesFor(loan) in journey.js).
- Summit follow-ups (ChatGPT QA, Issue 3): hub note localized (ES "Resolviste 1 deuda y ahorraste $X." / "Resolviste N deudas y ahorraste $X."); the next-peak flight now waits for the Summit promise to resolve with continued (explicit Continue). Skip, Escape and helpline interruption never start it; waiting any time before Continue still leaves it ready; reduced motion removes the flight delays. Old overlay path keeps its 4.75 s timer.

## 2026-12-20 Goals rename and Liv start button
- Goals rename reverted (Adam keeps "My climb" / "Your climb"; vocabulary per PR 437: peaks are goals, markers are Milestones, plan steps are Stages).
- Mobile center tab is now a prominent Liv button (`data-vo="liv-start"`), replacing the Add money plus. Add money stays on the Home card and desktop side nav. Header chat icon and desktop "Chat with Liv" open the same sheet.
- Sheet "Talk with Liv": `liv-voice` (Talk to Liv), `liv-text` (Type to Liv, existing scripted hub chat), quiet `human` link.
- Account-mode voice: `/api/liv/session` accepts `mode: 'account'`; Liv has no form, no live account data yet, and says so. Voice opens in a contextual layer with `body[data-mode="account"]`.
- Styles for the new controls are in hub.css (host-owned placeholders pending ChatGPT design). journey.js still says "climb" in places.

## 2026-12-20 Helpline over the hub, Spanish QA path
- helpline.js: when the account hub (.hb, opaque, z-index 40) is open and no layer is open, the 988 card opens in its own modal dialog (top layer) with a Close button, so it is never covered. Focus lands on the heading. Verified at 390 and 1280 px with a stubbed hub: Summit interrupted (`interrupted:true`), no flight after 12.5 s, links 44px+.
- QA path for Spanish hub chrome: add `?lang=es` to the account URL (e.g. /fdr/account/?lang=es). Also works for the helpline copy.

## 2026-12-20 Liv start copy, helpline surface, consultant view (R-024 to R-026)
- Liv start sheet: new EN/ES copy, localized assistant label and Close, 44px Close, focus containment and return, text becomes primary when voice is unavailable.
- Helpline dialog: card is the single surface, equal 48px actions, Close pill last inside the card.
- Consultant view lives inside the helpline card with a Back path (no more hidden #humanModal). Added `window.DEX.humanInfo()`.

## 2026-12-20 Voice UI v1.2 stylesheet, consultant copy, ES hours (Issue 3)
- voice-ui.css replaced byte-exact with ChatGPT's production file (43,622 bytes, MD5 064f652841ce314121c2cf0bae4cc718, verified before and after copy).
- Consultant copy: consultant_body EN/ES and ES back "Volver a la línea 988" per ChatGPT; other keys unchanged.
- Spanish: FDR hours labels (Lunes – jueves, Viernes, Sábado – domingo, a. m./p. m.) in the consultant view and Help sheet; desktop sidebar "Chatea con Liv" / "Asistente de IA".
- Verified in the real hub: consultant to Back inside an open layer (card stays in the layer, no extra dialog), and the unavailable-voice fallback (note shown, text option primary and focused).

## 2026-12-20 Release string rel1220a (R-027)
- Bumped the cache-busting strings that did not change with PRs 441-445: entry.js in the three prototype HTML files, dex.js (entry.js, paths.js) and hub.js (dex.js import) now use `?v=rel1220a`, so a browser holding the older `hub.js?v=shared7` module fetches the new one. Voice files stay on voice19.
- /achieve/account/ is the original prototype (untouched on purpose); the new Liv chooser only applies to /achieve1 and /fdr.
- paths.js import in entry.js also moved to rel1220a.

## 2026-12-20 Voice history and Send alignment (R-028, R-029)
- Voice turns persist in the conversation (page stream, or a log above the dock in a layer) instead of disappearing after seconds; sensitive and non-Latin turns excluded; auto-follow only when at the bottom.
- Send button 44px, centered with equal insets (mobile.css had overridden it to 40px / top 4px). Release strings now rel1220b (css, entry, dex, hub), voice20.
- Not covered: typed messages while a layer is open still land in the covered stream, and Liv's reply to them is not shown in the layer log.

## 2026-12-20 History follow-up (R-028)
- voice-ui.css updated (44,854 bytes, MD5 701baee83a8f03a2ffc233952a97316a).
- Typed turns and their replies mirror into the layer history once each when the stream is covered; sensitive typed text and its reply excluded. Fixed a double-append when the log was first built. Release strings rel1220c / voice21. R-030 held, hooks documented.

## 2026-12-20 History layout recheck (R-028 QA)
- voice-ui.css updated (45,343 bytes, MD5 9f208a15774344092b983801f6aff7f8). History max height now clamp(96px, 26dvh, 320px) so layer content keeps its room on short phones. voice22.
- Measured with open layer, history and live caption text, both brands: history spans both columns and matches the dock (352 px at 390 wide, 454 px at 1280 wide) at 390x667, 390x844 (ES) and 1280x800. Layer content area at 390x667 with six turns is about 220 px (above the 156 px target).

## 2026-12-20 Account flows: nav, Home next step, My climb goals and activity (release rel1220d)
- Nav is now Home, My climb, Accounts. Grow and the Move money sidebar button are removed; Grow content opens from the avatar menu as Explore. The old sidebar Account group moved into the avatar menu at top right (Documents, Vault, Profile and settings, Explore, Help and support, Log out); the duplicate Liv icon in the top bar is gone.
- Liv is larger: a card at the top of the sidebar, and an enlarged center tab on phone (84px). Phone tabs are Home, My climb, Liv, Accounts.
- Home: "Your next step" card (one action, tied to the next milestone, Later skips), Everest line and the person's own words in the hero.
- My climb: ordered "Your goals" list (rank labels, CTA, expand, Edit, Move up and down for On deck goals, Delete, lock only after the agreement is signed) and "Recent activity" with a per-goal filter and See all. New file public/dex/climb.js.
- Not done yet: drag and voice reorder, reordering Everest and K2, Ask Liv prompt in spending reports, combined transactions view. Design asks sent to ChatGPT through the design studio thread.

## 2026-12-20 Account flows round 2 (release rel1220e)
- My climb goals: drag to reorder On deck goals (handle hook `goal-reorder-handle`), and reorder by chat or voice ("make my trip my next goal") through Liv; Liv confirms and never moves a goal unasked.
- Accounts: "See all" on Recent activity opens a combined transactions view (search, account filter, CSV download). Spending now has an "Ask Liv about your spending" card with suggestion chips and Save as a report (reports re-ask Liv). Liv answers come from the existing chat; generating new charts is still a design and build follow-up.


## 2026-12-20 R-031 to R-036 follow-up
- liv-side hook; phone nav is three equal tabs with a centered raised Liv; voice goal reorder shows the proposed order with the moved goal emphasized and applies it only on Save order; report Save only after a question is asked, plus Ask Liv about this report. New: `moved` in propose_action, `window.DEX.goalOrder`, copy confirm.save_order. Release strings rel1220f, voice23.

## 2026-12-20 Spec reconciliation
- UNIFIED-PROTOTYPE-SPEC.md: 14C.4 phone tab bar and sidebar Liv as built, 7B rank rule note (rank 1 and 2 fixed in the prototype), voice reorder confirm card, new 3.5 item 7 (contract v1.2 and v1.3 hooks), status note on the 14C.3 sitemap.

## 2026-12-20 Contract v1.3 follow-up
- voice-ui.css 47,241 bytes (MD5 4291d90bade38f5c58cd09ab986e3ede). Spending ask card localized, 44px actions, "Save question" label, focus rings on Liv sidebar card and phone button. Release rel1220g, voice24.

## 2026-12-20 Spending ask details (R-036)
- Suggested and saved-question chips 44px min; visible placeholder "Ask about spending" / "Pregunta sobre tus gastos" (full label stays as aria-label); while the context is a question the action reads "Discuss with Liv" / "Hablar con Liv" (seed "About this question:"); "Ask Liv about this report" is reserved for a real report. Release rel1220h, voice25.

## 2026-12-20 Account design 01 (R-032 to R-036)
- R-032 account menu: 344px anchored card "My account" with avatar, close X and chevron rows (Log out last) on desktop; bottom sheet with safe-area padding and scrollable body on phones. Focus goes to the first destination on desktop and the sheet title on phones; Escape and close restore focus to the avatar; navigating focuses the new page heading. EN/ES.
- R-033 Home: milestone callout in the hero ("Milestone N · Reached"), one next step with Later, "✓ You're all caught up" with Finish sooner when no steps remain, and a "Your next peaks" strip with Manage goals under Your money.
- R-034 goal controls: rank labels read "Everest · Fixed", "K2 · Up next", "On deck N"; after Move up/down focus stays on the moved goal and a polite live region announces the new position.
- R-035 milestones: markers on the hero mountain are focusable buttons. Hover or focus previews; click, tap or Enter pins (anchored card on desktop, sheet on phones); Escape and Close restore marker focus. Marker aria-labels give an ordered text alternative.
- R-036 accounts: Transfer and Deposit a check under the total, plus "Add to resolution account" and "Connect a bank".
- hub.css link now uses the release string (was a stale `20261219n`). Release rel1220i, voice26.

## 2026-12-20 QA note: Spanish scope
- Spec 17A now states that `?lang=es` applies to the account hub and voice layer only; enrollment pages are English-only on screen (Grok Issue 4).

## 2026-12-20 Account design 01 review fixes (ChatGPT, Issue 2)
- R-034: Everest and K2 ranks never show a drag handle or Move controls, even when a personal goal sits at a fixed rank; a goal can't be moved above rank 3. Activity filter: chips 44px, becomes one "All goals" / "Todas las metas" selector when there are more than three options.
- R-035: each marker has a 44px hit area (transparent circle, dots stay small); an ordered list of milestone buttons (`.ms-alt`, screen-reader-only, keyboard path) stands in for the markers; the preview survives the pointer crossing the gap to the card (delayed close plus bridge); focus restored after Close/Escape doesn't reopen the preview; Escape closes the phone sheet.
- R-033: first deposit shows "First deposit received" / "Primer depósito recibido" alone until the first debt is resolved.
- Spanish: new `hub-es.js` translates the account area under `?lang=es` (exact-match dictionary plus number patterns, applied as nodes are added). Draft wording; Spanish review still open. Left in English on purpose: user-entered text (goal names, the "why" quote), creditor/bank names, phone numbers. Release rel1220j, voice27.

## 2026-12-20 Spanish review and R-035 sizing (ChatGPT, PR 460 follow-up)
- Integrated Account-ES-review-460: "Es posible que hayamos encontrado otra deuda", "equipo de apoyo", "K2 · Próxima meta", "Everest · Meta fija", "Alcanzado/Próximo/Más adelante", "Más tarde", budget, caught-up and graduation lines, etc. Kept "Primer depósito recibido" and "Guardar orden".
- Dates localized ("20 de enero"), month and step counts pluralized, SVG summary label "Tu ascenso. Has resuelto N de M deudas.".
- User input is never translated: goal names, the "why" quote, first name are protected even if they equal a label such as "Home".
- LEGAL (for the Spanish-speaking reviewer, spec section 13): touched "Authorization to settle on your behalf" (now "llegar a acuerdos con tus acreedores en tu nombre"), "Set aside for your settlements", resolution account agreement title, "podremos presentar una oferta a tu acreedor". Not changed: fee, insurance, negotiation wording elsewhere.
- R-035: hit circle is sized from the rendered map scale (46px at 320, 390 and 1280). A visible "Show milestone list" toggle opens the ordered list as 44px rows for touch. Release rel1220k, voice28.

## 2026-12-21 R-035 focus fix
- Collapsed milestone list is `hidden` (out of tab order and the accessibility tree); the labeled toggle stays. Closing a map card returns focus to the invoking row when the list is open and visible, otherwise to the toggle. The map keeps its own summary label. Release rel1220l, voice29.

## 2026-12-21 R-030 dock controls (Adam approved, ChatGPT previews)
- Mic: solid brand color with a white icon (host override in `voice-base.css`; `voice-ui.css` untouched); Stop during voice keeps the same fill.
- Suggested questions: one 46px light brand-tinted circle with a centered "?" between mic and field on desktop and phones (phones reuse the existing dialog trigger), chevron removed, expanded state kept (solid), label and title "Suggested questions" / "Preguntas sugeridas".
- Send: light tinted circle with brand icon, 44px, centered in the field with equal 2px top, bottom and right insets, visible 3px keyboard focus. Release rel1220m, voice30.

## 2026-12-21 Spanish chrome pass 2 and compact ask placeholder (Issue 3, Issue 4)
- Ask field: placeholder becomes "Ask Liv…" / "Pregunta a Liv…" when the field is under 230px wide (320 and 390 phones); full accessible label and the wider placeholder stay at wider widths.
- Spanish pass now starts when the hub opens (welcome tour, auto-play pill and tip, store badges, notification setup) and watches the whole page on the account routes; `<html lang>` becomes `es`. Added greeting, "Upcoming", "Optional", "Checking/Savings", accessible names (progress, enrollment, auto-play, brand home, Ask Liv), tour slide copy and patterns for names and deposit labels. Enrollment pages stay English by design. Release rel1220n, voice31.

## 2026-12-21 R-037 phone Liv clearance and R-038 44px targets (ChatGPT, Issue 2)
- R-037: below 900px the tab bar is in normal flow after the scroller with a 92px reserve above it for the raised 76px Liv; wrap end padding 16px, scroll padding 16px (replaces 150 and 96); safe-area inset applied once on the nav. Heights of 500px or less (phone landscape): no reserve, Liv is the fourth trailing 76px slot at 60px with a 36px portrait, no translation at rest or on press (the host rule wins over the `voice-ui.css` nav rule through selector specificity; `voice-ui.css` untouched). Desktop unchanged.
- R-038: header brand and phone links, avatar, tour Skip, Details and every `.hb-link`, small buttons, segmented tabs, prototype play and menu buttons are at least 44x44. The unsecured-debt range slider keeps its native thumb (track is thin); not changed.
- Measured on both brands at 320, 390, 1280 and 640x320. Release rel1220p, voice32.

## 2026-12-21 Voice on /achieve/mobile (Adam: yes)
- The iMessage-style prototype now has the shared Liv voice layer: mic beside the message field, same pre-permission sheet, indicator, captions, layers, helpline and vault rules. It keeps its own flow; `voice/mobile-adapter.js` (same contract as `flow-adapter.js`) lets Liv read the open message step (question, reply options, text field), choose options, fill the text field, and send. Sensitive text steps (birth date, income and similar) must be typed; Face ID buttons must be tapped by the person.
- `voice.js` gained `useAdapter()`; `/achieve/mobile/voice.js` is the bootstrap (brand from the page, Achieve or FDR; `?voice=off` disables). Spoken turns show as message bubbles. Verified headless on both brands: adapter reads and drives start, debt, state, name, phone, email and address steps; no live audio tested. Release rel1221a, voice33.

## 2026-12-21 Mobile realism pass (iMessage / RCS)
- /achieve/mobile: Face ID is not available inside a Messages or RCS thread. Approve, sign, apply and Plaid actions are now labelled as a secure web handoff ("Review and approve securely ↗"); the overlay is the secure page (passkey or Face ID happens there). Voice adapter refuses these buttons.
- Feasibility notes: /mnt/project-files/dex-prototypes/MOBILE-MESSAGING-FEASIBILITY.md.

## 2026-12-21 Mobile stage 1: real Liv for typed questions, messaging-realistic controls
- New POST /api/liv/chat (functions/api/liv/chat.js): text replies from Liv using the shared persona and knowledge base, thread-mode rules (plain text, 1-3 sentences, no tools), matches English or Spanish, origin-checked and rate-limited. Model: env LIV_TEXT_MODEL, default gpt-4.1-mini.
- /achieve/mobile: unmatched or question text goes to Liv (scripted reply is the fallback); answer is its own bubble, then the step question repeats. ?lang=es sets the reply language hint.
- In-composer mic hidden. Replaced by quick-reply chips "Ask a question" (suggested questions as chips) and "Talk to Liv live ↗" (production: call or web link; prototype opens the voice sheet). Adapter ignores .aux chips.
- Not verified: live OpenAI reply (headless test mocks the endpoint), real devices.

## 2026-12-21 Mobile stage 2: ranked goals and image bubbles
- /achieve/mobile "My goals": ordered list with Everest (Get out of debt) fixed once a first deposit date exists, next goal marked "up next". Reorder by quick-reply chips ("Make X next"), which is the list-picker/quick-reply analog for RCS and Apple Messages. Add a goal reuses the existing goal picker.
- Mountain image bubble (rank 1 foreground, rank 2 faded) on My goals and milestone track image on progress, both SVG images in the thread (production: image attachments or rich-card media).
- window.__liv now exposes state for tests.

## 2026-12-21 Fix: voice sheets stack above the Liv drawer
- Bug (Adam, Achieve-managed machine): the "Voice is unavailable" sheet rendered behind the open Talk with Liv drawer (a modal dialog in the top layer; the old sheet was a fixed div, so it could never sit above it). Sheets (pre-permission, denied, error) are now modal <dialog>s opened with showModal(), so they stack on top; "Got it" returns to the drawer in front. Focus is only sent back to the mic when no modal remains. voice-base.css resets dialog defaults only; voice-ui.css untouched.
- Verified headless in /fdr/account with a failing session: layer + error dialogs open, sheet hit-tests on top, closes back to the drawer alone.

## 2026-12-21 Mobile stage 3: Vault as secure web handoff
- /achieve/mobile "Vault" (under account tasks): explains that sensitive values live on a secure page, never in the thread; Liv sees labels only. "Open Vault securely ↗" opens the secure page overlay (passkey or Face ID there), returns to the thread with a labels-only list. Sensitive fields stay typed on the secure page; the thread never holds values. Labels shown are illustrative.

## 2026-12-21 Mobile stage 4: celebrations, life check-in, goal-first
- Celebration rich cards with an animated image (no screen effects exist in Messages or RCS) on enrollment, an approved settlement and debt free; wording varies per time, image hidden under reduced motion.
- Life check-in after enrollment: Liv quotes what the person said debt-free would mean and asks how it feels (Hopeful, Still stressed, Not now), once.
- Goal-first step: before setting up a product (Achieve path) Liv asks, typed, what it is for; after enrollment it is added to the goals list below the existing goals.
- Suggested-questions control shipped in stage 1 (quick-reply chips).

## 2026-12-21 Mobile stage 5: touch targets
- Reply chips 44px minimum on short screens, header buttons and plus 44px, Send gets a 44px hit area. Images carry alt text; the thread is a live log. Prototype dev controls (play, Prototype menu) are not part of the product and were left. Analytics hooks wait for the PR 438 merge notice.

## 2026-12-21 Fix: Liv voice selections on /achieve/mobile
- Bug (Adam): in live voice Liv said she chose an option but nothing happened. The page ignores taps while it is still typing its previous reply, and the old adapter returned ok anyway. chooseOption/submitStep now wait for the page to be idle, tap, verify the screen or selection changed, and return the new screen (or selection_did_not_apply) so Liv never claims a selection that did not happen.

## 2026-12-21 Fix: voice sheet vs Liv drawer in the account hub (follow-up to #470)
- Adam still saw the drawer in front of "Voice is unavailable" from the account area. I could not reproduce the original order headless (the sheet was already on top after #470), so the sheet is now guaranteed on top: if any dialog is added after it (a late layer or drawer), the sheet re-raises itself above it.
- Found and fixed a latent bug in layer.js: replacing an open layer closed the old one, whose async close event then removed the NEW layer. The close handler is now bound to its own dialog.
- Verified headless in /fdr/account: denied sheet on top, a layer opened afterwards stays behind it, "Got it" leaves the drawer open in front.

## 2026-12-21 Voice-unavailable copy says when the block is on the person's side
- "Voice is unavailable" (EN/ES) now says something on their network, browser or device (security setting, work or school restriction) is blocking voice and that our service is up, but only when the failure looks client-side: network error reaching our session endpoint or OpenAI, WebRTC unavailable, peer connection failing before it ever connected, or a 4xx from the call setup. A 5xx/401/429 or an error response from our own session endpoint keeps the honest generic "keep typing" copy. The microphone-off sheet also mentions work or school device policy.
- This is a heuristic: a corporate proxy that returns an error page instead of dropping the connection can still land in the generic copy.

## 2026-12-21 Mountain picker, Claude side (spec 7C)
- `public/dex/mountains/mountains.json`: the 20 mountains with route, difficulty, hike time, summary and ordered milestones (all flagged verify:true, to be checked against official sources). `mountains.js`: per-goal persistence (`dex.mountains.v1`, cleared by Forget me), slot rules (no duplicates, picking the other slot's mountain swaps), voice-friendly name match, lazy geometry loading, generic-ridge fallback art.
- Hub: "Choose your mountain" button on the Home and My climb heroes opens a picker (slot tabs, search, region and difficulty filters, cards, preview with milestones, confirm or cancel). Mountains follow goals, so reordering goals moves them. Foreground uses the chosen mountain's hero and route when ChatGPT's files exist, otherwise the generic ridge with the same route; background uses the far cutout or a generic faint peak. Default stays Everest and K2 exactly as before.
- Voice (account mode): `list_mountains` and `set_mountain` (main or next), no confirmation card since it is reversible.
- Known limit: Everest in front with a different mountain behind still shows K2 baked into mountain.jpg until the Everest re-cut (R-040).

## 2026-12-21 Mountain picker aligned to contract v1.4
- Radiogroup slots with goal names, native-style dialog hook, status line, swap summary, EN/ES copy table with keys, Coming soon cards (aria-disabled when ALLOW_FALLBACK is off), 44px targets. See HANDOFF-REQUESTS "Contract v1.4".

## 2026-12-22 Mountain picker engineering fixes ahead of batch A art
- The original composite and trail are now reserved for the exact Everest + K2 default; any other pair draws its own background (far cutout or generic peak) and no longer skips it when Everest is first. Everest in front keeps mountain.jpg only until the clean hero is staged.
- Preview shows the illustrated hero image once delivered and scrolls into view on phones; focus is kept on the same card when the grid rebuilds and moves to the chosen slot radio on slot change; cards are native buttons inside role=listitem wrappers.
- Not done (blocked): staging the batch A files, mountains.css and copy proposals; the Drive ZIP is not reachable from this container.

## 2026-12-22 Mountain picker batch A staged (Everest, K2, Fuji, Kilimanjaro, Denali)
- Staged ChatGPT's 15 WebPs, 5 geometry files and mountains.css (linked after hub.css); design notes and proposed EN/ES copy are in docs/dex/mountains-design/. COPY adopted from the proposals (25 keys).
- Catalog: the five entries have hero, far, thumb and geometry on and builtin off. The original composite and trail are still used only for the exact Everest + K2 default. Other pairs use the clean heroes and far cutouts at half scale, anchored at (1700,150), with the next-peak label moved above that summit. Phone hero button sits below the route.
- Remaining 15 mountains stay on the generic ridge with "Coming soon" until Adam reviews the style.
- Verified headless: default, Everest+Fuji, K2+Everest, Kilimanjaro+Denali at 1280 and 390 (no errors), picker focus kept, 44px targets, no horizontal scroll. Not verified: real devices, screen readers.

## 2026-12-22 Mountain picker: filters removed, debt markers in previews (Adam)
- Removed the region and difficulty selectors, their state, filtering and the `region_all` and `difficulty_all` copy keys. Search, slot radios and cards remain. Spec 7C and contract v1.4 text updated.
- Picker preview is now an inline SVG with the person's own debts as markers (origin unnumbered, last debt at the summit) plus separate landmark dots. Zero-debt guards added to the hero and calc. Many debts: markers shrink above 12, numbers drop above 16. `?debts=N` prototype test hook.
- Checked 0, 1, 3, 8 and 24 debts at 1280 and 390 wide: marker counts match, no console errors, no collisions at 24 after shrinking; touch targets for individual markers overlap at 24 on phones, so the ordered milestone list is the way in.

## 2026-12-22 Mountain picker: all 20 mountains live, art actions, dense routes (Adam via ChatGPT)
- Staged the remaining 15 mountains (45 WebPs, 15 route files). All 20 have hero, far, thumb and geometry; catalog `assets` flags are true for each, so no mountain shows "Coming soon" now. Route landmark ids in every geometry file match the `milestones` ids in mountains.json.
- Adopted ChatGPT's revised `mountains.css` (search-only styles, `mountain-filter` selector and old image fallback removed). Retired the filter wording in the no-match copy.
- Animated climb now reads the trail from the drawn route, so a custom mountain no longer snaps back to Everest while the pen climbs.
- The Choose-your-mountain opener and the Milestones button now share one row attached to the artwork: on desktop 24px from the right and 16px from the bottom of the art, on phones directly under the art before the stats, wrapping at 320px.
- Dense routes: when neighbouring 44px marker targets would overlap, markers become visual only and the visible Milestones button opens the ordered list, so each debt stays reachable by touch and keyboard.
- Checked headless: all 20 mountains as the main climb load their hero and far art with no failed requests or page errors; the animated climb on Fuji stayed on the Fuji route for 31 distinct fill states (worst deviation 0.00px).

## 2026-12-22 Mountain picker: preview never empty, Cancel removed (Adam)
- The preview panel opens on the mountain already in the chosen slot (and follows the slot switch), so the "Select a mountain to preview" state no longer appears. The "Use this mountain" button reads "Current" and is disabled for it.
- Removed the Cancel link from the preview; the dialog keeps its normal close. Checked at 1280 and 390: first open shows Everest, Next climb shows K2, choosing Fuji shows Fuji with "Use this mountain".

## 2026-12-22 Custom peaks (Adam): add a mountain that is not in the 20
- Picker has "Add a custom peak". The person names the mountain and gives a country or region; a state (US) or province or territory (Canada) is required for those two countries. Steps with progress: verify the mountain and its most common route and stops, find a licensed reference photo on Wikimedia Commons, paint it in the house style, place the route on the finished art. The result is previewed with the person's own debts as markers; "Use for my main climb" saves it.
- Handled failures: mountain not found, no usable photo, rate limit, service off, network and upstream errors, image creation not enabled. For not found, no photo and upstream failures the person can upload their own photo (downscaled in the browser) and get the same painted result from their details. "Try another photo" cycles the next Commons candidate.
- Labels: every custom peak says "AI-generated illustration" and credits the photographer and license, or says it is based on the person's own upload. Route and stops are marked as suggestions.
- Stored on the device only (localStorage metadata, IndexedDB images); "Forget me" clears both. Custom peaks work in either slot, voice list and set tools, and the picker lists them first with a "Custom" badge and a Remove button.
- Server: `functions/api/mountains/custom.js` (identify, paint, route) uses the existing OPENAI_API_KEY. Limits are best effort in memory (identify 12 per hour per IP, paint 3 per day per IP and 80 per day overall, route 12 per day); `MOUNTAIN_GEN_DISABLED=1` turns painting off, `MOUNTAIN_GEN_PER_IP` and `MOUNTAIN_GEN_DAILY` override. The hard stop is the OpenAI project spend cap. The style prompt in `functions/_lib/mountain-style.js` is provisional, pending ChatGPT's recipe (R-041).
- Tested headless with the three endpoints mocked: validation, state requirement, progress, review, second photo, use, persistence after reload, not found then upload, no errors. NOT tested live: Wikimedia search, OpenAI image edit, vision route placement.

## 2026-12-22 Custom peaks: ChatGPT R-041 recipe applied
- Painting prompt now uses the R-041 banner framing (summit 51% across and 23% down the full canvas, continuous slope from 21% / 55%, quiet upper-left sky, pale haze at right, upper-left light, no flags or competing peak). Recipe saved at docs/dex/mountains-design/R-041-style-recipe.md.
- Hero fade is baked once over the last 130px to #F3F4F9. Thumb is a center crop of 1920x720 resized to 640x240. A far cutout (sky keyed out, soft sides, fade, 23% tint) is made from the same painting, so a custom peak in the second slot keeps its own silhouette.
- Route follows the recipe: 24 to 40 vertices in hero pixels, start inside x380-520 / y560-593, everything inside x330-1990, last point is the summit. When the placement fails the checks, a fallback path is used and labeled "Illustrative path" / "Ruta ilustrativa".
- Pending progress text color is #566579 (was #6B7A90, 4.36:1).
- Checked headless with stand-in art and mocked endpoints at 1280 and 390, custom peak in both slots. Real generated art has not been seen yet.

## 2026-12-22 Custom peaks behind a flag (Adam)
- The "Add a custom peak" button is hidden by default. Turn it on per browser with `?custompeak=1` on any page, off with `?custompeak=0`. Failures show a short code under the message so problems can be traced.

## 2026-12-22 Custom peaks: lookup and painting fixes (behind the flag)
- Photo lookup now tries the Wikipedia article's lead image first, then four Commons phrasings, with looser size, shape and license checks and word-based title filters. The lookup step is told to correct misspellings (for example Timanogos to Mount Timpanogos). Rejection counts are logged server side.
- Painting step: the reference file is now sent with a real file extension (the image API can refuse a file without one), and upstream failures return a short detail that the app shows as "Code: ..." under the message.
- Checked with the OpenAI, Wikipedia and Commons calls mocked in Node. Not checked against the real services.
- Photo lookup: descriptive User-Agent as Wikimedia asks, retries when it answers "too many requests", and a separate "photo library is busy, try again or upload your own" message instead of "no usable photo". Wikimedia throttled the cloud session's shared address, so the lookup could not be checked against real Timpanogos data here.

- 2026-12-23 /fdr/chatgpt: options comparison now matches shared public/dex/compare.js: bills question, "My recommendation" from recommend(), credit counseling as a fifth option, "Prefer a different path?" partner row (placeholder partner, no names).
- 2026-12-23 /fdr/chatgpt: program message now leads with the program's own bold figures; minimum-payment figures second, unbolded, labeled as without the program (Dennis feedback). Agent rules updated.
- 2026-12-23 /fdr/chatgpt: no Liv persona (assistant speaks as itself, recommendation is Freedom's); agent voice rule; singular-account wording in shared recommend().
- 2026-12-23 /fdr/chatgpt: honest-part items now come from dex/reality.js (own intro/close, 'us' replaced by Freedom Debt Relief) and the payday rule from dex/payday.js; imports versioned ?v=rel1222f.
- 2026-12-23 /fdr/chatgpt: live agent reads program facts from the shared core knowledge base (public/dex/core/knowledge.js); tests check the journey against core order rules and that sensitive fields never reach the agent.
- 2026-12-23 /fdr/chatgpt: assumes the assistant already knows the person (name, phone, email, address, DOB pre-filled to check) and has their bank accounts connected (budget and payday pre-filled from them, deposit account confirmed not linked). SSN still asked. Agent prompt updated.
- 2026-12-29 /fdr/chatgpt: Change control on answered cards (forms, debts, program). Pressing it rewinds to that step and replays forward; steps whose inputs did not change are skipped, changed ones are shown again, and the flow resumes where the person was. Auto-play pauses so the person drives.
- 2026-12-30 /fdr/chatgpt: Change-an-answer matched to the design studio's version (Change hook with data-edit and label, Save changes / Cancel, later-steps line, sign/payment re-ask notice, before/after monthly deposit notice). Assistant's own voice, no Liv.
- 2026-12-30 /fdr/chatgpt: Change now also has the Edit answer title, Answer updated confirmation, and Discard changes? / Keep editing prompt (Escape or Cancel after edits), focus returns to Change on cancel.
- 2026-12-30 /fdr/chatgpt: the debts card and its line now say what the person actually entered (was always $25,000). Live agent: replies are no longer cut off by an unescaped quote or the token limit (max_tokens 1000, cut replies end at the last full sentence).
- 2026-12-30 /fdr/chatgpt: Change keeps what was typed into the unanswered card (draft is remembered at rewind and put back when that step shows again).
- 2026-12-30 /fdr/chatgpt live agent: the browser retries once on a timeout, network error, 429 or 5xx before using the offline line (timeout 30s), logs the reason to the console and window.__agentErrors; the endpoint retries the model call up to 3 times (25s) and returns upstream_status on failure.
