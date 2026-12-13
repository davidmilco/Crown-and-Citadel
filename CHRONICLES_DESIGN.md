# Crown & Citadel: Shining Chronicles — v10.0 Design Bible

> **Goal:** A standalone, *Shining Force*-inspired **Hero-Squad Tactical RPG** launched directly from its own top-level button on the **Title Screen**, completely isolated from Classic *Advance Wars* Mode (`src/engine/chronicles/`).
>
> **Core Design Pillars (Locked In):**
> 1. **Own Top-Level Entry on Title Screen** — First-class mode right alongside Campaign & War Room, never buried in a sub-menu.
> 2. **Dedicated Original Leader (Zero Sister Favoritism)** — A brand-new Chronicles protagonist (**Kaelen**, *Blade Squire → Dawn Hero*) serves as the classic *Shining Force* anchor so **Wren, Tilly, Mona, and Percy remain 100% equal star companions**. If Kaelen falls, the squad retreats to Camp **keeping all earned XP & levels** (just like *Shining Force I & II*!).
> 3. **Zero Last-Hit XP Homework** — XP is earned proportionally to damage dealt, healing/buffs performed, and a shared battle-clear pool — never 49 XP for a kill-steal vs. 1 XP for doing 95% of the work.
> 4. **Zero Inventory / Weapon / Consumable Bloat** — Every battle starts at **100% HP & 100% MP**. Power scaling comes purely from **Levels, Stat Growths, Skill/Spell Unlocks, and Lv 10 Class Promotion**. Sustain comes from character skills and **Map Healing Shrines**.
> 5. **True *Shining Force*-Tier Visuals** — Deliberate art upgrade for both the tactical map and the full-screen battle cutaway (see Section 6).

---

## 1. Party Structure & Dedicated Chronicles Leader

Instead of elevating one of the four Sisters above the others (or adding a clunky pre-battle "Field Captain" picker), Chronicles stars a **brand-new original leader — Kaelen** (*Blade Squire → Dawn Hero*, inspired by Max & Bowie from *Shining Force I & II*):

- **Strict Four-Sister Parity:** **Wren, Tilly, Mona, and Percy** join as 100% equal star companions alongside **Elder Aldric** and 3 new specialists (**Sera, Rowan, Bram**) — **9 distinct party members** total.
- **Classic *Shining Force* Retreat Rule:** If **Kaelen** falls in battle (or uses *Egress*), the company retreats to Camp **keeping every point of XP and every Level-Up earned** — so a tough fight never wastes your progress!

---

## 2. The 9-Hero Character Books (Vertical Slice Roster)

Each hero has:
- **Base Class → Promoted Class (at Lv 10+)**
- **Starting Lv 1 Stats:** `HP`, `MP`, `ATK`, `DEF`, `AGI`, `MOV`, `RNG` (attack reach)
- **Growth Grades:** `S` (very high), `A` (high), `B` (balanced), `C` (low)
- **Skill / Spell Progression** (auto-learned at level milestones — zero equipment/item management!)

| Hero | Base → Promoted Class | Role & Feel | Lv 1 Stats (`HP / MP / ATK / DEF / AGI / MOV / RNG`) | Growths (`HP/MP/ATK/DEF/AGI`) | Signature Skills & Spells |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **★ Kaelen** *(Leader)* | **Blade Squire → Dawn Hero** | Classic *Shining Force* anchor; versatile swordfighter & tactical lead | `22 / 10 / 11 / 9 / 10 / 5 / 1` | `A / B / A / A / A` | Lv1 **Sun Slash** (1.35× single), Lv3 **Egress** (retreat to Camp keeping XP), Lv6 **Inspire** (`+` cross +15% ATK/AGI), Promoted: **Dawnbreaker** (line cleave) |
| **Wren** | **Shield Warden → Dawn Paladin** | Stalwart frontline defender & protector | `25 / 8 / 10 / 11 / 8 / 5 / 1` | `A / B / B / S / B` | Lv1 **Shield Bash** (1.2× melee + stun/slow), Lv4 **Rally Cry** (`+` cross +20% DEF), Lv7 **Aegis Guard** (self/adj heal 40% HP), Promoted: **Royal Bulwark** |
| **2. Tilly** | **Lancer → Thunder Paladin** | High-mobility cavalry striker with **1–2 tile spear reach** | `22 / 6 / 12 / 8 / 10 / 7 / 1–2` | `B / C / S / B / A` | Lv1 **Javelin Thrust** (1–2 range), Lv4 **Gallop Strike** (+25% dmg if moved 4+), Lv8 **Thunder Lance** (ignores 30% DEF), Promoted: **Tempest Charge** |
| **3. Mona** | **Solar Mage → Arch Wizard** | Fragile glass-cannon AoE blaster (ignores physical DEF) | `15 / 16 / 6 / 5 / 9 / 5 / 1` | `C / S / C / C / B` | Lv1 **Blaze 1** (single, 2r), Lv3 **Freeze 1** (single, 2r), Lv5 **Blaze 2** (`+` cross AoE), Lv8 **Freeze 2** (`+` cross AoE), Promoted: **Blaze 3 / Solar Nova** (`◇` diamond AoE) |
| **4. Percy** | **Sky Rider → Sky Lord** | Flying skirmisher; ignores terrain, acts first every round | `20 / 6 / 11 / 7 / 13 / 6 (Fly) / 1` | `B / C / A / B / S` | Lv1 **Gale Swoop** (pierces enemy behind target), Lv5 **Tailwind** (+2 MOV to nearby allies), Lv8 **Dive Crit** (+25% crit vs isolated foes), Promoted: **Tempest Dive** |
| **5. Sera** *(New)* | **Sun Cleric → High Vicar** | Dedicated party healer & debuffer | `18 / 18 / 7 / 7 / 8 / 5 / 1` | `B / S / C / B / B` | Lv1 **Heal 1** (single, 2r), Lv3 **Slow** (-3 AGI to target), Lv5 **Heal 2** (strong single), Lv7 **Aura 1** (`+` cross party heal!), Promoted: **Aura 2** (wide party heal) |
| **6. Rowan** *(New)* | **Ranger → Grand Sniper** | 2–3 tile ranged bowman; shreds flyers & mages safely | `18 / 6 / 11 / 6 / 11 / 5 / 2–3` | `B / C / A / C / A` | Lv1 **Longbow** (2–3r, zero counter), Lv4 **Sky Piercer** (1.5× vs Flyers), Lv7 **Pinning Shot** (-2 MOV to target), Promoted: **Volley** (`+` cross arrows) |
| **7. Bram** *(New)* | **Ironbreaker → War Gladiator** | Heavy axe juggernaut; massive HP & physical wall | `28 / 4 / 13 / 11 / 6 / 4 / 1` | `S / C / S / S / C` | Lv1 **Heavy Cleave** (1.3× melee), Lv4 **Second Wind** (self-heal 50% HP, 2 MP), Lv7 **Armor Crush** (-25% target DEF for 2 turns), Promoted: **Earthshaker** |
| **8. Elder Aldric** | **High Sage → Grand Archmage** | Tactical lightning & buff caster | `17 / 18 / 7 / 7 / 10 / 5 / 1` | `C / S / C / B / A` | Lv1 **Boost 1** (`+` cross +20% ATK/DEF), Lv3 **Bolt 1** (single lightning, 3r), Lv6 **Bolt 2** (`+` cross lightning), Lv8 **Mending Light** (backup single heal), Promoted: **Bolt 3** (`◇` diamond) |

### Core Spell & Skill Reference Table

| Skill / Spell | MP | Range | Area | Effect |
| :--- | :---: | :---: | :---: | :--- |
| **Blaze 1 / 2 / 3** | `3 / 6 / 10` | `2 / 2 / 3` | `1 / + / ◇` | Fire magic (`12 / 19 / 28` power, ignores physical DEF) |
| **Freeze 1 / 2** | `4 / 7` | `2 / 2` | `1 / +` | Ice magic (`15 / 22` power, ignores physical DEF) |
| **Bolt 1 / 2 / 3** | `4 / 7 / 11` | `3 / 3 / 3` | `1 / + / ◇` | Lightning magic (`14 / 21 / 30` power, bonus vs armored) |
| **Heal 1 / 2** | `3 / 5` | `2 / 2` | `1 / 1` | Restores `14 / 26` HP to an ally |
| **Aura 1 / 2** | `7 / 11` | `2 / 3` | `+ / ◇` | Restores `15 / 24` HP to all allies in area |
| **Boost 1 / Rally Cry** | `4 / 3` | `2 / 1` | `+ / +` | Grants `+20% ATK` (+DEF for Boost) for 2 rounds |
| **Slow / Pinning Shot** | `3 / 2` | `2 / 3` | `1 / 1` | Reduces target `AGI -3` (Slow) or `MOV -2` (Pinning) for 2 rounds |
| **Sun Slash / Heavy Cleave / Sky Piercer** | `2 / 2 / 2` | `1 / 1 / 2–3` | `1` | High-impact physical weapon arts (`1.3×–1.5×` ATK) |
| **Second Wind / Aegis Guard** | `2 / 3` | `Self / 1` | `1` | Restores `40–50%` max HP without needing consumables |

---

## 3. Combat, Turn Order & Sustain Rules (No Inventory Needed)

### Agility Initiative Queue
- Every alive unit (party & enemies) is ordered each round by **`AGI + tiny deterministic tie-break`**.
- A live **Turn-Order Portrait Strip** sits at the top of the battle screen showing the next 8 acting units so you can plan combos (e.g., *Aldric Boosts → Tilly charges → Mona finishes with Blaze 2!*).

### Core RPG Combat Math
- **1 HP = 100% Full Attack Power** (classic *Shining Force* heroism — wounded heroes stay dangerous!).
- **Physical Attack:**
  $$\text{BaseDmg} = \max\left(1,\ \text{ATK} - \lfloor \text{DEF} \times (1 + \text{LandEffect}) \rfloor\right)$$
  with `±10%` variance, **Critical Hit (`1.5×`)** chance (`10% + AGI/4%`), and **Double Attack (`2×`)** chance when `attacker.AGI >= defender.AGI + 5`.
- **Chance-Based Melee Counterattack:** Only `25%` chance on melee hits (`0%` against ranged 2–3 tile attacks or magic) — keeps combat punchy without *Advance Wars*-style counter-fear.
- **Magic Spells:** Deal fixed spell power (`Blaze 1: 12`, `Blaze 2: 20`, `Freeze 1: 14`, `Bolt 2: 22`, etc.) scaled lightly by caster Level (`+1` per 2 levels), **completely ignoring physical DEF** (magic resistance only on enemy mages/bosses).

### Map Sustain (Replacing Consumable Herbs)
- **Full Refresh Between Battles:** Every battle begins at `100% HP` and `100% MP`.
- **In-Battle Sustain:**
  1. **Sera** (*Heal / Aura*) + **Elder Aldric** (*Mending Light*) + self-heals on **Kaelen** & **Bram**.
  2. **Map Healing Shrines / Wells:** 1–2 glowing sanctuary tiles per map; ending a turn on one restores **+40% HP & +4 MP** (usable by any hero, creating fun map-control objectives).

---

## 4. Fair Proportional XP Formula (Zero Last-Hit Homework!)

No more 1 XP for doing 95% of the damage and 49 XP for stealing the kill:

1. **Proportional Damage XP:**
   $$\text{DamageXP} = \max\left(4,\ \text{round}\left(34 \times \frac{\text{DamageDealt}}{\text{TargetMaxHP}} \times \text{LevelScale}\right)\right)$$
   - `LevelScale` gently rewards fighting equal/higher-level foes (`0.7×` to `1.4×`).
   - Doing 95% of an enemy's HP yields **~32 XP**. Finishing the last 5% yields **~4 XP + a modest `+6 XP` KO bonus = 10 XP**. Everyone who contributes gets paid fairly!
2. **Support / Heal / Buff XP:**
   - Healing grants **`12 + round(14 × (HPHealed / TargetMaxHP))` XP** (12–26 XP per heal).
   - Multi-target buffs/heals (*Boost*, *Aura*) grant **`16 + 4 × alliesAffected` XP**.
3. **Shared Victory XP Pool:**
   - Winning a battle grants every deployed party member a flat **`+25 XP`** participation bonus (and benched members get `+15 XP`) so nobody ever falls permanently behind.
4. **Level-Up & Promotion:**
   - `100 XP = Level Up!` (carries over excess XP, pops a classic stat-gain card: `HP +3 · ATK +2 · DEF +1 · Learned Blaze 2!`).
   - At **Lv 10+**, promote at the Camp Sanctuary for an immediate stat boost, new promoted class title, gold-trimmed sprite, and top-tier spell/skill unlock.

---

## 5. Headquarters / Camp Flow (Between Battles)

A clean, zero-clutter **3-Station Camp Screen** (no blacksmith or inventory tabs needed!):
1. **⛺ War Tent (Party & Character Books):** Inspect all 9 heroes' full Character Books (stats, growth grades, upcoming spell learn-levels), choose your active deployment squad (up to 8 alongside Kaelen), and launch the next battle.
2. **⛪ Sanctuary (Promotion):** Promote any Lv 10+ hero with a celebratory promotion banner and stat-up reveal.
3. **🔥 Campfire (Story & Banter):** Optional short character scenes between battles that deepen the squad's personality.

---

## 6. Visual Direction — Locked: **Path C1 (\$0 In-House Hybrid, Asset-Driven)**

- **Asset-Driven Architecture (`public/chronicles/`):** Both the tactical map renderer and the full-screen battle cutaway load modular sprites/backdrops from `public/chronicles/`. That ships at **\$0 cost** today while keeping a clean drop-in slot if we ever want to plug in a paid 16-bit pixel pack later.
- **New Companion Portraits (4):** Generate cohesive portraits for **Kaelen** (Leader), **Sera**, **Rowan**, and **Bram** matching the existing 5 heroes (`wren`, `tilly`, `mona`, `percy`, `aldric`).
- **Full-Screen *Shining Force*-Style Battle Cutaways:** Painted biome backdrops (Dawnbridge, Sunken Shrine, Dark Spire) + high-detail combat art animated with lunge, hit-stop, weapon slash arcs, fire/ice/lightning/heal Canvas shaders, and rising XP/damage numbers.
- **Upgraded Tactical Map Tiles & Sprites:** Richer textured terrain tiles (grass, stone bridges, ruins, water, glowing Healing Shrines) + distinct 48×48 character sprites with idle bobbing and class silhouettes.

---

## 7. Playable 3-Battle Vertical Slice & Enemy Bestiary

### Vertical-Slice Enemy Archetypes
- **Ironhold Raider** (Lv 1–3, Melee Sword, balanced)
- **Crossbowman** (Lv 1–3, 2–3 tile Ranged, fragile)
- **Dark Acolyte** (Lv 2–4, casts *Blaze 1* / *Dark Heal*)
- **Armored Knight** (Lv 3–5, high DEF — prime target for Mona & Aldric's magic!)
- **Wyvern Scout** (Lv 3–5, Flyer — prime target for Rowan's *Sky Piercer* & Percy!)
- **Bosses:** *Captain Varek* (Battle 2 Armored Commander) & *Arch-Inquisitor Malakor's Avatar / Obsidian Warden* (Battle 3 high-HP multi-skill Boss).

### The 3 Vertical-Slice Battles
1. **Battle 1 — *Ambush at Dawnbridge*** (6 heroes vs. Raiders, Crossbowmen & 1 Dark Acolyte): Introduces the AGI Initiative Bar, 1 HP = 100% ATK, Tilly's 1–2 range Lance, Mona's *Blaze 1*, Sera's *Heal 1*, and a central Map Healing Shrine.
2. **Battle 2 — *The Sunken Shrine*** (7 heroes vs. Armored Knights, Wyvern Scouts, Acolytes & *Captain Varek*): Introduces **AoE Magic** (*Blaze 2* / *Boost 1*), Rowan's *Sky Piercer*, Percy's flying flanks, and Boss takedowns.
3. **Battle 3 — *Siege of the Dark Spire*** (Full 8-hero squad vs. Obsidian Boss + Elite Guard): Tests Lv 5–8 skill unlocks, proportional XP pacing, Map Shrines, and full HD-2D Boss Cutaway spectacle.
