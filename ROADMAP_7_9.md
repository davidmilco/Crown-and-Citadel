# Crown & Citadel — 7.9 Roadmap: War Academy 2.0 (Expanded Multi-Turn Puzzle Mode & Automated Solver/Verifier)

> [!NOTE]
> **Baseline:** Crown & Citadel **v7.8.5** ships 6 single-turn War Academy puzzles (`src/data/puzzles.ts`) inside a simple modal.
> **7.9 Focus:** Elevate War Academy into a **full standalone Puzzle Mode** with **30+ handcrafted tactical puzzles** across themed chapters, **multi-turn (1–3 turn) scripting**, **varied win objectives**, and an **automated Puzzle Authoring & Verification Harness** so every puzzle is mathematically proven solvable and deterministic.

---

## Phased 7.9 Implementation Plan

### Phase 7.9.1 — Multi-Turn Puzzle Engine & Objective Types (`src/engine/puzzleEngine.ts`, `src/data/puzzles.ts`)
- Expand `PuzzleObjective`: `rout`, `assassinate` (crosshair-marked VIP), `capture_citadel`, `escort_survive`, and `breach_gate`.
- Add deterministic `enemyTurnScripts` with safe fallbacks and 3-tier progressive hints (`hints: [string, string, string]`).

### Phase 7.9.2 — Declarative ASCII Puzzle Builder & Automated Verifier (`src/data/puzzleBuilder.ts`, `tests/puzzles.test.ts`)
- Compact ASCII-grid DSL so authoring a puzzle takes ~20 lines.
- Automated Vitest verifier simulates `solutionActions` + scripted enemy turns across 10 PRNG seeds, confirms waiting does not accidentally win, and verifies 100% EN / ES / PT-BR localization keys.

### Phase 7.9.3 — 30 Puzzles Across 5 Zero-Scroll Academy Wings
1. **Wing I — Foundations (6 × 1-Turn, `★`)**
2. **Wing II — Heroic Arts & Bonds (6 × 1–2 Turn, `★★`)**
3. **Wing III — Siege & Capture (6 × 2–3 Turn, `★★`)**
4. **Wing IV — Combined Arms: Sky & Sea (6 × 2–3 Turn, `★★★`)**
5. **Wing V — Grandmaster Trials (6 × 2–3 Turn, `★★★`)**

### Phase 7.9.4 — Dedicated War Academy Screen, In-Battle Puzzle HUD & i18n
- Full standalone **War Academy Screen** (`src/ui/WarAcademyScreen.tsx`) with 5 zero-scroll wing tabs, difficulty stars, par-turn medals, and in-battle Puzzle HUD (`Turn X / maxTurns`, Objective badge, instant `↺ Reset`, `↩ Undo`, tiered `💡 Hint`).

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **7.9.1** | Multi-Turn Puzzle Engine, Objective Types & Scripted Enemy Turns | ✅ Complete |
| **7.9.2** | Declarative ASCII Puzzle Builder & Automated Verifier Harness | ✅ Complete |
| **7.9.3** | 30 Puzzles Across 5 Academy Wings (1–3 Turns) | ✅ Complete |
| **7.9.4** | Standalone War Academy Screen, In-Battle Puzzle HUD & i18n | ✅ Complete |
