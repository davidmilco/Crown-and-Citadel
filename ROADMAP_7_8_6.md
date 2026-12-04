# Crown & Citadel — 7.8.6 Roadmap: Full-Campaign Sage Mode (Acts I–III Squire: Naval, Transports & Objectives)

> [!NOTE]
> **Baseline:** Crown & Citadel **v7.8.5** ships **Sage Mode (Elder Aldric)** for **Act I on Squire difficulty**, backed by 1-ply lookahead, 2-unit focus-fire combos, bridge-aware BFS, and 180-battle tuned weights (`100%` Act I win rate).
> **7.8.6 Focus:** Expand **Sage Mode** cleanly across **Act II (Vanguard & Bulwark)** and **Act III (Vanguard & Bulwark)** on **Squire difficulty** by teaching Elder Aldric **naval combat**, **amphibious/air transport loading & unloading**, **special mission objectives**, **exact cached enemy reachability**, and **retreat-to-heal discipline** — verified by a full-campaign local CPU simulation sweep.

---

## Core Design Principles
1. **Squire-Only Learning Aid (Enemy AI Untouched):** Sage Mode stays strictly on **Squire difficulty** across **Acts I, II, and III** (with `isSageModeEligible` cleanly supporting Epilogue/Secret opt-in later). Enemy CPU AI remains completely unchanged so Squire stays casual and fair.
2. **Objective-Aware Strategy:** Elder Aldric reads the active `MissionObjective` so he never gives "rush the Citadel" advice during a *Hold the Line* survival mission or ignores Shrines on a Shrine-capture map.
3. **Full Combined-Arms Fluency (Land, Air, Sea & Transports):** Warships route across oceans, Harbors recruit naval counters, and Longships / Pegasus Skiffs / War Wagons actively ferry foot capturers onto enemy islands.
4. **Zero-Token Local Verification:** Run a full-campaign Squire simulation sweep across all Act II-A, Act II-B, Act III-A, and Act III-B missions locally on CPU to catch stalls or edge cases before shipping.

---

## Phased 7.8.6 Implementation Plan

### Phase 7.8.6.1 — Naval Routing, Harbor Economy & Transport Logistics (`src/ai/sageAdvisor.ts`)
- **Sea & Shoal BFS Distance Grids:** Extend `computePassableDistGrid` to precompute `'ship'` and `'lander'` movement grids so `War Galley`, `Galleon`, `Sea Serpent`, and `Longship` navigate oceans, reefs, and coastal shoals accurately.
- **Harbor Recruitment:** Add naval build logic to `chooseSageRecruitment` (`Longship` when islands have unclaimed properties and no transport exists, `War Galley` vs. enemy Air/Naval, `Galleon` / `Sea Serpent` when rich).
- **Load & Unload Recommendations (`LOAD_INTO_TRANSPORT` / `MOVE_AND_UNLOAD`):**
  - Recommend loading a foot capturer (`Swordsmen` / `Pikemen`) into an adjacent empty `Longship`, `Pegasus Skiff`, or `War Wagon` when neutral/enemy properties are across water or > 6 tiles away.
  - Recommend sailing/flying loaded transports toward enemy shoals/islands and unloading onto safe capture tiles.
  - Add standardized **EN / ES / PT-BR** advice templates (`sage.loadTransport`, `sage.unloadTransport`, `sage.retreatHeal`).

### Phase 7.8.6.2 — Mission-Objective Strategy Engine (`src/ai/sageAdvisor.ts`, `src/App.tsx`)
Pass `activeMission?.objective` into `computeSageAdvice(state, objective)`:
- **`survive_turns`:** Shift into defensive posture — boost defense-star cover, Village/Citadel holding, Sun Cleric healing, and counter-attacking intruders while heavily penalizing reckless forward advances.
- **`slay_hero`:** Apply a massive priority bonus (`+420`) to attacking/focus-firing the target Ironhold Commander and routing combat units directly toward them.
- **`breach_all_gates`:** Boost `gatePriority` (`+300`) and recruit siege/gate-breakers (`Trebuchet`, `War Golem`, `Knights`) until all enemy Gates are shattered.
- **`capture_shrines`:** Prioritize neutral/enemy `war_shrine`, `aegis_shrine`, and `sun_shrine` tiles above regular Villages in both BFS capture routing and capture scoring.

### Phase 7.8.6.3 — Exact Enemy Reachability & Retreat-to-Heal (`src/ai/sageAdvisor.ts`)
- **Exact Cached Enemy Threat Map:** Replace straight-line Manhattan distance in `estimateWorstEnemyReplyDamage` with real `computeReachableTiles` for nearby enemies (cached once per Sage tap, `< 5ms`) so units on islands or behind Castle Walls never fear enemies that cannot actually reach them.
- **Retreat-to-Heal Discipline:** When a high-value unit (`Hero`, `Knights`, `Battle Mage`, `Dragon`, `War Golem`) drops to `≤ 40 HP`, score pulling back to an allied `Village`, `Citadel`, `Aerie`, or `Harbor` (or adjacent `Sun Cleric`) instead of feeding a free KO.

### Phase 7.8.6.4 — Unlock Acts I–III Squire & Full-Campaign Simulation Verification
- Update `isSageModeEligible` in `src/ai/sageAdvisor.ts` to allow `act1_*`, `act2a_*`, `act2b_*`, `act3a_*`, and `act3b_*` on `'squire'` difficulty.
- Add an opt-in local verification suite (`tests/sageCampaignBench.test.ts` + `npm run sage:campaign`) simulating all Act II & Act III main missions on Squire to verify high win rates, zero stuck transports, and clean objective completion.
- Run `npm run typecheck`, `npm test` (including `tests/i18n.test.ts` parity for new Sage templates), and `npm run build`.

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **7.8.6.1** | Naval BFS Routing, Harbor Recruitment & Transport Load/Unload | ✅ Complete |
| **7.8.6.2** | Mission-Objective Strategy (`survive`, `slay_hero`, `gates`, `shrines`) | ✅ Complete |
| **7.8.6.3** | Exact Cached Enemy Reachability & Retreat-to-Heal Discipline | ✅ Complete |
| **7.8.6.4** | Unlock Acts I–III Squire & Full-Campaign Local Simulation Audit | ✅ Complete |
