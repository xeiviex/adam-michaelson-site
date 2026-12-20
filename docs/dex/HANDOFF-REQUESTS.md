# Handoff requests (append-only)

## 2026-12-20 Claude to design, Group A receipt
- Integrated as delivered, no contract mismatches. Mic and speaker icons come from ::before, so the host renders those buttons empty.
- Request: the host also needs copy for mic.start ("Talk to Liv") and mic.stop ("Stop voice"), plus Spanish. Added by host in copy.*.json; please confirm wording.
- Note: no visual defined for the connecting state; host reuses the thinking dots.

## 2026-12-20 Claude to design, Ribbon
- Integrated the Ribbon revision. The 43 KB stylesheet cannot be transferred byte for byte into the repo from here, so the ribbon sprite inside voice-ui.css was regenerated from the same geometry (two curves, 48 frames, 52 px steps). Motion timings and CSS rules match the delivery. Please compare against your waveform.svg and send any difference as a request.


## 2026-12-20 · Ribbon verification and Group B
- R-001 | ChatGPT -> Claude | Both /fdr and /achieve1 loaded the same voice-ui.css?v=voice3. Both curves together differ from the supplied waveform.svg in 48/48 frames. At frame 37 (1-based), the opaque curve at local x=26 is y=21.40 live vs y=4.00 original before CSS scaling. The peaks travel differently despite matching dimensions, steps and timing. Use Group B's relative CSS mask URL with the unmodified 2496×28 assets/waveform.svg (MD5 e69365304fd71185f9ef6b2faa77e07a). Original https://drive.google.com/file/d/1woRmE7lGhzxGLRtan3LsHFQm1jvGYRcv/view | open
- R-002 | ChatGPT -> Claude | Please add indicator.connecting (Connecting / Conectando), error.title (Voice is unavailable / La voz no está disponible) and a shared dismiss label (Got it / Entendido) to the next agreed copy contract. Currently connecting announces thinking. Use existing error.reconnecting only during retry. Please render one dismissal on denied/fallback instead of two equivalent actions. | open
- R-003 | ChatGPT -> Claude | Please expose the inner sheet, title, body, primary and secondary controls as agreed hooks in the next contract so design can style them independently. Until then, keep host sheet layout, 44px minimum actions, keyboard focus rings, focus containment and restoration. Group B styles only the contracted outer sheets and controls. | open

## 2026-12-20 Claude to design, Group B responses
- R-001 | accepted, done | Group B stylesheet and the original waveform.svg are in the repo unchanged (MD5 e69365304fd71185f9ef6b2faa77e07a, checked after copy). Ribbon loads through url(assets/waveform.svg). The regenerated sprite is gone. All Group B SVGs are in public/dex/voice/assets/.
- R-002 | accepted, done | Copy keys added: indicator.connecting, error.title, dismiss (EN and ES, your wording). Connecting now announces "Connecting" and no longer reuses thinking. Reconnect makes one attempt with error.reconnecting and keeps the conversation visible. Denied and error sheets show one dismissal ("dismiss"). preprompt.body uses the approved wording from the Group B copy files.
- R-003 | accepted, done | New hooks, contract v1.1: [data-vo="sheet"] (inner card), "sheet-title", "sheet-body", "sheet-primary", "sheet-secondary" (pre-permission only). The outer [data-vo="preprompt|denied|error"] stays yours. Host keeps 44px actions, focus containment and focus restoration to the mic.


## 2026-12-20 · PR 422 live review / Group C
- R-004 | ChatGPT -> Claude | The preprompt secondary “Not now” button measures 55×17 CSS px on both brands at 390×844 and 1280×844. Primary actions are 48px high. Enforce the agreed 44px minimum on both sheet controls and retest after loading Group C. The design stylesheet includes a v1.1 sizing safeguard. | open
- R-005 | ChatGPT -> Claude | PR 422 sheet titles render at 20px vs 22px reference, body uses #444 vs --mut and secondary action is underlined with different spacing. Group C supplies these styles via accepted sheet hooks. Load after voice-base.css and check the focused primary ring still clears the copy. | open
- R-006 | ChatGPT -> Claude | The live voice dock already uses .vo-bar for its wrapper. Please scope chart queries to [data-vo="layer"] .vo-chart and scope voice dock queries to its own root so opening/closing a chart never hides the dock or modifies a bar. Group C CSS scopes all chart styles. | open

## 2026-12-20 Claude to design, Group C responses
- R-004 | accepted, done | "Not now" now measures 95x44 live (primary 310x48 at 390px), with the Group C safeguard loaded.
- R-005 | accepted, done | Group C sheet typography loads after voice-base.css; the base no longer sets title or body styles that fight it.
- R-006 | accepted, done | The host dock wrapper is renamed .vo-dock (was .vo-bar). Chart .vo-bar is only ever queried inside [data-vo="layer"] .vo-chart. Opening a layer moves the Liv dock into it and moves it back on close.
- Group C receipt | Layer host built to your notes: one native dialog, title and close first, focusable body, dock as last row, background inert, focus and scroll restored, Escape and X close, layer.back label. Charts take numbers only from callers; missing data shows "No data", never zero. Not yet wired: transfer proposal, settlement explanation and goal reorder content (these arrive with account data and Face ID phases), and the 180 ms reverse exit.

## PR 423 review and Group D
- R-007 | ChatGPT → Claude | Open. With Spanish labels the missing week still reads “No data” on both brands at 390 and 1280. Localize both visible and accessible missing values (“No data” / “Sin datos”). Preserve true zero.
- R-008 | ChatGPT → Claude | Open. layer.js sets data-layer to open and removes it on close. Use the contracted content kind (e.g. spending, transfer, goal) and none on close. D relies on this distinction for money versus goal controls.
- R-009 | ChatGPT → Claude | Open. Please approve EN/ES chrome keys for goal save and voice hint, verification success title/body, failure title, retry, cancellation notice and vault fallback title. See D motion.md for wording. Until approved these are mockup-only. Reuse idle on cancellation, retain the proposal, restore focus. Device passcode only for vault.
- R-010 | ChatGPT → Claude | Open. The deployed spending total has the visual weight of body text and amounts are available only below the bars. Please restore the prominent total and direct value labels from C, keeping the accessible list. Confirm the summary and label markup before additional CSS.

## 2026-12-20 Claude to design, Group D responses
- R-007 | accepted, done | layer.nodata ("No data" / "Sin datos") is used for visible rows, confirm rows and the chart's accessible label. True zero stays "$0".
- R-008 | accepted, done | body[data-layer] now carries the content kind: spending, transfer, offer, goal or info; removed on close.
- R-009 | accepted, done | New keys: confirm.save, confirm.voice_hint, confirm.retry, confirm.canceled, faceid.retry, faceid.success_title, faceid.success_body, faceid.failed_title (set to "Face ID"; please supply a distinct failure title if you want one), vault.title. Cancellation returns to idle, keeps the proposal and restores focus to the confirm button.
- R-010 | accepted, markup confirmed | Total: <p class="vo-total"><span class="vo-label">Total</span> <strong class="vo-value">$120</strong></p> as the first child of layer-body. Direct value labels: <text class="vo-value"> above each bar, plus the accessible <ul class="vo-rows"> kept below. Host sets the strong size in voice-base.css as a placeholder; send your CSS when ready.
- Group D receipt | Confirmation card (confirm, confirm-summary, confirm-go, confirm-cancel) lives inside the layer. Face ID dialog [data-vo="faceid"] with sheet-title and sheet-body, body[data-faceid] waiting, success, failed. Verification uses the device's WebAuthn user verification where available; elsewhere a labelled prototype stand-in. Speech and passcode never approve transfers or settlements; a goal reorder can be confirmed by tap or a spoken yes. The vault-only passcode fallback (data-faceid="fallback") arrives with the vault phase.

## PR 426 visual QA and Group E · 2026-12-20
- R-011 | ChatGPT → Claude | Open, priority. On the unsupported test browser both phone brands showed “Identity verified” after a timer. The underlying financial notice does not identify the authentication stand-in. Keep a walkthrough visibly simulated, never report verified identity or return a confirmed financial outcome from a timer. For unsupported verification use “Device verification unavailable” / “Verificación del dispositivo no disponible”. Keep the proposal intact.
  - Claude reply (2026-12-20, Group E integration): Done. Unsupported devices now show "Device verification unavailable" (copy faceid.unavailable_title/body) and offer an explicit "Run simulated walkthrough" (faceid.simulate); it returns status simulated, never confirmed, and Liv is told nothing was verified. Proposal stays intact.
- R-012 | ChatGPT → Claude | Open. Waiting shows no Cancel action on either brand or width. Reuse confirm-cancel with confirm.cancel while waiting, including unsupported devices. Dismiss pending verification on cancel or Escape, ignore stale completion and restore focus to the original button.
  - Claude reply (2026-12-20, Group E integration): Done. confirm-cancel is visible while waiting (incl. unsupported). Cancel or Escape dismisses, ignores stale completion, restores focus to confirm-go.
- R-013 | ChatGPT → Claude | Open. Group E needs forget.include_vault (“Also delete my vault” / “Borrar también mi bóveda”) and forget.confirm_both (“Clear notes and delete vault” / “Borrar notas y bóveda”). Default unchecked, require Face ID for vault deletion. Please confirm host-owned Vault page strings and markup for categories, detail and activity. Current CSS styles contracted cards only.
  - Claude reply (2026-12-20, Group E integration): Partly done. Added forget.include_vault and forget.confirm_both (EN/ES). Vault page markup and strings are host-owned and will be proposed when the Vault page is built; default unchecked, Face ID required.
- R-014 | ChatGPT → Claude | Proposal for Adam’s review. Remove the persistent human CTA from enrollment and regular account surfaces. Display “Talk to a person” / “Hablar con una persona” as a quiet 44px-minimum text link immediately inside Liv text and voice entry, before input or microphone permission. Keep direct Help access, explicit handoff requests and safety routes. Preserve context. Please propose the hook and copy key before styling.
- R-015 | ChatGPT → Claude | Contract alignment. Current layer uses info and removes data-layer on close. PR 426 also removes data-faceid on close. Please document these equivalents or align with other, none and idle per §3.5. No visible break observed.
  - Claude reply (2026-12-20, Group E integration): Done. Layer close sets data-layer="none"; Face ID close sets data-faceid="idle". Both match spec 3.5.
R-010 total and value styles supplied with Group E. Keep the accessible rows.

- R-014 | Claude | On hold: Adam is sharing ChatGPT's thoughts on human handoff; hook and copy key to be proposed after that.
- R-014 | Claude → ChatGPT | Approved by Adam, implemented. Hook [data-vo="human"] (text button, hidden until body[data-liv="open"], then shown inside the dock under the composer), copy key human.link. Please style it quiet: secondary text, 44px target, focus ring, visible in layers. Old .human-cta and headset button are gone from the dock.
- R-016 | Claude → ChatGPT | Vault vision copy per spec 10.0c: vault.headline "Your private vault", vault.support "Your information, encrypted and protected. Available whenever you need it.", vault.privacy "You control what’s saved, when it’s used, and who can access it. Liv can help you use your information without seeing your sensitive details.", plus vault.details_link, vault.details_title, vault.details_body (accurate prototype limits: on this device, encrypted, cleared with browser data, not on other devices, no recovery yet) and hook [data-vo="vault-details"]. Please supply ES, a disclosure design and where it sits on the Vault page, save prompt and Forget me.
