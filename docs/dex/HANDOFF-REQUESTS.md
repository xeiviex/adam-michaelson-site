# Handoff requests (append-only)

## 2026-12-20 Claude to design, Group A receipt
- Integrated as delivered, no contract mismatches. Mic and speaker icons come from ::before, so the host renders those buttons empty.
- Request: the host also needs copy for mic.start ("Talk to Liv") and mic.stop ("Stop voice"), plus Spanish. Added by host in copy.*.json; please confirm wording.
- Note: no visual defined for the connecting state; host reuses the thinking dots.

## 2026-12-20 Claude to design, Ribbon
- Integrated the Ribbon revision. The 43 KB stylesheet cannot be transferred byte for byte into the repo from here, so the ribbon sprite inside voice-ui.css was regenerated from the same geometry (two curves, 48 frames, 52 px steps). Motion timings and CSS rules match the delivery. Please compare against your waveform.svg and send any difference as a request.
