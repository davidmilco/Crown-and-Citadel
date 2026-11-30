# Crown & Citadel — 3.0 Roadmap: Core Campaign Depth & Tactical Mastery

> [!NOTE]
> **Baseline:** **Crown & Citadel 2.5** (Title Key Art, Living Battlefields, Combat Cutscene 2.0, 18 Campfire Supports, 5-Mission Epilogue, Illustrated World Atlas → Theater Zoom, War Room 2.0).
> **3.0 Focus:** Deepen the **core tactical campaign** with neutral map Shrines, richer mission variety, 2 new specialist units, and unlockable pre-battle Tactical Relics.

---

## Core Architectural Guardrails
1. **Strict Pure Engine Boundary:** All Shrine buffs, new objectives, Cleric healing, Sea Serpent rules, and Relic modifiers live in pure `src/engine/` with zero DOM/React imports and full Vitest coverage.
2. **Fair AI Guarantee:** The CPU evaluates Shrines, Sun Clerics, Sea Serpents, and new objectives using tactical intelligence—never resource cheating.
3. **Zero-Scroll UI Discipline:** Pre-battle Relic selection and live Objective trackers stay compact and never re-introduce scrolling on desktop or mobile.

---

## Phased 3.0 Implementation Plan

### Phase 3.1 — Neutral Map Shrines & Gold Supply Caches ✅
- **New Capturable Battlefield Shrines (`src/data/terrain.ts`, `src/engine/combat.ts`, `src/engine/economy.ts`):**
  - **War Shrine (`war_shrine`):** Capturable neutral landmark (`2★` defense). While held, grants **+5% Offense** to all allied units army-wide (stacks modestly if multiple held, capped cleanly).
  - **Aegis Shrine (`aegis_shrine`):** Capturable neutral landmark (`2★` defense). While held, grants **+5% Defense** to all allied units army-wide.
  - **Sun Shrine (`sun_shrine`):** Capturable neutral landmark (`2★` defense). At turn start, grants **+10 Valor** to the owner and heals the occupying unit (`+2 HP`).
- **One-Time Gold Supply Caches (`tile.supplyGold`):**
  - Moving any unit onto a Supply Cache chest claims **`+2,500G`** once with a golden confetti pop & SFX—rewarding flankers (Percy, Outriders, Tilly).
- **Renderer, Inspector & AI (`src/renderer/pixelRenderer.ts`, `src/ai/tacticalAI.ts`, `src/App.tsx`):**
  - Crisp pixel-art Shrine & Treasure Chest sprites, active Shrine buff pills in the top HUD/Inspector, and high AI capture priority so the CPU contests Shrines too.
  - Place Shrines & Supply Caches thoughtfully across key campaign maps.

### Phase 3.2 — Campaign Mission Variety & Set-Piece Objectives ✅
- **Expanded Objective Engine (`src/engine/campaign.ts`, `src/App.tsx`):**
  - Support **`breach_all_gates`** (destroy all enemy Castle Gates on the map) and **`capture_shrines`** (seize & hold a target number of Shrines) alongside existing `capture_or_rout`, `survive_turns`, and `slay_hero`.
  - Add a compact **Live Objective Progress Pill** in the Battle HUD (e.g., `🛡 Survive: 4 / 8` • `⛏ Gates: 1 / 3` • `✦ Shrines: 2 / 3`).
- **Campaign Set-Piece Upgrades (`src/data/campaign/`):**
  - Enrich **6–8 Act II & Act III missions** with varied objectives and mid-battle scripted twists (e.g., *Border Watch* & *Broken Siege* as tense Hold-the-Line defense battles with timed enemy waves; *Golem Foundry* as a Forge-Gate destruction strike; *Fall of the Armada* as a Boss Slay / Flagship hunt; *Prisoner Exchange* & *Twin-Tide Strait* as Shrine/Landmark control races).

### Phase 3.3 — Two New Core Specialist Units (16 → 18 Roster) ✅
- **Sun Cleric (`sun_cleric`, `5,000G`, Barracks / Foot, Move 5):**
  - Dedicated support & radiant striker with an active **`✦ Sun Mend`** action (`HEAL_ALLY`): restores **`+50` internal HP (`+5` displayed HP) for free** to an adjacent wounded friendly unit and grants **`+12` Valor**.
  - **Radiant Smite combat niche:** Strong vs. Battle Mages (`85%`) and War Golems (`65%`), decent vs. Foot/Gryphons (`55%`), fragile against Cavalry and Siege (cannot capture).
- **Sea Serpent (`sea_serpent`, `16,000G`, Harbor / Ship):**
  - Fast, high-impact naval predator designed to hunt Galleons, War Galleys, and Longships—vulnerable to Air units (Gryphons, Dragons) and Battle Mages.
- **Full Integration:** Crisp animated pixel sprites (`pixelRenderer.ts`), damage matrix (`units.ts`), Recruit Modal, Codex entry, AI recruitment/healing logic (`economyAI.ts`, `tacticalAI.ts`), and Vitest unit tests.

### Phase 3.4 — The Royal Armory (Unlockable Campaign Relics) ✅
- **8 Balanced Tactical Relics (`src/data/relics.ts`, `src/store/persistence.ts`):**
  - Modest, fun pre-battle augments unlocked naturally as you clear campaign missions (1 unlocked every 2 victories, persisted per Family Profile; all unlocked in Dev Mode):
    1. **Sunlit Pennant:** Start battle with `+20` Valor.
    2. **Masonry Charter:** Allied properties heal `+3 HP/turn` instead of `+2`.
    3. **Swift Spurs:** All allied units gain `+1 Move` on Turn 1.
    4. **Sapper’s Kit:** `+15%` damage against Castle Gates.
    5. **Merchant’s Ledger:** Start battle with `+1,500` Gold.
    6. **Healer’s Satchel:** Sun Cleric heals & Hero Power heals restore `+10` extra internal HP (`+1` displayed).
    7. **Vanguard Horn:** `+5%` Offense when attacking from Plains or Roads.
    8. **Bastion Crest:** `+5%` Defense when defending on Woods, Mountains, or Walls.
- **Zero-Scroll Pre-Battle Selector (`src/ui/RealmMapScreen.tsx`):**
  - Compact single-row **`🛡 Relic`** dropdown right inside the Mission Briefing & mobile Deployment Card (equip **1** Relic per battle; defaults to *None* or your last equipped Relic).
  - Victory screen celebration toast whenever a new Relic unlocks!

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **3.1** | Neutral Map Shrines (War / Aegis / Sun) & Gold Supply Caches | ✅ Completed |
| **3.2** | Campaign Mission Variety, Set-Piece Objectives & Live HUD Tracker | ✅ Completed |
| **3.3** | Two New Specialist Units (Sun Cleric + Sea Serpent) | ✅ Completed |
| **3.4** | The Royal Armory (8 Unlockable Tactical Relics + Pre-Battle Equip) | ✅ Completed |
