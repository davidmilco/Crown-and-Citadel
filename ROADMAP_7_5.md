# Crown & Citadel — 7.5 Roadmap: Secret Missions, Sister Masteries & Auto-Respawn

> [!NOTE]
> **Baseline:** Crown & Citadel 7.0 delivers animated split-screen cutscenes, live weather overlays, direct-click emerald Sun Cleric healing, ship wakes, micro screen-shake, tactile SFX, and difficulty-gated v6.0-aware Fair AI.
> **7.5 Focus:** Streamline Hero recovery with **Automatic 1-Turn Respawn**, and introduce **5 Hidden Secret Missions (1 per Theater)** that permanently unlock signature **Sister Mastery Abilities** usable going forward *and* retroactively on older missions.

---

## Core Design Principles
1. **Zero Unfair Guesswork:** Timed secret triggers are explicitly telegraphed in opening/early-turn dialogue (and failing them still lets you win the main battle). Tile-based secret triggers stand out visually with a shimmering golden Clue Marker on the map.
2. **Zero Duplicate Rewards Across Branches:** Every regional theater (Act I, II-A, III-A, II-B, III-B) unlocks a distinct permanent Mastery—rewarding players who explore both Vanguard and Bulwark via the Rebel Council.
3. **Tailored Onboarding:** Each Secret Mission introduces its new Mastery in dialogue, displays an in-battle **Mastery Coach Banner**, and shapes the map around showcasing that ability.
4. **Pure Engine & Vitest Proof:** All new mechanics (Auto-Respawn, Tandem Mount, Gale Swoop, Relentless Charge, Royal Aegis, Royal Citadel Blessing) live in `src/engine/` with full Vitest coverage.

---

## Phased 7.5 Implementation Plan

### Phase 7.5.1 — Automatic Hero Respawn
- When any Hero falls (`hp <= 0`), they sit out **1 turn** (`heroCooldown = 1`) and **automatically respawn at full HP** at the start of their realm's next turn on their Citadel (or the nearest open passable tile beside it if occupied)—for **0 Gold**, ready to act, with a **`★ <Hero> Returned!`** floating pop-up.
- Remove the manual "Re-Summon Hero (4,000G)" HUD button & AI action clutter (`slay_hero` missions still end immediately on Hero defeat).

### Phase 7.5.2 — Secret Mission & Sister Mastery Framework
- Persist `unlockedSecrets: string[]` and `unlockedMasteries: SisterMasteryId[]` per profile in `CampaignProgress` (IndexedDB).
- Support `isSecret?: boolean`, `unlocksMastery?: SisterMasteryId`, and `clueTile?: Coord` on `MissionDef`.
- Render a shimmering golden **Clue Marker** on special secret-trigger tiles on the battlefield, a pulsing golden **`★ Secret`** node on Theater Maps once discovered, and an in-battle **Mastery Coach Banner** explaining newly unlocked abilities.

### Phase 7.5.3 — Act I Secret (*The Timber-Keep Trail*, `x: 83, y: 59`) → Mona's *Arcane Ride-Along*
- **Trigger:** Capture the highlighted **lower-right Village** in Act I M4 (*Iron Valley*) → hoofprint clue dialogue → unlocks the hidden Eastern River-Bend Keep node after M4 victory.
- **Map & Deployment:** Winding river-and-woods pursuit toward the hidden timber-keep. Requires **Mona + your choice of Wren, Percy, or Tilly**.
- **Permanent Mastery (`mona_ride_along`):**
  - Mona can move onto an adjacent Sister (**Wren, Percy, or Tilly**) to mount up!
  - **Combined Mega-Unit:** `200 HP` max (`carrier.hp + mona.hp`), inherits the carrier's movement (Horse or **Flying** with Percy!), **attacks twice** and **counters twice**, and automatically overlaps both Sisters' Command Auras (`Sisterhood Pair Bond` + `2× Sister Resonance`).
  - **Dismount:** Splits remaining HP **equally** between both Sisters onto an adjacent passable tile and ends the unit's turn. If the combined unit falls, **both** Sisters retreat.

### Phase 7.5.4 — Act II Secrets → Percy's *Gale Swoop* (II-A) & Wren's *Royal Aegis* (II-B)
- **Act II-A Vanguard (*The Beacon Spire*, `x: 52, y: 49`):** Intercept the telegraphed Ironhold **Courier before Turn 5** in M8 → unlocks **Percy's *Gale Swoop*** (`percy_gale_swoop`: striking an enemy with another enemy directly behind them in a straight line hits **both** targets with only **½ counterattack damage**!).
- **Act II-B Bulwark (*The High Watch Ruin*, `x: 11, y: 15`):** Intercept the telegraphed Ironhold **Courier before Turn 5** in M8B → unlocks **Wren's *Royal Aegis*** (`wren_royal_aegis`: adjacent allies take **−20% damage** and passively heal **+2 HP/turn** at turn start).

### Phase 7.5.5 — Act III Secrets → Tilly's *Relentless Charge* (III-A) & *Royal Citadel Blessing* (III-B)
- **Act III-A Vanguard (*The Glacier Basin*, `x: 15, y: 31`):** Reach the glowing **Ancient Sun-Cairn** in M12 → unlocks **Tilly's *Relentless Charge*** (`tilly_relentless_charge`: once per turn on KO, Tilly refreshes her full movement & action—including when carrying her twin **Mona**!).
- **Act III-B Bulwark (*The River-Bend Hamlet*, `x: 63, y: 37`):** Secure the glowing **Sun-Vault Pier** in M12B → unlocks **Royal Citadel Blessing** (`royal_citadel_blessing`: all 4 Sisters start every battle with **+15 Valor** & **+10% stronger Pair Bonds**).

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **7.5.1** | Automatic 1-Turn Hero Respawn | ✅ Done |
| **7.5.2** | Secret Mission & Sister Mastery Framework | ✅ Done |
| **7.5.3** | Act I Secret (*The Timber-Keep Trail*) & Mona's *Arcane Ride-Along* | ✅ Done |
| **7.5.4** | Act II Secrets (*Beacon Spire* / *High Watch Ruin*) — Percy *Gale Swoop* & Wren *Royal Aegis* | ✅ Done |
| **7.5.5** | Act III Secrets (*Glacier Basin* / *River-Wall Dockyard*) — Tilly *Relentless Charge* & *Citadel Blessing* | ✅ Done |
