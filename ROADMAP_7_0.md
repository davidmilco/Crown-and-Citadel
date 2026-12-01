# Crown & Citadel — 7.0 Roadmap: Visual Spectacle, Juice, Smart AI & Map Forge

> [!NOTE]
> **Baseline:** Crown & Citadel 6.0 delivers Signature Hero Powers, In-Battle Unit Veterancy, Positional Crits, Desktop Right-Click & Touch Long-Press ergonomics, 6 Vitest-proven War Academy Puzzle Trials, and public-release documentation/packaging.
> **7.0 Focus:** Elevate **animated spectacle, tactile game-feel ("juice"), intuitive healing UX, and v6.0-aware Fair AI.** *(Outer-game creator & endless modes moved to `ROADMAP_8_0.md`.)*

---

## Core Architectural Guardrails
1. **Strict Pure Engine Boundary:** `src/engine/` remains 100% deterministic and free of DOM/React/Audio imports; all AI scoring and custom map serialization stay Vitest-covered.
2. **Fair AI Guarantee:** Smarter AI evaluates Crits, Veterans, and Signature Hero Powers using the exact same rules and vision as the human player—zero resource or vision cheating.
3. **Four-Sister Parity:** All visual upgrades, cutscene callouts, and AI behaviors preserve strict parity across Wren, Percy, Mona, and Tilly.
4. **60fps Performance & Zero-Scroll Discipline:** Weather particles, sprite animations, and the Map Forge editor stay silky-smooth on desktop and tablet/mobile viewports.

---

## Phased 7.0 Implementation Plan

### Phase 7.1 — Animated Split-Screen Combat Cutscenes & Live Weather FX
- **Upgraded Combat Cutscene Diorama (`src/ui/CombatCutsceneOverlay.tsx`, `src/index.css`):**
  - Replace static clash presentation with crisp **charge-in / volley / arcane beam / dragon flame** animations, impact flash & recoil, and dramatic **`⚡ CHARGE CRIT!` / `★ VETERAN` / `☠ KO!`** banner callouts.
  - Pass crit label & veteran flags from `gameStore.ts` into `CombatClash` so every big strike gets its moment to shine.
- **Live Battlefield Weather Overlays (`src/renderer/particles.ts`, `src/renderer/pixelRenderer.ts`):**
  - Render atmospheric weather directly over the battlefield when War Room Weather modifiers are active:
    - **Heavy Rain:** angled falling rain streaks + subtle cool overcast tint.
    - **Stormy Seas:** sweeping sea-spray wind gusts & dark storm mist.
    - **Alpine Gale:** fast horizontal snow/wind ribbons across the map.

### Phase 7.2 — Living Sprites, Screen-Shake & Tactile Audio Juice
- **Living Battlefield Sprites (`src/renderer/pixelRenderer.ts`):**
  - **Water wake ripples** trailing gently beneath naval ships (`Longship`, `War Galley`, `Galleon`, `Sea Serpent`).
  - **Smoother wingbeat & shadow pulse** on airborne units (`Pegasus Skiff`, `Gryphon Riders`, `Wind Drakes`, `Dragon`, `Percy`).
  - *(Keep crisp left/right army facing at rest for instant Advance Wars–style friend-vs-foe readability.)*
- **Impact Micro Screen-Shake (`src/renderer/pixelRenderer.ts`, `src/store/gameStore.ts`):**
  - Crisp 180–260ms damped 2–4px canvas micro-shake on **Crits**, **Unit KOs**, **Castle Gate breaches**, and **Hero Power shockwaves**.
- **Tactile UI & Combat SFX (`src/audio/sfx.ts`, `src/store/gameStore.ts`):**
  - Distinct **Crit chime/crunch (`⚡`)** on positional crits.
  - Soft **unit select / tile confirm tick** and subtle **turn-start brass horn cue** when your turn begins.

### Phase 7.3 — v6.0-Aware Fair AI
- **Positional Crit & Veterancy Awareness (`src/ai/tacticalAI.ts`, `src/ai/evaluate.ts`):**
  - Score candidate attack tiles with `getPositionalCrit` bonus weight so the Fair CPU actively sets up **Charge 4+**, **Phalanx**, **High Ground**, and **Flank Dive** strikes.
  - Add defensive preservation & Sun Cleric heal priority for **★ Veteran** units.
- **Smart Signature Hero Power Timing (`src/ai/tacticalAI.ts`):**
  - AoE Heroes (**Mona, Percy, Vespera, Malakor**) score enemy density within 3 tiles before activating so they don't waste AoE powers on an empty field.
  - Breakthrough Hero (**Tilly**) prioritizes activating *Twin Thunder* when a KO or Castle Gate breach is within reach.
- **Deterministic AI Tests (`tests/phase7.test.ts`):**
  - Verify Fair CPU chooses Crit tiles over non-Crit tiles and triggers AoE/Breakthrough powers at high-value moments.

### Moved to 8.0 (`ROADMAP_8_0.md`)
- **Map Forge (Custom Battlefield Editor & Shareable Map Codes)** — grouped with other outer-game & endless replayability modes in **v8.0**.

---

## Verification Checklist (Per Phase)
- [x] `npm run typecheck` — zero TypeScript errors
- [x] `npm test` — all 52 Vitest tests passing
- [x] `npm run build` — clean production bundle for GitHub Pages

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **7.1** | Animated Split-Screen Combat Cutscenes & Live Weather FX | ✅ Done |
| **7.2** | Intuitive Healing, Living Sprites (Wakes & Wingbeats), Screen-Shake & Tactile SFX | ✅ Done |
| **7.3** | v6.0-Aware Fair AI (Difficulty-Gated Crits, Veterans & Signature Power Timing) | ✅ Done |
