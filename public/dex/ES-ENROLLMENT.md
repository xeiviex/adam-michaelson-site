# Spanish on the enrollment flow (?lang=es)

- Turn on with `?lang=es` on /fdr, /achieve1 or /achieve/mobile (remembered for the tab; the EN/ES switch in the top bar flips it and restarts the flow).
- Wording lives in `es-enroll-dict.js`. Key = English text with every number or amount replaced by `{n}`; value = Spanish with `{n}` in the same order.
- Missing entries stay English. Add `?esdebug=1` to list them in the browser console (`[es-missing]`).
- Typed lines are translated inside `typeInto` (dom.js); everything else by the walker in `es-enroll.js`.
- First pass of short UI strings is Claude's draft. Long explanatory and legal text is intentionally not translated until approved Spanish exists.
- Full English key list: /mnt/project-files/design-studio/spanish-enrollment/en-strings.json
