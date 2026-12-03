# Crown & Citadel — 7.7 Roadmap: Multi-Language Localization (EN / ES / PT-BR)

> [!NOTE]
> **Baseline:** Crown & Citadel **v7.6.0** delivers 30 story missions, 5 Secret Missions with permanent Sister Masteries, Automatic 1-Turn Hero Respawn, 6 War Academy Puzzles, 4-tier Fair AI, and the finalized 3× HD-2D + Cutscene Pixel-Snap visual craft.
> **7.7 Focus:** Introduce full multi-language support for **English (`en`)**, **Neutral Latin American Spanish (`es`)**, and **Brazilian Portuguese (`pt-BR`)**, with a clean, extensible `src/i18n/` architecture so additional languages can be added effortlessly in the future.

---

## Core Design Principles
1. **Zero Heavy Dependencies & Type-Safe:** Lightweight custom `src/i18n/` module (`LanguageId = 'en' | 'es' | 'pt'`) with TypeScript key safety, string interpolation (`{gold}`, `{turns}`, `{hero}`), and automatic English fallback so no untranslated raw key ever leaks into the UI.
2. **Instant Live Switching & Auto-Detect:** Persisted in `localStorage`, auto-detected from `navigator.language` on first visit, and switchable live at any time via a crisp **`🌐 EN / ES / PT`** selector on the Title Screen and in the Battle HUD without reloading.
3. **Proper-Noun Consistency:** Keep the game title **Crown & Citadel** and proper character/realm names (*Wren, Percy, Mona, Tilly, Solaria, Ironhold, Malakor, Garrick, Vespera, Kael*) consistent across languages, while translating titles (*High Regent* → *Alto Regente*), unit classes, terrain, abilities, relics, UI chrome, and all story dialogue into natural medieval high-fantasy prose.
4. **Zero-Scroll UI Discipline:** Verify Spanish & Portuguese strings (which run ~15–20% longer than English) fit cleanly inside buttons, HUD pills, Combat Forecasts, and modals without overflowing or breaking layout.

---

## Phased 7.7 Implementation Plan

### Phase 7.7.1 — i18n Core Architecture & Live Language Switcher
- Create `src/i18n/index.ts` (`LanguageId`, `t(key, vars?)`, `getLanguage()`, `setLanguage()`, React hook `useI18n()` / Zustand integration) with `localStorage` persistence and browser-locale auto-detection (`es*` → `es`, `pt*` → `pt`, default `en`).
- Add a sleek **`🌐 EN | ES | PT`** language selector pill to the **Title Screen** top-right chrome (next to Profile & Music) and inside the **Battle Top Bar / Menu**.
- Add Vitest coverage (`tests/i18n.test.ts`) verifying key parity across `en`, `es`, and `pt`, interpolation, and English fallback behavior.

### Phase 7.7.2 — Full Gameplay UI, Mechanics & Tactical Data Localization
- Localize all core UI screens and modals:
  - Title Screen, Credits, Profile selector, Realm/World Map chrome, War Room modifiers, Recruitment Modal, Combat Forecast, Battlefield Inspector, Victory/Defeat screens, Controls & Crits modal, Codex chrome, and Trophy Room.
- Localize all tactical game data with helper getters (`getUnitName`, `getTerrainName`, `getHeroTitle`, `getRelicName`, `getMasteryText`, etc.):
  - All **16 Army Units**, **8 Heroes & Signature Hero Powers**, **Sisterhood Pair Bonds**, **5 Sister Masteries**, **8 Royal Armory Relics**, **19 Terrain Types**, **Weather & Crits**, and the **Interactive Tutorial** (`src/data/tutorial.ts`).

### Phase 7.7.3 — Campaign Missions, Secret Missions & War Academy Puzzles
- Localize all **30 main story missions + 5 Secret Missions** across:
  - `act1Starter.ts`, `vanguardCampaign.ts`, `bulwarkCampaign.ts`, and `epilogue.ts` (mission titles, subtitles, objectives, intro/victory dialogues, mid-battle triggers, secret clues, and Mastery Coach tips).
- Localize all **6 War Academy Puzzle Trials** (`src/data/puzzles.ts` — titles, tactical briefs, and collapsible hints).

### Phase 7.7.4 — Deep Narrative Archive & Layout Verification
- Localize the full narrative archive:
  - All **31 World & Theater March Interludes** (`src/data/campaign/interludes.ts`).
  - All **Campfire Support Conversations** (`src/data/supports.ts`).
  - All **16/16 Hero Clash Banter** lines (`src/data/campaign/banter.ts`).
- Audit button widths, HUD pills, and dialogue boxes in both **Spanish** and **Portuguese** to guarantee zero text clipping or unwanted scrollbars, then run full `typecheck` + `vitest` + `vite build`.

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **7.7.1** | i18n Core Architecture, Persistence & Live `EN / ES / PT` Switcher | ✅ Done |
| **7.7.2** | Full Gameplay UI, Units, Heroes, Powers, Relics, Masteries & Tutorial | ✅ Done |
| **7.7.3** | All 30 Campaign Missions + 5 Secret Missions + 6 War Academy Puzzles | ✅ Done |
| **7.7.4** | Deep Narrative Archive (Interludes, Supports, Banter) & Layout Audit | ✅ Done |
