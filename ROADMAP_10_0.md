# Crown & Citadel — 10.0 Roadmap

> **Theme:** *Shining Chronicles* — A standalone **Hero-Squad Tactical RPG Campaign** inspired by *Shining Force*, built on top of *Crown & Citadel*'s battle grid, portraits, biomes, audio, and cutaway architecture without altering Classic Mode.
>
> **Architecture Rule (Non-Negotiable):**
> - **100% Isolated Mode:** Chronicles logic lives in `src/engine/chronicles/` and launches from its own Title Screen / Hub entry point so Classic *Advance Wars* Mode stays untouched and rock-solid.
> - **Vertical-Slice First:** Ship a complete, playable **3-battle vertical slice** (Phases 10.1–10.3) to validate gameplay feel and cutaway visuals before scaling out to a full 10–12 battle RPG campaign (Phase 10.4).

---

## Core Design Differences vs. Classic Mode

| Feature | Classic *Crown & Citadel* (*Advance Wars*) | *Shining Chronicles* (*Shining Force*) |
| :--- | :--- | :--- |
| **Army Structure** | Gold economy, Barracks/Aerie/Harbor recruiting | Persistent named party of **6–10 Heroes & Companions** |
| **Turn Structure** | Player Phase → Enemy Phase | **Agility (`AGI`) Initiative Queue** (individual turns + portrait strip) |
| **Progression** | In-battle Veterancy, Relics, Masteries | **XP (`100 XP = Level Up`)**, stat growth rolls, **Lv 10 Class Promotion** |
| **Actions & Magic** | Move, Attack, Capture, Hero Power | 4-way RPG Menu (**Attack · Magic · Item · Wait**) with **MP** & AoE spells |
| **Between Battles** | Realm Map + Campfire Supports | **Headquarters / Camp** (party talk, roster swap, gear, promotions) |

---

## Phase 10.1 — Chronicles Core Engine (`src/engine/chronicles/`)
**Goal:** Build the pure, zero-DOM tactical RPG simulation layer with full Vitest coverage.
- **Persistent Named Party Roster:**
  - Starting & early-recruitable heroes: **Wren** (Paladin), **Percy** (Sky Knight), **Mona** (Solar Mage), **Tilly** (Thunder Lancer), **Elder Aldric** (High Sage), **Sera** (Sun Cleric), **Rowan** (Border Ranger/Archer), **Bram** (Iron Sentinel).
  - RPG stat block per character: `HP`, `MP`, `ATK`, `DEF`, `AGI`, `MOV`, `LV`, `XP`, `promoted`, `spells[]`, `items[]`, `weapon`.
- **Agility Initiative Queue:**
  - Turn order sorted dynamically by `AGI` (with light deterministic tie-breaking) and displayed as a live **Initiative Portrait Strip** at the top of the battle HUD.
- **MP, Spells & Items:**
  - Classic *Shining Force*-inspired spellbook with tiers (`Lv 1` / `Lv 2` / `Lv 3`) and AoE diamond/cross targeting:
    - *Blaze* (fire single / cross AoE)
    - *Freeze* (ice single / diamond AoE)
    - *Bolt* (wide lightning AoE)
    - *Heal* / *Aura* (single & multi-ally healing)
    - *Boost* / *Slow* (buff `ATK`/`DEF` or debuff enemy `AGI`)
  - Consumable items: *Healing Herb*, *Sun Elixir*, *Power Ring* (active buff or equippable stat bonus).
- **XP, Level-Up & Promotion:**
  - Attacking, casting support spells, and landing KOs grant XP immediately; hitting `100 XP` triggers a classic stat-gain banner (`HP +3, ATK +2, DEF +1, Learned Blaze 2!`).
  - Reaching Lv 10 unlocks **Class Promotion** at Headquarters (resets display level to Promoted Lv 1 with higher stat caps, new title, and upgraded spells/sprites).
- **RPG Enemy AI:**
  - Single-unit turn AI that evaluates threat range, spell AoE clusters, healer targeting, and boss positioning.

---

## Phase 10.2 — HD-2D Cutaway Combat & Character Art Pipeline
**Goal:** Give Chronicles battles the iconic *Shining Force* cutaway spectacle using a realistic, high-craft art pipeline we can execute cleanly.
- **Visual Strategy — Modern Illustrated HD-2D Cutaways (Primary Path):**
  - Generate crisp, cohesive **biome battle backdrops** (Sunlit Road, Castle Courtyard, Forest Glade, Obsidian Bridge, Alpine Pass) and **high-detail hero & enemy combat illustrations**.
  - Upgrade `CombatCutsceneOverlay.tsx` into a full **Chronicles Battle Stage** with:
    - Smooth puppet-style motion (anticipation windup, forward lunge, impact hit-stop, recoil knockback, camera zoom).
    - Layered HTML5 Canvas VFX: **weapon slash arcs**, **fire pillars**, **ice crystal bursts**, **forked lightning bolts**, **radiant heal rings**, critical flash, and rising damage/XP numbers.
  - **Optional Retro Sprite Pack Slot:** Keep the cutaway renderer asset-driven (`cutawaySprites.ts`) so if we ever drop in a cohesive licensed 16-bit pixel-art pack (e.g., *Time Fantasy* / *Elthen*), it swaps in cleanly without rewriting engine or UI code.
- **Tactical Map Sprites:**
  - Give each named party member a distinct 48×48 map sprite with gentle idle breathing bob, class silhouette, and gold-trimmed **Promoted** variant.

---

## Phase 10.3 — Playable 3-Battle Vertical Slice & Headquarters Camp
**Goal:** Ship a complete, fun, end-to-end playable slice to evaluate combat feel, pacing, and cutaway visuals before scaling.
- **Headquarters / Camp Hub:**
  - Expand the Campfire concept into an interactive **Chronicles Camp** between battles: inspect party stats/spells, swap active battle lineup, equip weapons/rings, heal/revive fallen allies, talk to companions, and promote Lv 10+ heroes.
- **3 Handcrafted Vertical-Slice Battles:**
  1. *Battle 1: Ambush at Dawnbridge* — introduces Agility turn order, Wren/Tilly frontline, Mona's *Blaze*, and Sera's *Heal*.
  2. *Battle 2: The Sunken Shrine* — introduces Percy's aerial flanking, AoE *Freeze* / *Aura*, terrain chokepoints, and a mid-boss Commander.
  3. *Battle 3: Siege of the Dark Spire* — full 8-hero party showdown against a high-HP multi-phase Boss with spellcasters and Waygate flanks.
- **Persistence:** Dedicated `chroniclesProgress` slot per profile in IndexedDB (preserving 100% compatibility with existing Classic Mode saves).
- **Playtest Gate:** Play through the 3-battle slice and tune XP curves, MP costs, spell AoE balance, and cutaway speed before committing to Phase 10.4.

---

## Phase 10.4 — Full Chronicles Campaign (10–12 Battles, Secrets & Polish)
**Goal:** Scale the proven vertical slice into a full *Shining Force*-length tactical RPG adventure.
- Expand to **10–12 handcrafted story battles** across Solaria, the Archipelago, the Alpine Frontier, and the Obsidian Citadel.
- Add **3–4 Secret Recruitable Companions** discovered via mid-battle exploration chests/tiles or optional dialogue choices.
- Add **Multi-Tile / High-HP Boss Encounters** with telegraphed AoE boss skills (e.g., *Obsidian Nova*, *Storm Barrage*).
- Complete **EN / ES / PT-BR localization**, Chronicles Codex tab (Spellbook & Bestiary), and full Vitest + Playwright smoke coverage.

---

## Phase Status Tracker

| Phase | Deliverable | Status |
| :--- | :--- | :--- |
| **10.1** | Chronicles Core Engine (Party, AGI Queue, XP/Promotion, Magic/Items) | ✅ Complete |
| **10.2** | HD-2D Cutaway Combat Stage & Character Art Pipeline | ✅ Complete |
| **10.3** | Playable 3-Battle Vertical Slice & Headquarters Camp | ✅ Complete |
| **10.4** | Full 8-Battle Chronicles Campaign, Secret Recruits (Lyra & Garrick), Audio, Forecast, Campfire Banter & Localization | ✅ Complete |
