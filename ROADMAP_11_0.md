# Crown & Citadel — Roadmap v11.0 & v11.5
## Shining Chronicles Trilogy: Book II (*The Sunken Crown*) & Book III (*The Eclipse of Solaria*)

> **Prerequisites Complete (`v10.5.0`, commit `7266dda`):**
> Book I (*The Dawnblade Company*, Battles 1–25, Lv 1–22, 11 Heroes, Promotion Tier 1 at Lv 10, 6 Biomes + Top-Down Castle Wall Kit, Full-Scale Scrolling Maps, Walkable Town Square, Level-Up Modal, Underdog/Catch-Up XP, EN/ES/PT-BR Localization).

---

## 1. Trilogy Narrative Arc & Chapter Flow

Each Book follows the same proven **25-Battle / 5-Act** cadence with **one Promotion tier per Book** so the party hits a signature mid-chapter power spike every single chapter:

| Chapter | Release | Title | Battles | Levels | Promotion Tier | Story Arc |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **Book I** | `v10.5` *(Done)* | *The Dawnblade Company* | 1–25 | 1 → 22 | **Tier 1** (Lv 10) | Rally the Company, defeat High Regent Malakor, shatter the Obsidian Seal. |
| **Book II** | **`v11.0`** | ***The Sunken Crown*** | **26–50** | **22 → 38** | **Tier 2: Ascension** (Lv 30) | Shattering the Seal wakes an ancient Abyssal empire beneath the Shattered Sea. The Company sails south, recruits new allies (including Admiral Vespera), pushes to the Drowned Sanctum alone — **and fails**, forced to retreat as the Sovereign rises. |
| **Book III** | **`v11.5`** | ***The Eclipse of Solaria*** | **51–75** | **38 → 55** | **Tier 3: Paragon** (Lv 46) | Reeling from defeat, the Company searches the ancient sanctuaries to awaken **lost Solarian allies**, then storms the floating Eclipse Citadel to end the threat forever. |

---

## 2. Core System Upgrades (`v11.0` Shared Infrastructure)

### 2.1 Book Selector & Seamless Hero Carryover
- **Zero Reset:** Clearing Battle 25 unlocks **Book II** in the War Tent (and `Ctrl+Shift+D` Dev Mode unlocks all Books/Battles for instant testing).
- **Full Carryover:** Every hero's level, XP, stats, promotion tier, and unlocked skills carry directly from Book I → Book II → Book III.
- **Book-Aware Town Square:** Each Book gets its own themed hub staging ground (Book I: *Solaria Square*, Book II: *Stormport Wharf / Dawnblade Galleon Deck*, Book III: *Sanctuary of the First Sun*) with updated companion dialogue reacting to the current Act.
- **Deployment Cap:** Remains **11 active heroes per battle** (with a clean **Party Lineup / Bench toggle** in Camp once your roster grows beyond 11 heroes, plus benched heroes still receiving Catch-Up Victory XP so nobody falls behind!).

### 2.2 Promotion Tier 2 — "Ascension" (Lv 30) & Tier-4 Ultimate Skills
- Once a promoted (Tier 1) hero reaches **Level 30**, the Camp Sanctuary lights up for **Ascension (Tier 2)**!
- **Ascension Bonus:** `+6 Max HP`, `+4 Max MP`, `+4 ATK`, `+3 DEF`, `+3 AGI`, `+1 MOV` (for infantry/knights where appropriate), and a new **Ascended Class Title** (e.g., *Dawnblade Sovereign*, *Aegis Grandmaster*, *Solar Archsage*, *Sky Seraph*, *Grand Deadeye*).
- **New Tier-4 Ultimate Skills (Unlocked at Lv 30–36):**
  - `blaze_4` (*Supernova* — 11 MP, 3×3 / 13-tile massive firestorm)
  - `freeze_3` (*Absolute Zero* — 10 MP, diamond cryo blast + heavy DEF shred)
  - `bolt_3` (*Tempest Wrath* — 10 MP, long-range lightning line/cross)
  - `aura_3` (*Solar Revival* — 11 MP, full-party massive heal + DEF/ATK rally)
  - `sky_piercer` (*Rowan* — 6 MP, 4-range armor-piercing anti-air/boss shot)
  - `eclipse_cleave` (*Kaelen / Bram* — 6 MP, heavy melee strike + self-barrier)
  - `aegis_bastion` (*Wren / Garrick* — 5 MP, team-wide adjacent DEF shield)

### 2.3 Book II Roster Expansion (3 New Recruitable Heroes → 14 Total)
1. **Admiral Vespera** *(Recruited Act VI Finale, Battle 30)* — **Storm Archmage → Tempest Sovereign** (Joins at Lv 25; long-range `bolt_2/3` & `freeze_2/3` specialist who witnessed what the shattered Seal unleashed).
2. **Captain Corvus** *(Recruited Act VII, Battle 34)* — **Corsair Duelist → Dreadnought Blade** (High-AGI water/deck skirmisher with high crit, double-attack pressure, and `gale_slash`).
3. **Sister Naya** *(Recruited Act VIII, Battle 39)* — **Tide Monk → Astral Martialist** (High-MOV brawler + off-healer who thrives in tight jungle/temple corridors).

### 2.4 New Enemy Archetypes (Book II)
- **`leviathan` (Abyssal Serpent / Tide Drake):** High-HP amphibious/water-crossing bruiser that moves freely through water tiles (`~`).
- **`assassin` (Coral Shadow / Reef Stalker):** High-AGI, high-crit flanker with `5 MOV` that punishes exposed mages/healers.
- **`colossus` (Drowned Titan / Coral Golem):** Heavy armored siege guardian with massive HP and AoE slam.

### 2.5 Map & Encounter Standards (Baked In From Day 1)
- **Zero repetitive `14×8` boxes:** Every Book II battle uses varied silhouettes (`16×18` vertical ascents, `22×14` island archipelagos, `24×10` ship-boarding planks, `18×16` star forts, split-team rescues, donut lakes, cruciform temples).
- **Proper Garrison Scaling:** `13–16` enemies per battle (`1.18× – 1.45×` ratio vs. 11 deployed heroes) organized into distinct lane squads.
- **Simple, Clean Chests:** Keep existing XP / party-heal chest behavior (no stat-relic inventory bloat).

---

## 3. Book II (*The Sunken Crown*) — 5-Act Battle Blueprint (Battles 26–50)

### Act VI — The Shattered Sea (Battles 26–30 • Lv 22–25 • Ship Deck & Coast)
*Theme: Black tides surge out of the southern sea. The Company boards the Dawnblade Galleon and clashes with abyssal raiders before Vespera arrives with a warning.*
- **B26 — Stormport Reckoning (`18×14` Harbor Pier Defense):** Protect the harbor docks as abyssal serpents emerge from the bay.
- **B27 — Boarding the Ironwake (`24×10` Twin-Ship Deck Battle):** Two parallel galleon decks linked by 3 narrow boarding planks over open ocean!
- **B28 — Reef of Broken Masts (`20×14` Archipelago Shoals):** Winding sandbars and shipwreck ruins surrounded by deep water (`leviathan` debut).
- **B29 — Eye of the Maelstrom (`16×16` Whirlpool Donut):** Circular coral atoll ringing a churning sea vortex.
- **B30 — Vespera's Last Stand (`20×14` Split-Team Lighthouse Rescue • Boss: Abyssal Herald):** **Admiral Vespera** is cornered on the eastern lighthouse island — rush across the sea-wall causeways to save and recruit her!

### Act VII — The Emerald Canopy (Battles 31–35 • Lv 26–29 • Jungle Biome)
*Theme: Tracking the first Abyssal Beacon across overgrown island jungles and sunken ziggurats.*
- **B31 — Verdant Landing (`20×14` Beachhead to Jungle Push):** Wide sandy shore funneling into dense jungle trails (`assassin` debut).
- **B32 — Canopy Bridges (`22×12` Ravine Crossing):** Three suspended timber walkways over jungle chasms.
- **B33 — Temple of the Overgrown Sun (`16×18` Vertical Ziggurat Ascent):** Stepped mossy stone terraces climbing south-to-north.
- **B34 — Corsair's Cove (`20×14` Two-Front Harbor Ambush • Captain Corvus Joins):** Split-beach battle inside a hidden pirate lagoon.
- **B35 — Heart of the Ziggurat (`18×16` Inner Jungle Sanctum • Boss: Vine Matriarch):** Cruciform mossy temple guarded by root-bound colossi.

### Act VIII — The Coral Citadel (Battles 36–40 • Lv 30–32 • Sunken Reef Biome • *Ascension Window!*)
*Theme: Heroes hit **Level 30 Ascension** as the Company descends into the luminous Coral Reefs surrounding the awakened empire's outer ring.*
- **B36 — The Tidewall Gate (`20×14` Twin-Gate Sea Fort):** Twin coral barbicans jutting into glowing reef channels.
- **B37 — Sunken Aqueduct (`24×10` Long Causeway Gauntlet):** Broken coral aqueducts with side bastion alcoves.
- **B38 — Trench of Whispers (`14×18` Narrow Vertical Canyon):** Deep reef trench with flank ledges and patrolling serpents.
- **B39 — Monastery of the Pearl (`18×16` Center-Square Survive • Sister Naya Joins):** 5-round 360° defense of a reef shrine with Kaelen & Naya inside.
- **B40 — The Reef Bastion (`20×14` Concentric Moat Island • Boss: Coral Warlord):** Double-moat fortress guarding the descent to the Abyssal Trench.

### Act IX — The Drowned Empire (Battles 41–45 • Lv 33–35 • Sunken Temple Interior & Reef)
*Theme: Fighting through the resurrected capital of the ancient empire—enemies grow relentless and coordinated.*
- **B41 — Avenue of Drowned Kings (`18×18` Grand Colonnade):** Wide flooded boulevard flanked by towering marble pillars and reef channels.
- **B42 — The Leviathan Pens (`22×14` Multi-Island Canal Network):** Amphibious assault across 4 floodgate islands.
- **B43 — Hall of Mirrors (`16×18` Symmetrical Split-Corridor Cathedral):** Two mirrored wings where split squads must synchronize their push.
- **B44 — The Abyssal Spire (`18×20` Vertical Spiral Ascent):** Winding tower ramp climbing toward the Sovereign's outer seal.
- **B45 — Gate of the Tides (`20×16` Three-Lane Fortress Breach • Boss: Twin Abyssal Wardens):** Dual-boss showdown before the inner sanctum.

### Act X — The Abyssal Crown (Battles 46–50 • Lv 36–38 • Dark Abyssal Sanctum — *Tragic Finale!*)
*Theme: The Company makes an all-out push to destroy the **Tide-Sovereign** alone — only to discover mortal blades alone cannot shatter an ancient god-king.*
- **B46 — The Sunken Causeway (`24×12` Abyssal Bridge):** Desperate push across a collapsing obsidian-and-coral span.
- **B47 — Ring of the Conclave (`18×18` Circular Arena):** Eight-spoke sanctum ring surrounded by abyssal mages.
- **B48 — The Shattered Altar (`20×14` Split-Party Ambush):** The Sovereign's vanguard divides the Company mid-approach.
- **B49 — Sovereign's Guard (`18×20` Vertical Grand Nave):** Elite 15-enemy royal guard standing before the Drowned Throne.
- **B50 — Throne of the Sunken Crown (`18×20` Final Ascent • Boss: Tide-Sovereign Thalassor):**
  - You defeat Thalassor's physical vanguard / break his outer form to clear the battle — **but in the dramatic post-battle cutscene, the Sovereign unleashes the Eclipse Pillar, shatters the sea floor, and rises into the sky**, forcing Kaelen and the battered Company to retreat via Egress to seek the **Ancient Solarian Allies** in **Book III**!

---

## 4. Book III (*The Eclipse of Solaria*) — High-Level Outline (`v11.5`, Battles 51–75)

- **Level Band:** Lv 38 → 55, with **Promotion Tier 3 — "Paragon" at Lv 46**.
- **Story Arc:** After failing to stop Thalassor alone at the end of Book II, Elder Aldric reveals the forgotten **Sanctuaries of the First Dawn**. Across Acts XI–XIII, the Company awakens **3 Ancient Solarian Allies** (e.g., an **Astral Dragon Knight**, a **Sun-Forged Golem Paladin**, and an **Oracle of Dawn**), then ascends to the **Floating Sky Citadel** in Acts XIV–XV for the ultimate 25-battle trilogy finale!
- **New Biomes (`v11.5`):** **Astral Sky Islands** (floating cloud-rimmed marble platforms + golden bridges) & **Eclipse Citadel** (starlit obsidian & violet void chasms).

---

## 5. Efficient Art & Image Plan (`v11.0`)

To stay well within image generation quotas while keeping 16-bit HD-2D visual fidelity:
1. **Sheet 1 (`2×2` Biome Tiles — Emerald Jungle):** `jungle_plains` (mossy grass), `jungle_woods` (dense canopy), `jungle_road` (overgrown stone), `jungle_water` (emerald lagoon).
2. **Sheet 2 (`2×2` Biome Tiles — Sunken Coral / Ship Deck):** `coral_floor`, `coral_water` (bioluminescent reef), `ship_deck` (timber planks), `coral_ruins` (barnacle pillars).
3. **Sheet 3 (`2×2` New Hero Sprites):** Vespera (Storm Archmage), Corvus (Corsair), Naya (Tide Monk), plus alternate/promoted trim.
4. **Sheet 4 (`2×2` New Enemy Sprites):** Abyssal Leviathan, Coral Assassin, Drowned Colossus, Tide-Sovereign Thalassor.
5. **0-Call Pillow Variants:** Reuse our master Top-Down Castle Wall Kit (`walls/`) tinted to **Mossy Jungle Temple Stone** and **Bioluminescent Coral Masonry**, plus matching hills/ruins!

**Total for all 25 battles of Book II (`v11.0`): just 4 image calls!**

---

## 6. Execution Phases (`v11.0` & `v11.5`) — ✅ COMPLETE

1. **Phase 1 — Engine & Progression:** ✅ Multi-book data model (`book: 1 | 2 | 3`), Tier-2 Ascension (Lv 30) & Tier-3 Paragon (Lv 46), 10 Tier-4/5 ultimate skills, 11-hero lineup/bench selector, 6 new hero Character Books (`vespera`, `corvus`, `naya`, `drakon`, `solaris`, `valen`), and 3 new enemy archetypes (`leviathan`, `assassin`, `colossus`).
2. **Phase 2 — Art & Biomes:** ✅ Generated & sliced Emerald Jungle, Sunken Coral/Ship Deck, Astral Sky, and Eclipse Citadel terrain packs + 16 biome wall tiles + 4 Abyssal enemy/boss sprites + Vespera/Corvus/Naya/Drakon hero sprites.
3. **Phase 3 — Book II & Book III Campaigns (Battles 26–75):** ✅ Authored all 50 unique large-scale maps across Acts VI–XV (`battlesBook2.ts`, `battlesBook3.ts`) with `14–16` enemy garrisons and the Battle 50 cliffhanger + Battle 75 Trilogy Finale.
4. **Phase 4 — Localization & Verification:** ✅ Full EN / ES / PT-BR localization for all 15 Acts, 17 heroes, and 44 skills + `npm run build` & all 113 unit tests passing (including all 75 battles).

---

## 7. Follow-Up Art Polish Checklist *(Audited — 4-Sheet Chibi Cohesion Plan)*

> **Visual Audit Summary:**
> - **✅ KEEP AS-IS (100% Cohesive):** All 8 new JRPG portraits (`corvus`, `naya`, `drakon`, `solaris`, `valen`, `thalassor`, `coral_warlord`, `vine_matriarch`), all 6 new Abyssal/Eclipse enemies & bosses (`leviathan`, `assassin`, `colossus`, `thalassor`, `enemy_eclipse_sentinel`, `enemy_eclipse_thalassor`), and new heroes `corvus`, `naya`, `drakon`, and `valen`.
> - **🔄 RE-ROLL (4 Packed `2×2` Sheets Only):** Every `_t1`/`_t2` promoted hero sprite + `solaris` drifted to tall 4.5–5-head *Fire Emblem* proportions (and `kaelen_t2` turned blonde, `lyra_t1` got a ponytail, `garrick_t1` hid his face). Re-roll strictly locked to **2.5-head-tall chibi 16-bit SNES pixel art** (chunky readable pixels, large expressive head, exact base hair color & hairstyle!).
> - *Quota Note:* Resets ~4h15m from `2026-12-14T14:17Z`. Run **1 sheet at a time** on pure `#FF00FF` magenta background.

- [x] **Re-Roll Sheet 1 (Chibi Tier-1 Core 1):** ✅ `kaelen_t1`, `wren_t1`, `tilly_t1`, `mona_t1` — 2.5-head chibi locked!
- [x] **Re-Roll Sheet 2 (Chibi Tier-1 Core 2):** ✅ `percy_t1`, `sera_t1`, `rowan_t1`, `bram_t1` — 2.5-head chibi locked!
- [x] **Re-Roll Sheet 3 (Chibi Tier-1 Core 3 + Chibi Solaris):** ✅ `aldric_t1`, `lyra_t1` (loose silver hair), `garrick_t1` (open horned helm), `solaris` — 2.5-head chibi locked!
- [x] **Re-Roll Sheet 4 (Chibi Ascended/Paragon Kaelen + Vespera Polish):** ✅ `kaelen_t2` (brown hair), `kaelen_t3` (Solar Paragon), `wren_t2`, `vespera` — 2.5-head chibi locked!

### Remaining Tier-2 Ascended & Tier-3 Paragon Sprites *(All 2.5-Head Chibi 16-Bit Pixel Art on `#FF00FF`)*
- [x] **Sheet 5 (Wave A — Tier-2 Core 1):** ✅ `tilly_t2`, `mona_t2`, `percy_t2`, `sera_t2`
- [x] **Sheet 6 (Wave A — Tier-2 Core 2):** ✅ `rowan_t2`, `bram_t2`, `aldric_t2`, `lyra_t2`
- [x] **Sheet 7 (Wave A — Tier-2 Core 3 + Wren T3):** ✅ `garrick_t2`, `vespera_t2`, `corvus_t2`, `wren_t3`
- [x] **Sheet 8 (Wave B — Tier-3 Paragon 1):** ✅ `tilly_t3`, `mona_t3`, `percy_t3`, `sera_t3`
- [x] **Sheet 9 (Wave B — Tier-3 Paragon 2):** ✅ `rowan_t3`, `bram_t3`, `aldric_t3`, `lyra_t3`
- [x] **Sheet 10 (Wave B — Tier-3 Paragon 3):** ✅ `garrick_t3`, `vespera_t3`, `corvus_t3`, `naya_t3`
- [x] **Sheet 11 (Final 1 Sprite Sheet — Tier-3 Paragon 4 + Percy T3 Hair Fix + 1 Bonus Boss):** ✅ `drakon_t3` (Solar Wyrmlord), `solaris_t3` (Voice of the Sun), `percy_t3` (shoulder-length ginger hair fix!), and `enemy_coral_warlord` — **100% of all 55 hero sprites across Books I–III are now complete!**

### Dedicated Enemy Portraits & Hero Portrait Sync *(Zero Hero/Enemy Sharing — 3 Packed `2×2` Sheets • Weekly Image Quota Resets ~126h / ~5.25 days from `2026-12-15T07:15Z`)*
- [x] **Sheet 12 (Enemy Portraits 1 — Book I Ironhold):** ✅ `enemy_raider.jpg` (Ironhold Footman), `enemy_archer.jpg` (Ironhold Crossbowman), `enemy_mage.jpg` (Dark Warlock), `enemy_knight.jpg` (Dread Knight) — wired into `enemyFactory.ts`!
- [x] **Sheet 13 (Enemy Portraits 2 — Flyers & Book II/III Abyssal):** ✅ `enemy_wyvern.jpg` (Crimson Wyvern Rider), `enemy_leviathan.jpg` (Abyssal Sea Serpent), `enemy_assassin.jpg` (Coral Shadow Assassin), `enemy_colossus.jpg` (Drowned Coral Colossus) — wired into `enemyFactory.ts`!
- [x] **Sheet 14 (Hero Portrait Sync + Book III Bosses):** ✅ `naya.jpg` *(short dark-brown hair matching chibi sprite!)*, `vespera_hero.jpg` *(redeemed wavy dark-navy hair, silver circlet, teal sea-mage armor — Classic `vespera.jpg` untouched!)*, `eclipse_archon.jpg` *(Archon Malvex / General Vorthak / Eclipse Seraph)*, and `priestess_nyx.jpg` *(High Priestess Nyx)* — **100% of all Trilogy portraits & sprites complete!**


