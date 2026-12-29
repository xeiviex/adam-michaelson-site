# /fdr/test (usertesting.com build)

A frozen copy of the /fdr prototype made on 2026-12-29 for moderated and unmoderated usability studies.

- Files: `public/fdr/test/` (own `index.html`, `account/index.html`, and a full copy of the engine in `public/fdr/test/dex/`). Later changes to `/fdr`, `/dex` or the shared core do not reach it. To refresh it, copy `public/dex` again and re-apply the test-mode edits below.
- Test mode is `window.DEX.test = true` in the two html files. In the copied engine it: forces auto-play off everywhere (enrollment, home, account tour), skips the intro dialog, hides the prototype menu, play/pause pill, cursor and playback dialog with CSS, and ignores the test hooks (`auto`, `stage`, `deposit`, `depositsim`, `debts`).
- Nothing is pre-filled. The credit report is generated from the amount the tester typed (`foundFor` in `dex.js`), the linked-account digits and balance differ per tester, and no Jordan Rivera data is reachable. Tester entries stay in this tab's `sessionStorage` (key `fdr-test-session`, no SSN, birth date, ID answers or signature), so a refresh on the account page keeps their data; with nothing stored the account page returns to the start. Starting over at `/fdr/test/` clears it.
- Still server-side: the optional Liv voice mic (audio goes to OpenAI through `/api/liv/session`) and GA4 events with ids only. Clarity replay is off (`CLARITY_ENABLED = false`).
