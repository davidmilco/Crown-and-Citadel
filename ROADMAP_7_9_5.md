# Crown & Citadel — 7.9.5 Roadmap: Living Fantasy Terrain (Ancient Waygates & Cursed Bogs)

> [!NOTE]
> **Baseline:** Crown & Citadel **v7.9.0** keeps the unit roster crisp, balanced, and approachable (especially alongside Act I **Sage Mode**).
> **7.9.5 Focus:** Differentiate the battlefield with **Living High-Fantasy Terrain** — specifically **Paired Ancient Waygates** and **Cursed Bogs** — without bloating recruit menus or overwhelming new players. Act I stays 100% classic; candidate maps in Act II, Act III, Epilogue, War Academy, and War Room are audited individually before adding new terrain.

---

## Core Design Principles
1. **Zero Roster Bloat:** Keep the existing 16 Army Units + 4 Sisters intact so players (and Sage Mode) never face an overwhelming wall of unit rules.
2. **Act I Stays Pure:** Act I (`M1–M5`) remains classic terrain so kids and newcomers master core tactics first. Waygates and Cursed Bogs debut in **Act II+**, **War Room Skirmish**, and **War Academy Puzzles**.
3. **100% Fair AI & Sage Awareness:** Both the Fair CPU AI and Sage Mode pathfinding natively understand Waygate teleports and Cursed Bog penalties — no blind AI traps or unfair advantages.
4. **Surgical Map Viability Audit:** Rather than blindly spraying new tiles across all 35+ maps, each existing map is audited for theme, choke points, and balance before being flagged as a candidate.

---

## Phased 7.9.5 Implementation Plan

### Phase 7.9.5.1 — Terrain Engine Rules (`src/data/terrain.ts`, `src/engine/pathfinding.ts`, `src/engine/game.ts`)
- **Paired Ancient Waygates (`waygate`):**
  - Maps can place a glowing **Waygate Pair** (Tile A ↔ Tile B, visually linked with matching arcane rune glow & floating particles).
  - Stepping onto an open Waygate lets a ground unit **teleport** to the paired exit tile (if unoccupied) as a **1-click order (`✦ Teleport`)** — or simply wait on it to block enemy passage.
  - **Fair AI & Pathfinding:** BFS movement and AI tactical evaluation recognize Waygate shortcuts so the CPU can flank through portals or guard exits naturally.
- **Cursed Bog (`bog`):**
  - Bubbling dark-emerald marshland (`0★` defense — exposed footing!).
  - **Heavy Armor & Wheels (`Knights`, `War Golem`, `War Wagon`, `Ballista`, `Trebuchet`, `Outriders`)** pay steep movement cost (`3` move per tile), while **Foot (`Swordsmen`, `Pikemen`, `Battle Mage`, `Sun Cleric`)** move more steadily (`2` move) and **Air (`Pegasus`, `Gryphons`, `Drakes`, `Dragon`)** fly right over (`1` move).
  - Any non-flying unit ending its turn in a Cursed Bog takes **−10 HP (1 displayed HP) mire attrition** (non-lethal, stops at 10 HP / `1` displayed) — **Sun Clerics** and adjacent **Wren (Royal Aegis)** passively negate bog attrition!

### Phase 7.9.5.2 — HD-2D Tile Art, Animations & Codex/i18n (`src/renderer/pixelRenderer.ts`, `src/i18n/`)
- Paint bespoke HD-2D pixel tiles for `waygate` (carved stone rune arch with pulsing cyan/violet portal swirl) and `bog` (mossy dark water, reeds, subtle animated bubbles).
- Add **Waygate Link Highlight:** Hovering or selecting a unit near Waygate A draws a subtle shimmering arc to Waygate B so players always know where a portal leads.
- Localize `terrain.waygate` and `terrain.bog` + descriptions & Battlefield Inspector tooltips across **EN / ES / PT-BR** and add them to the Codex Terrain Guide.

### Phase 7.9.5.3 — Map Viability Audit & Selective Retrofit (`src/data/maps/`)
Audit every Act II, Act III, Epilogue, Secret, and War Room map and produce a short **Map Candidate Matrix** before editing any map:
- **Cursed Bog Candidates:** Riverlands, border swamps, lowlands, and marshy approaches (e.g., *Timber-Keep Trail*, *River-Bend Hamlet*, Act II-B *Solaria Borderlands* crossings, swamp-themed War Room maps) — creating natural infantry/air advantages and Sun Cleric synergy.
- **Ancient Waygate Candidates:** Shattered Archipelago island hops (Act II-A), Obsidian Frontier volcanic chasms (Act III-A), Castle Siege inner/outer flanking ruins (Act III-B), Epilogue battlefields, and 2–3 dedicated War Room Skirmish maps — unlocking dramatic fantasy flanking without breaking mission balance.
- **Automated Safety Check:** Run `tests/campaign.test.ts` and headless AI mirror tests to verify every updated map remains passable, balanced, and S-Rankable.

### Phase 7.9.5.4 — War Academy Showcase Puzzles & Verification
- Add 2–4 dedicated **War Academy** puzzles showcasing **Waygate Flanking** and **Bog Ambush / Air Bypass** so players can learn both terrains in 60 seconds.
- Run `npm run typecheck`, `npm test`, and `npm run build`.

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **7.9.5.1** | Waygate & Cursed Bog Engine Rules, Pathfinding & Fair AI Support | 🔄 Planned |
| **7.9.5.2** | HD-2D Tile Art, Portal Link Arc, Codex & EN/ES/PT-BR Localization | 🔄 Planned |
| **7.9.5.3** | Existing Map Viability Audit & Selective Candidate Retrofit | 🔄 Planned |
| **7.9.5.4** | War Academy Showcase Puzzles & Full Test Verification | 🔄 Planned |
