# Crown & Citadel — 9.1 Roadmap: Reasons to Keep Playing (Challenges, Epilogue Maps & Objective Variety)

> [!NOTE]
> **Baseline:** Crown & Citadel **v7.9.0** (plus **9.0** tighten-the-product work) already delivers a full branching campaign, grades, relics, supports, and 30 Academy puzzles.
> **9.1 Focus:** Give cleared profiles **reasons to return** — post-clear mission challenge flags, climax-worthy epilogue battlefields, richer mission scripts, and a light post-epilogue meta entry point. Defer Map Forge, Citadel Defense endless waves, and cosmetics to **ROADMAP_8_0**.

---

## Core Design Principles
1. **Reuse the Engine First:** Prefer new objectives, deployments, and modifiers over new unit types.
2. **Climax Must Feel New:** Epilogue sister finales should not read as rematches of earlier maps.
3. **Opt-In Challenge:** Post-clear modifiers never gate story completion; they reward mastery and S-Rank hunters.
4. **Soft Meta, Not a Second Game:** One clear post-epilogue loop (New Game+ and/or rotating Academy challenge) — not a full endless mode (that remains 8.0 Citadel Defense).

---

## Phased 9.1 Implementation Plan

### Phase 9.1.1 — Post-Clear Challenge Flags (`src/store/persistence.ts`, `src/engine/campaign.ts`, Realm Map / mission launch UI)
- On **previously cleared** missions, offer optional challenge modifiers at launch:
  - **Forced Fog** (Fair Fog of War on)
  - **Low Gold** (reduced starting treasury)
  - **Ironman** (no undo / no quicksave restore mid-battle — exact UX gated to existing undo/quicksave hooks)
  - **Enemy Hardened** (+HP or equivalent fair stat bump on Ironhold forces)
- Persist best challenge clears / badges per profile in IndexedDB via `src/store/persistence.ts`.
- Surface challenge status on the Realm Map mission node without cluttering first-time story flow.
- Grades remain meaningful: either separate challenge stars or annotate the existing S/A/B/C record when a modifier was active.

### Phase 9.1.2 — Epilogue Map Refresh (`src/data/campaign/epilogue.ts`, `src/data/maps/`)
- Replace or heavily remix the five epilogue battlefields that currently reuse earlier campaign maps:
  - New layouts **or** remixed terrain + deployments + mid-battle reinforcement scripts so each sister finale reads as a climax.
- Keep narrative beats, dialogue, and sister focus from `epilogue.ts`; change the **board**, not the story spine.
- Validate dimensions, passable spawns, and no-overlap rules through `tests/campaign.test.ts`.
- Ensure each epilogue mission remains S-Rankable under normal (non-challenge) rules.

### Phase 9.1.3 — Objective Variety (`src/engine/campaign.ts`, selected campaign missions)
- Extend the campaign objective union with scripted mission types the engine can evaluate cleanly:
  - **Escort / VIP under pressure** (protect a named unit or courier for N turns / to a tile)
  - **Timed village rescue** (capture or hold listed villages before a turn limit)
  - **Dual-front** (hold one objective while capturing another)
  - **Limited recruit** (restricted production buildings or gold economy for the mission)
- Retrofit a small number of Act II/III/secret or War Room showcase missions — not a blanket rewrite of all 35 definitions.
- Teach each new objective once via brief briefing text and, where useful, a single Academy puzzle analogue.

### Phase 9.1.4 — Soft Post-Epilogue Meta (`src/ui/`, `src/store/persistence.ts`, War Academy)
- Ship **one** concrete post-epilogue entry point (both may ship if cheap; at least one is required):
  - **New Game+:** start a fresh campaign route with carry-over cosmetics/unlocks (masteries, relics as allowed) and optional Ironhold hero familiarity — without trivializing Act I.
  - **Rotating Academy Challenge:** weekly or profile-seeded puzzle/skirmish using existing puzzle validation tech (`tests/puzzles.test.ts` patterns).
- Expose the entry from Title / Realm Map only after epilogue clear for that profile.
- Do **not** implement Citadel Defense wave survival here (see **ROADMAP_8_0** Phase 8.2).
- Run `npm run typecheck`, `npm test`, and `npm run build`.

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **9.1.1** | Post-Clear Challenge Flags & Profile Persistence | 🔄 Planned |
| **9.1.2** | Epilogue Battlefield Refresh / Remix | 🔄 Planned |
| **9.1.3** | New Mission Objective Scripts & Selective Retrofit | 🔄 Planned |
| **9.1.4** | Soft Meta: New Game+ and/or Rotating Academy Challenge | 🔄 Planned |
