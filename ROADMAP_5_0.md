# Crown & Citadel — 5.0 Roadmap: Visuals & Gameplay Polish

> [!NOTE]
> **Baseline:** Crown & Citadel 4.0 completes the connected campaign narrative, Theater/World Map March Interludes, and animated dot-by-dot mission reveals.
> **5.0 Focus:** Elevate **in-battle feel, tactical clarity, visual craft, campaign depth, and skirmish replayability**—keeping every phase squarely focused on making the game look and play better.

---

## Core Architectural Guardrails
1. **Strict Pure Engine Boundary:** `src/engine/` remains free of DOM/React/Audio imports; all new mechanics stay deterministic and Vitest-covered.
2. **Fair AI Guarantee:** The CPU never cheats on gold, vision, or combat math (including under optional Fog of War or Weather modifiers).
3. **Four-Sister Parity:** Wren, Percy, Mona, and Tilly continue to share equal spotlight, polish, and tactical power.
4. **Zero-Scroll UI Discipline:** All HUD upgrades, modals, and briefings stay compact on desktop and mobile viewports.

---

## Explicitly Deferred to 6.0 (Public Web Release & Packaging)
- Hiding **🛠 Dev** behind a non-obvious shortcut (kept accessible while actively tuning 4.0 gameplay & visuals)
- Public repo/packaging chrome: root `README`, `LICENSE`, `CHANGELOG`, Credits modal, Privacy notice
- Storage-error & import-diagnostics hardening (IndexedDB failure banners, granular JSON import errors)
- PWA 192/512 PNG icons, offline Service Worker shell, notch safe-area insets, boot splash, and formal a11y pass
- Online multiplayer / netcode and Map Forge editor

---

## Phased 5.0 Implementation Plan

### Phase 5.1 — Battle Feel, Pacing & Balance
- **Enemy Turn Replay Pacing (`src/store/gameStore.ts`):**
  - Slow enemy unit movement slightly and add a clean, readable beat between an enemy's **move → attack** (and between consecutive enemy actions) so players can effortlessly follow what the CPU did without the turn dragging.
- **Valor / Hero Power Accumulation Rebalance (`src/engine/combat.ts`, `src/engine/reducer.ts`, `src/engine/heroes.ts`):**
  - Tamp down Valor gain from combat, kills, captures, and heals so Hero Powers charge roughly every **3–4 turns** instead of every 1–2 turns—making each activation (and 2× Sister Resonance) feel like a true earned trump card rather than an always-on default.
- **Pre-Action Undo Move (`src/store/gameStore.ts`, `src/App.tsx`):**
  - Allow undoing a unit's move before committing an attack, capture, heal, load/unload, or wait—classic *Wargroove / Fire Emblem* quality-of-life.
- **Dedicated Defeat Screen (`src/ui/VictoryRankModal.tsx`):**
  - Give defeat its own dramatic medieval framing, a brief tactical tip, and clear **Retry Mission** / **Return to Map** buttons rather than a flipped victory modal.
- **Sharper Combat Forecast & Turn Banners (`src/ui/BattleHud.tsx`, `src/renderer/pixelRenderer.ts`):**
  - Make damage preview, counterattack warning, lethal `KO!` indicator, and terrain defense stars immediately scannable when targeting.
  - Polish turn-transition banners (`SOLARIA TURN` / `IRONHOLD TURN`) for crisp pacing.

### Phase 5.2 — Visual Craft Pass II (Map, Units, Heroes & Portraits)
- **World Map Pin Cohesion (`src/ui/RealmMapScreen.tsx`, `src/index.css`):**
  - Bring the Continental World Map region pins into the same aged-parchment & antique-brass cartography style as the new Theater Map banners and scrolls.
- **Battlefield Action FX & Unit Feedback (`src/renderer/pixelRenderer.ts`, `src/renderer/particles.ts`):**
  - Distinct animated **projectiles & combat trails** on the map (arrows, ballista bolts, trebuchet boulders, arcane bolts, dragon flame cones, radiant heal rings).
  - Crisp **capture progress pop** and **supply cache gold burst** feedback on-tile.
- **Hero & Portrait Refinement:**
  - Fine-tune any individual Hero sprite silhouettes, unit proportions, or illustrated portraits (`public/portraits/`) that stand out during playtesting.

### Phase 5.3 — Epilogue & Campaign Gameplay Depth
- **Epilogue Mission Beats (`src/data/campaign/epilogue.ts`):**
  - Give all 5 Epilogue missions unique intro battle logs and **at least one mid-battle story/reinforcement trigger beat** so they feel like bespoke post-game set pieces.
- **Banter Gaps (`src/data/campaign/banter.ts`):**
  - Fill missing Hero clash banter pairs encountered in late-game & Epilogue matchups.

### Phase 5.4 — War Room Replayability & Navigation
- **Optional Skirmish Modifiers (`src/ui/WarRoomModal.tsx`, `src/engine/`):**
  - Add clean, optional War Room match modifiers:
    - **Starting Gold** (Standard / Rich / Blitz)
    - **Battlefield Weather** (Clear / Stormy Seas / Heavy Rain / Alpine Gale with light tactical effects)
    - **Fog of War** (optional vision-range toggle, honored fairly by the CPU)
- **Clean Mission Navigation (`src/App.tsx`, `src/ui/RealmMapScreen.tsx`):**
  - Add **Restart Mission** in the battle menu and a clean **Return to Title** path from Realm Map / Battle.

### Phase 5.5 — Audio & Atmosphere Finishing Touches
- **Persisted Audio Settings (`src/audio/bgm.ts`, `src/store/persistence.ts`):**
  - Remember BGM/SFX mute state and volume level across browser sessions.
- **Hub & Fanfare Polish (`src/audio/bgm.ts`):**
  - Support a dedicated **Realm Map** hub track and distinct **Victory / Defeat** fanfare cues.

---

## Verification Checklist (Per Phase)
- [ ] `npm run typecheck` — zero TypeScript errors
- [ ] `npm test` — all Vitest suites passing (plus new tests for Undo Move & War Room modifiers)
- [ ] `npm run build` — clean production bundle for GitHub Pages
- [ ] Visual & gameplay playtest on desktop + mobile viewports

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **5.1** | Battle Feel, Pacing & Balance (Enemy Turn Pacing, Valor Rebalance, Undo Move, Defeat Screen, Forecast Polish) | ✅ Done |
| **5.2** | Visual Craft Pass II (World Map Pins, Action Projectiles/FX, Hero/Portrait Polish) | 🔄 Next |
| **5.3** | Epilogue & Campaign Depth (Mission Triggers & Banter Gaps) | 🔄 Planned |
| **5.4** | War Room Replayability & Navigation (Modifiers, Restart, Quit to Title) | 🔄 Planned |
| **5.5** | Audio & Atmosphere Finishing Touches (Persisted Prefs, Hub & Fanfares) | 🔄 Planned |
