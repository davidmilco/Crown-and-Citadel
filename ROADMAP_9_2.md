# Crown & Citadel — 9.2 Roadmap: Wider Audience Polish (i18n, Accessibility & Load-Time)

> [!NOTE]
> **Baseline:** Crown & Citadel **v7.9.0** already localizes structured UI dictionaries, missions, and narrative dialogue across **EN / ES / PT-BR**, and ships a passing Vitest engine suite plus a successful production build.
> **9.2 Focus:** Finish localization where players still see English hardcodes, add a real accessibility settings surface, cut first-load weight (JS chunk + music), and add a thin browser smoke layer — without replacing the deterministic engine tests.

---

## Core Design Principles
1. **Parity Over Partial:** Incomplete ES/PT on Codex / War Room / battle chrome feels worse than none — finish adoption with automated key parity.
2. **Settings Players Can Find:** Accessibility is a first-class Settings section, not scattered hidden flags.
3. **Fast First Impression:** GitHub Pages cold load should not haul every music track and the entire hub UI up front.
4. **Smoke, Don't Duplicate:** Browser smoke tests guard menu→battle boots; Vitest remains the source of truth for rules and AI.

---

## Phased 9.2 Implementation Plan

### Phase 9.2.1 — Complete i18n Adoption (`src/i18n/`, Codex / War Room / battle UI)
- Inventory remaining hardcoded English strings in:
  - Codex unit / hero / terrain descriptions and labels (`src/ui/CodexModal.tsx`, content defs under `src/data/`)
  - War Room setup copy (`src/ui/WarRoomModal.tsx`)
  - Battle chrome, inspector, and related overlays still rendering raw English from definitions
- Move strings into typed i18n dictionaries under `src/i18n/` with live switcher support.
- Extend `tests/i18n.test.ts` so EN / ES / PT-BR key parity covers the newly migrated surfaces (not only campaign/dialogue).
- Keep speaker/mission dialogue paths that already pass parity tests unchanged unless a bug is found.

### Phase 9.2.2 — Accessibility Settings (`src/ui/SettingsModal.tsx`, CSS, `src/renderer/`)
- Add an **Accessibility** section to Settings (title + in-battle):
  - **Reduced motion:** damp or disable cutscene shake, weather particle intensity, and non-essential camera juice
  - **Colorblind-safe tints:** alternate faction / threat / move-range palettes that remain readable on canvas overlays
  - **Larger UI text:** scale hub and battle HUD typography via CSS variables
  - **High-contrast overlays:** stronger selection, path, and danger-zone contrast
- Persist preferences beside existing audio/language prefs (`localStorage` and/or profile prefs — match current settings persistence patterns).
- Document that the canvas battlefield cannot be fully semantic for screen readers; focus on visual and motion aids that help the most players.

### Phase 9.2.3 — Load-Time & Bundle Health (`vite` config, audio pipeline, heavy UI)
- Address the production Vite warning on the ~**1.08 MB** main JS chunk:
  - Code-split heavy hub surfaces (Codex, Realm Map, credits/dev-only Sprite Lab) via dynamic `import()`
  - Keep the battle-critical path lean
- **Lazy-load music by scene:** do not eagerly bundle every MP3/OGG into the critical path; load Title / battle / theater tracks on demand (several tracks are multi-MB).
- Compress or re-encode the largest audio assets where quality allows (notably the ~10.5 MB winter battle track).
- Re-run `npm run build` and confirm chunk/audio strategy improves cold-load characteristics on GitHub Pages (`base: './'`).

### Phase 9.2.4 — Thin Browser Smoke Tests
- Add a minimal Playwright (or equivalent) smoke suite covering:
  1. Title screen boots
  2. Campaign / Realm Map entry path reaches a mission launch surface
  3. War Room can start a skirmish boot
  4. One War Academy puzzle loads and accepts a legal interaction / solve path
- Wire an `npm` script; keep tests few and stable — no full visual regression farm in 9.2.
- Engine / AI / puzzle solvability remain in Vitest (`npm test`).
- Run `npm run typecheck`, `npm test`, smoke suite, and `npm run build`.

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **9.2.1** | Complete Codex / War Room / Battle Chrome i18n + Parity Tests | ✅ Complete |
| **9.2.2** | Accessibility Settings: Motion, Color, Text, Contrast | 🔄 Planned |
| **9.2.3** | Load-Time: Code-Split UI, Lazy Audio, Compress Tracks | 🔄 Planned |
| **9.2.4** | Thin Playwright (or Equivalent) Menu→Battle Smoke Tests | 🔄 Planned |
