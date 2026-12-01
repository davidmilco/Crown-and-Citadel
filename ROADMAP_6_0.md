# Crown & Citadel — 6.0 Roadmap: Tactical Mastery & Public Release

> [!NOTE]
> **Baseline:** Crown & Citadel 5.0 completes battle pacing, Valor rebalance, Defeat screen, smart Act returns, aged-parchment World Map cartography, unit attack projectiles/FX, Epilogue triggers & 16/16 Hero banter, War Room modifiers (Starting Gold, Weather, Fair Fog of War), and persisted audio + fanfares.
> **6.0 Focus:** Elevate **moment-to-moment tactical depth, unforgettable Hero Power identity, bite-sized Puzzle Trials, battlefield ergonomics (desktop + touch), and commercial-grade public release polish.**

---

## Core Architectural Guardrails
1. **Strict Pure Engine Boundary:** `src/engine/` remains free of DOM/React/Audio imports; all new mechanics (Signature Hero Powers, Veterancy, Positional Crits, Puzzle Trials) stay deterministic and Vitest-covered.
2. **Fair AI Guarantee:** The CPU evaluates and benefits from Veterancy, Positional Crits, and Signature Hero Powers under the exact same rules as the player—zero hidden cheats.
3. **Four-Sister Parity:** Wren, Percy, Mona, and Tilly each receive a distinct, high-impact Signature Hero Power mechanic of equal tactical value.
4. **Zero-Scroll UI Discipline:** Desktop and mobile/tablet layouts remain clean, readable, and touch-friendly.

---

## Phased 6.0 Implementation Plan

### Phase 6.1 — Signature Hero Powers (Board-Changing Identity)
Give each Hero Power a memorable active tactical twist beyond flat stat boosts (honored by both human and Fair CPU):
- **Wren (*Aegis Rally*):** Army heal + **Aegis Shield** (allies inside Wren's Command Aura gain extra damage mitigation through the enemy's upcoming turn).
- **Percy (*Gale Dive*):** +1 Air Move + **Tailwind Gust** (deals light AoE wind damage to nearby enemy air/ranged units or strips terrain advantage for the turn).
- **Mona (*Starfall Ward*):** **Solar Starfall** (calls down 2 HP AoE arcane damage on enemies within 3 tiles of Mona, capped at 1 HP non-lethal so it sets up tactical KOs) + arcane ward heal.
- **Tilly (*Twin Thunder*):** +1 Land Move + **Breakthrough** (Tilly refreshes her action once if she scores a KO or breaches a Castle Gate during Twin Thunder!).
- **Ironhold Bosses (Garrick, Vespera, Kael, Malakor):** Matching signature enemy power twists (fortify bulwark, tempest strike, siege overload, obsidian drain) with clear telegraphing in the Hero Power cut-in.

### Phase 6.2 — Combat Depth: In-Battle Unit Veterancy & Positional Crits
Make every single turn a rewarding micro-puzzle without bloating complexity:
- **In-Battle Unit Veterancy (`★ Veteran`):**
  - Any unit that scores a KO earns a **Veteran ★** badge on its sprite for the remainder of that battle (`+10% Atk / +10% Def`, shown clearly in the Inspector & Combat Forecast).
  - Makes protecting and healing experienced units with Sun Clerics deeply rewarding.
- **Transparent Positional Crits (`⚡ Crit`):**
  - Lightweight, readable positioning bonuses shown directly in the Combat Forecast:
    - **Knights / Outriders (*Charge*):** `+15% Atk` when moving 4+ tiles before attacking.
    - **Pikemen / Swordsmen (*Phalanx*):** `+15% Atk` when adjacent to another allied foot unit.
    - **Ballista / Trebuchet (*High Ground*):** `+15% Atk` when firing from a Mountain, Wall, or Citadel.
    - **Gryphon Riders / Wind Drakes (*Flank Dive*):** `+15% Atk` against an enemy with no adjacent allies.

### Phase 6.3 — Battlefield Ergonomics & Intel (Desktop + Touch)
- **Enemy Turn Speed Toggle (`1×` / `2×`):** One-click speed selector in the battle bar so players can enjoy readable pacing or breeze through large late-game enemy turns.
- **Army Power & Economy Comparison Bar:** Slim, scannable top-bar readout comparing Solaria vs. Ironhold unit counts and income/turn at a glance.
- **Desktop & Tablet/Mobile Input Polish:**
  - **Desktop:** Right-click anywhere to cancel selection or undo a staged move (`Esc` / `Ctrl+Z` parity).
  - **Tablet / Mobile:** Tap any non-reachable tile to cancel cleanly, thumb-friendly floating `✕ Cancel` & `↩ Undo`, and **long-press** on any tile or enemy unit to inspect stats & threat range without accidentally committing a move.
- **Quick Controls & Tactics Help Sheet:** Accessible 1-page reference inside the Battle menu / Codex.

### Phase 6.4 — Tactical Puzzle Trials ("War Academy")
- **6–8 Handcrafted 1-to-2-Turn Tactical Puzzles:**
  - Bite-sized, zero-grind scenarios teaching advanced mechanics (e.g., *Pegasus Drop Gate-Skip*, *2× Sister Resonance Lethal*, *Sun Cleric + Veterancy Hold*, *Charge Crit Breakthrough*, *Fog of War Woods Ambush*).
  - Instant 1-click **Retry Puzzle** button, completion stars persisted in IndexedDB, and accessible right from the Realm Map hub.

### Phase 6.5 — Public Release Polish & Packaging
- **Clean Hub Presentation:** Hide **🛠 Dev** behind `Ctrl+Shift+D` by default (still 1 shortcut away for testing) and tidy the Realm Map top bar so new players aren't overwhelmed in their first 5 minutes.
- **Project Documentation & Credits:** Root `README.md`, `LICENSE`, `CHANGELOG.md`, and an in-game **Credits & Attributions** modal (music, pixel craft, engine).
- **PWA & Resilience Polish:** Web App Manifest + 192/512 PNG icons so players can install **Crown & Citadel** to desktop/mobile home screens, safe-area inset polish for notched phones, and clean storage/import error banners.

---

## Verification Checklist (Per Phase)
- [ ] `npm run typecheck` — zero TypeScript errors
- [ ] `npm test` — all Vitest suites passing (including new deterministic tests for Signature Hero Powers, Veterancy, Positional Crits, and Puzzle Trials)
- [ ] `npm run build` — clean production bundle for GitHub Pages
- [ ] Playtest pass on desktop + mobile/tablet viewports

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **6.1** | Signature Hero Powers (Wren Aegis, Percy Gust, Mona Starfall, Tilly Breakthrough + Boss Twists) | ✅ Done |
| **6.2** | Combat Depth (In-Battle Unit Veterancy `★` & Transparent Positional Crits) | ✅ Done |
| **6.3** | Battlefield Ergonomics & Intel (Turn Speed `1×/2×`, Economy Bar, Desktop Right-Click & Touch Long-Press) | ✅ Done |
| **6.4** | Tactical Puzzle Trials ("War Academy" 1–2 Turn Scenarios) | ✅ Done |
| **6.5** | Public Release Polish (Hide Dev Behind Shortcut, README/Credits, PWA Icons & Mobile Polish) | ✅ Done |
