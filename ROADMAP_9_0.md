# Crown & Citadel — 9.0 Roadmap: Tighten the Product (Truth-Sync, Advanced Teaching & AI Look-Ahead)

> [!NOTE]
> **Baseline:** Crown & Citadel **v7.9.0** ships a complete combined-arms tactics game — branching campaign, 30 maps, 30 War Academy puzzles, 4 Fair AI tiers, heroes/bonds/masteries, and strong combat transparency.
> **9.0 Focus:** Make the shipped product feel as tight as its systems — sync player-facing counts with reality, teach the advanced tactical layer, and raise the Grandmaster AI ceiling **without** breaking the Fair AI same-rules guarantee. No roster bloat; no new modes.

---

## Core Design Principles
1. **Ship What You Claim:** Every public count (units, maps, puzzles, missions) in README, Changelog, and UI must match live code.
2. **Teach Depth, Don't Hide It:** Positional Crits, Pair Bonds, Masteries, and Shrines are a real skill ceiling — surface them with first-time coaching and Academy content instead of assuming discovery.
3. **Fair AI Look-Ahead Only:** AI improvements use the exact same gold, combat, fog, and weather rules as the player. Better planning, never hidden cheats.
4. **Surgical Scope:** 9.0 is polish and intelligence — post-clear loops, epilogue remaps, i18n/a11y, and War Room playlists belong to **9.1–9.3**. Map Forge / endless modes stay on **ROADMAP_8_0**.

---

## Phased 9.0 Implementation Plan

### Phase 9.0.1 — Truth-Sync Pass (`README.md`, `CHANGELOG.md`, `src/ui/WarRoomModal.tsx`)
- Audit every player-facing content count against live registries:
  - Recruitable units in `src/data/units.ts` (currently **18**, not “16”).
  - War Room / `MAP_LIST` battlefields (currently **30**, not “25”) — fix War Room filter label **`All (25)` → `All (30)`** in `src/ui/WarRoomModal.tsx`.
  - War Academy puzzles (currently **30**, not “6”).
  - Campaign / secret / epilogue mission totals vs README “30-mission” wording.
- Update `README.md` Highlights and Local Development test-count language to match `npm test` reality.
- Sweep `CHANGELOG.md` historical blurbs only where they still appear as *current* product claims on the title/hub surfaces; prefer correcting live UI/README over rewriting ancient release notes wholesale.
- Quick verification: open Title → War Room → Codex and confirm displayed totals match registries.

### Phase 9.0.2 — Advanced Tactics Teaching (`src/data/`, `src/ui/`, War Academy)
- Add **first-time coach prompts** the first time each advanced system becomes relevant in battle:
  - First live **Positional Crit** opportunity (`Charge`, `Phalanx`, `High Ground`, `Flank Dive`).
  - First **Sister Pair Bond** aura overlap.
  - First **Sister Mastery** unlock / battlefield use.
  - First meaningful **Shrine** contest.
- Persist “already coached” flags per profile in `src/store/persistence.ts` so prompts never spam veterans.
- Add or extend a short **War Academy Advanced Wing** (or tagged subset of existing puzzles) that forces each system in ≤60 seconds, reusing puzzle validation patterns from `tests/puzzles.test.ts`.
- Keep Act I Sage Mode beginner-friendly; advanced coaches unlock after core tutorials / early campaign beats.

### Phase 9.0.3 — Grandmaster AI Look-Ahead (`src/ai/tacticalAI.ts`, `src/ai/economyAI.ts`, `src/ai/influence.ts`)
- Raise the late-game ceiling while preserving Fair AI:
  - **Multi-action sequencing:** improve unit order beyond fixed priority lists so captures, heals, and flanks resolve in a coherent turn.
  - **Capture / threat look-ahead:** weigh “enemy captures next turn” and “our capture completes next turn” more deliberately on Tactician+.
  - **Smarter transport unload:** stop picking the first legal tile; score unload tiles for safety, threat, and follow-up attack/capture.
  - Light **front + flank role** coordination on Grandmaster only (still heuristic — no full game-tree search required for 9.0).
- Keep Squire intentionally weak/noisy; gate new behaviors behind existing difficulty flags in `src/ai/profiles.ts`.
- Extend `tests/ai.test.ts` (and worker path if needed) so Grandmaster still outperforms Squire in side-swapped mirrors and new sequencing regressions stay locked.
- Run `npm run typecheck`, `npm test`, and `npm run build`.

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **9.0.1** | Truth-Sync: README, Changelog & War Room Counts | 🔄 Planned |
| **9.0.2** | Advanced Teaching: Coach Prompts & Academy Wing | 🔄 Planned |
| **9.0.3** | Fair AI Look-Ahead: Sequencing, Capture Threat & Transports | 🔄 Planned |
