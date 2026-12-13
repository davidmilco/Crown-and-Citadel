# Crown & Citadel — 9.0 Roadmap

> **Theme:** *The Iron Crown & Anti-Stalemate Expansion* — Peak polish for Classic *Crown & Citadel* gameplay, eliminating late-game mop-up drag and turtle-hero stalemates while expanding replayability with Citadel Defense 2.0 and a Villain-POV Mini-Campaign.
>
> **Core Pillars (Non-Negotiable):**
> - Pure `src/engine/` separation (zero React/DOM imports in simulation or AI)
> - **Fair AI Guarantee** — AI obeys identical combat, Guard Exhaustion, Surround, and Fog-of-War rules
> - **100% EN / ES / PT-BR Parity** (`tests/i18n.test.ts`)
> - **Zero-Scroll Desktop HUD & Mobile Touch Ergonomics**

---

## Phase 9.1 — Anti-Stalemate Combat & Battle Pacing Overhaul
**Goal:** Replace boring turtle-hero standoffs and late-game cleanup chores with exciting, decisive tactical momentum — no anticlimactic "AI surrenders" popups.

### 1. Cracking High-Defense Heroes (Team Takedowns)
- **Guard Exhaustion (Per-Turn Counterattack Decay):**
  - Track `defendedCountThisTurn` on each unit (reset at start of every turn).
  - 1st melee defense in a turn: **100%** counterattack power.
  - 2nd melee defense in the same turn: **50%** counterattack power.
  - 3rd+ melee defense in the same turn: **0%** counterattack (**Guard Broken!**).
  - Surfaced clearly in the combat preview modal and floating battle badges so players can plan tank-first → striker-pile-on combos.
- **Surround / Flanking Defense Shred:**
  - When a defender is adjacent to **2+ enemy units**, each extra adjacent attacker strips **-1 Terrain Defense Star** (min 0), letting coordinated encirclements crack even 4-star Citadels and Mountains.

### 2. Exciting Endgame Momentum (No Boring Mop-Up)
- **Pursuit / Rout Surge:**
  - Automatically triggers when the opposing realm has lost all production buildings (`barracks`, `aerie`, `harbor`) and is down to ≤ 3 units (or its Hero is fallen with ≤ 2 units left).
  - Fires a celebratory **"⚔ PURSUIT! ROUT THE ENEMY!"** banner:
    - Winning realm gains **+2 Movement** and **2× Valor charge**.
    - Cornered stragglers suffer **Broken Morale (`-25% Def`)**.
  - Lets the player sweep the board in 1–2 exhilarating turns and land the finishing blow themselves.
- **Turbo Enemy Turn (`4×` / Hold-to-Skip):**
  - Add a `Turbo` speed option alongside `1×` / `2×` (plus hold Space/click to fast-forward) so late-game CPU turns on large maps resolve in ~1 second.

### 3. Live Pre-Move Tactical Feedback
- **Waygate Pair Link Line:** Hovering or selecting a unit near a Waygate draws a glowing arc to its paired exit portal.
- **Cursed Bog Hazard Warning:** Hovering a destination on a Cursed Bog shows a clear mire-attrition icon (or a green ward shield when protected by an adjacent Sun Cleric / Wren's Royal Aegis).
- **Pre-Move `CRIT!` Tile Badges:** Telegraph positional crits on hovered destination tiles *before* staging the move.

---

## Phase 9.2 — Citadel Defense 2.0 (Roguelite Fortress Survival)
**Goal:** Elevate Citadel Defense into a deeply replayable "one more run" mode.
- **3 Selectable Fortresses:**
  1. *Oathkeeper's Bastion* (Classic twin-gate land keep)
  2. *Horizon Bastion* (Coastal island keep with naval & aerial waves)
  3. *Arcane Sanctum* (Paired Waygates + Cursed Bog flank approaches)
- **Turn-Based Wave Timer + Boss Waves:**
  - Next wave arrives every **3 turns** *or* immediately upon routing the current wave (eliminating infinite gold stalling).
  - **Boss Waves every 5th wave:** Garrick (Wave 5), Vespera (Wave 10), Kael (Wave 15), and Malakor (Wave 20+) lead elite reinforced assaults.
- **Between-Wave Tactical Boons (Pick 1 of 3):**
  - After clearing a wave, choose 1 of 3 run-long or instant boons (e.g., *+1 Cavalry Move*, *Free Sun Cleric*, *+15% Crit Damage*, *Citadel Repair +20%*, *+25 Valor Surge*, *+2,000G War Chest*).
- **Per-Fortress Best Wave Tracking:** Persisted per profile in IndexedDB and displayed in War Room & Trophy Room.

---

## Phase 9.3 — The Iron Crown Mini-Campaign (Villain-POV)
**Goal:** Put the other half of the cast — **Garrick, Vespera, Kael, and Malakor** — in the player's hands using their existing portraits, sprites, and Hero Powers.
- **4–5 Curated Missions** accessible from a dedicated *"Iron Crown"* tab on the Realm Map:
  1. *Garrick's Border March* (Lead: Garrick — fortified line breakthrough)
  2. *Vespera's Tempest Armada* (Lead: Vespera — island & aerial strike)
  3. *Kael's Foundry Gambit* (Lead: Kael — siege & War Golem showcase with Waygates)
  4. *Malakor's Iron Decree* (Lead: Malakor — grand combined-arms assault)
  5. *(Optional Finale)* *The Four Wardens* — all 4 Ironhold Commanders together!
- Full intro/victory dialogues, S-Rank grading, Fair AI opponent (Solaria Sisters!), and EN / ES / PT-BR localization.

---

## Phase 9.4 — Living Terrain Showcase & Slow-Map Balance Pass
**Goal:** Bring v8.0's Waygates & Cursed Bogs into the spotlight and tighten the slowest late-game maps.
- Add **Paired Waygates** and **Cursed Bogs** selectively to 2–3 Act II/III and War Room maps (keeping Act I 100% pure).
- Add **2–4 War Academy Living Terrain Showcase Puzzles** teaching Waygate flanks and Cursed Bog + Sun Cleric wards.
- Tighten pacing on the 3 slowest naval/shrine maps (`act2a_m6`, `act2a_m10`, `ep2_percys_horizon`) so they resolve cleanly in 10–15 turns instead of 24–25.

---

## Phase 9.5 — Verification & Regression Suite
- Unit tests for Guard Exhaustion, Surround Defense Shred, Pursuit Rout Surge, Citadel Defense 2.0 Boons & Boss Waves, and Iron Crown mission validation.
- Full Sage Mode campaign audit (`SAGE_CAMPAIGN=1`), `tests/i18n.test.ts` (100% EN/ES/PT-BR parity), `npm run build`, and Playwright smoke pass.

---

## Phase Status Tracker

| Phase | Deliverable | Status |
| :--- | :--- | :--- |
| **9.1** | Anti-Stalemate Combat & Battle Pacing Overhaul | ✅ Complete |
| **9.2** | Citadel Defense 2.0 (3 Fortresses, Boss Waves, Boons) | ✅ Complete |
| **9.3** | The Iron Crown Mini-Campaign (4–5 Villain-POV Missions) | ✅ Complete |
| **9.4** | Living Terrain Showcase & Slow-Map Balance Pass | ✅ Complete |
| **9.5** | Verification & Regression Suite | ✅ Complete |
