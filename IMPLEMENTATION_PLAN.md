# Comprehensive Implementation Plan: Medieval Fantasy Tactical War Simulator

> [!NOTE]
> **Working Title:** *Crown & Citadel* (placeholder — easy to rename once the realm and factions are finalized).
> **Target Location:** `c:\Users\david\OneDrive\Desktop\tactical-wars`

---

## 1. Locked-In Design Decisions

| Area | Decision |
| :--- | :--- |
| **Setting & Theme** | High-Fantasy Medieval Warfare (knights, pikemen, battle mages, trebuchets, gryphons, dragons, war galleys, castles & fortresses) |
| **Tone & Story** | Classic *Advance Wars* / *Wargroove* — vibrant, character-driven, upbeat with genuine wartime stakes |
| **Visual Style** | 2D Pixel Art (top-down grid, crisp integer-scaled GBA/DS aesthetic) |
| **Core Systems** | **Unified Field Heroes** (Commanders fight directly on the map with Command Auras + chargeable Hero Powers), Economy & Production (Villages/Barracks/Aeries/Harbors), Land/Air/Naval combined-arms rock-paper-scissors, **Castle Gates & Wall Battlements** |
| **Streamlined Scope** | No mandatory stamina/ammo micromanagement or Fog of War in the core ruleset (engine remains extensible if ever added as optional modifiers) |
| **Campaign & Modes** | 25-Mission Branching Revolution Campaign (25 unique maps: Shared Act I M1–M5 → Rebel Council Choice → 10-mission Vanguard branch or 10-mission Bulwark branch) + War Room Skirmish |
| **Save System** | Local `IndexedDB` **Family Save Profiles** (Wren, Percy, Mona, Tilly, Dad/Guest) with isolated campaign progress, S/A/B/C ranks, branch choices, mid-battle quicksaves, and `.json` export/import |
| **CPU AI** | 4 fair skill tiers (**Squire**, **Captain**, **Tactician**, **Grandmaster**) — smarter tactics, zero resource cheating |
| **Combat Presentation** | Snappy on-map animations first; toggleable split-screen animated battle cutscenes added in a later phase |
| **Tech Stack** | TypeScript + React (HUD, menus, dialogue) + HTML5 Canvas 2D (pixel-art map & animations), Vite, Zustand, Vitest, local `IndexedDB` saves |
| **Art & Audio Path** | Procedural/generated pixel sprites & WebAudio chiptune/fantasy SFX during engine build, upgraded in dedicated polish phases |

---

## 2. System Architecture

The single most important architectural rule for a large tactics game is a **strict boundary between the pure game engine and the browser UI/renderer**.

```mermaid
flowchart TD
    subgraph UI["Presentation Layer (React + Canvas)"]
        ReactUI["React UI (Menus, HUD, Recruitment, Dialogue, Realm Map)"]
        Canvas["HTML5 Canvas 2D Renderer (Pixel Tilemap, Sprites, Auras, FX, Path Arrows)"]
        Audio["WebAudio Synth / Music & SFX Manager"]
    end

    subgraph Store["State & Persistence"]
        Zustand["Game Controller / Store"]
        Storage["IndexedDB (Campaign Progress, Quicksaves, War Room Ranks)"]
    end

    subgraph Core["Pure Simulation Engine (Zero DOM / React Imports)"]
        Engine["Rules Engine (Movement, Combat, Capture, Economy, Hero Auras & Powers, Siege Gates)"]
        Script["Mission Script & Event Trigger Runner"]
        Data["Static Registries (Units, Terrain, Heroes, Maps, Campaigns)"]
    end

    subgraph AI["CPU AI (Web Worker)"]
        Planner["Strategic Economy & Recruitment Planner"]
        Tactics["Tactical Utility, Threat Maps, Hero Positioning & Search"]
    end

    ReactUI <--> Zustand
    Canvas <--> Zustand
    Audio <-- Zustand
    Zustand <--> Storage
    Zustand --> Engine
    Engine --> Script
    Engine --> Data
    Zustand <--> AI
    AI --> Engine
```

### Why This Architecture Pays Off
1. **Deterministic & Testable**: The entire rules engine (`src/engine/`) runs in plain Node via Vitest with zero browser dependencies. Every combat formula, aura radius, gate breach, capture rule, Hero Power, and mission trigger can be unit-tested in milliseconds.
2. **Non-Blocking Smart AI**: Higher-tier AI runs in a **Web Worker** against cloned engine states, so even deep tactical calculations never stutter the 60fps canvas.
3. **Headless AI Benchmarking**: We can run hundreds of automated AI-vs-AI matches in the terminal to tune unit balance and verify that *Grandmaster* > *Tactician* > *Captain* > *Squire*.
4. **Effortless Save/Load & Undo**: Because `GameState` is a plain serializable JSON object, mid-battle quicksaves, turn undo, and bug-report state dumps are nearly free.
5. **Pixel-Perfect Canvas 2D**: Native HTML5 Canvas 2D with `imageSmoothingEnabled = false` and offscreen tile/sprite atlases gives razor-sharp pixel art, zero WebGL context-loss issues, tiny bundle size, and silky 60fps camera pan/zoom.

### Proposed Directory Layout

```text
tactical-wars/
├── src/
│   ├── engine/               # Pure TypeScript rules & simulation (no DOM/React)
│   │   ├── types.ts          # GameState, Unit, Hero, Tile, Realm, Action types
│   │   ├── combat.ts         # Damage formula, aura bonuses, counterattacks, preview
│   │   ├── pathfinding.ts    # Movement range (Dijkstra) & shortest path arrows
│   │   ├── actions.ts        # Reducer/executor for Move, Attack, Capture, Recruit, HeroPower, EndTurn
│   │   ├── economy.ts        # Gold income, healing, recruitment eligibility
│   │   ├── heroes.ts         # Command Aura calculation, Valor meter, Hero Powers & respawn
│   │   ├── triggers.ts       # Mission victory/defeat, gate breaches & scripted events
│   │   └── rng.ts            # Seeded PRNG for deterministic luck & replays
│   ├── ai/                   # Modular CPU AI (runs in Web Worker or headless)
│   │   ├── worker.ts         # Web Worker bridge
│   │   ├── influence.ts      # Threat maps, choke points, aura coverage, front-line detection
│   │   ├── economyAI.ts      # Recruitment & unit-composition counter logic
│   │   ├── tacticalAI.ts     # Move/attack/capture/hero scoring & multi-unit ordering
│   │   └── profiles.ts       # Squire / Captain / Tactician / Grandmaster configs
│   ├── data/                 # Data-driven content tables
│   │   ├── units.ts          # Unit stats & damage matrix
│   │   ├── terrain.ts        # Terrain defense stars, walls/gates & movement costs
│   │   ├── heroes.ts         # Playable Field Heroes, stats, Command Auras & Hero Powers
│   │   ├── maps/             # Skirmish & campaign map JSON/TS files
│   │   └── campaign/         # Act I–III missions, dialogue scripts, realm map
│   ├── renderer/             # HTML5 Canvas 2D pixel-art renderer
│   │   ├── spriteAtlas.ts    # Procedural pixel-art generator + image sheet loader
│   │   ├── tileRenderer.ts   # Auto-tiling terrain, castle walls/gates, animated water/banners
│   │   ├── unitRenderer.ts   # Idle animations, Hero aura rings, HP pips, realm recoloring
│   │   ├── fxRenderer.ts     # On-map combat animations, spells, explosions, floating numbers
│   │   └── camera.ts         # Pan, zoom, tile hit-testing, smooth follow
│   ├── audio/                # WebAudio procedural SFX + fantasy chiptune BGM player
│   ├── ui/                   # React components (HUD, Menus, Dialogue, War Room)
│   └── store/                # Zustand controller & IndexedDB persistence
├── tests/                    # Vitest unit, scenario & AI benchmark suites
└── scripts/                  # Headless AI tournament & map validation CLI tools
```

---

## 3. Core Gameplay & Combat Design

### 3.1 Combined-Arms Unit Roster (16 Core Units)

Every unit has a clear battlefield niche and hard counters — no redundant filler:

| Domain | Unit | Cost (G) | Move | Range | Primary Role & Counters |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Land** | **Swordsmen** | 1,000 | 3 (Foot) | 1 | Cheap capturer, frontline screen, mountain traversal |
| **Land** | **Pikemen** | 3,000 | 2 (Foot+) | 1 | Capturer + lethal anti-cavalry / anti-golem ambush in woods & mountains |
| **Land** | **Outriders** | 4,000 | 8 (Horse) | 1 | High-speed flanker, anti-swordsmen, early map & village control |
| **Land** | **War Wagon** | 5,000 | 6 (Wheel) | — | Armored transport carrying 1 Swordsmen/Pikemen for rapid capture pushes |
| **Land** | **Knights** | 7,000 | 6 (Horse) | 1 | Versatile armored frontline brawler & charger |
| **Land** | **War Golem** | 16,000 | 5 (Heavy) | 1 | Arcane-forged linebreaker; crushes Knights & Gates, vulnerable to Dragons/Siege |
| **Land** | **Ballista** | 6,000 | 5 (Wheel) | 2–3 | Cost-effective indirect bolt thrower; cannot move & shoot |
| **Land** | **Trebuchet** | 15,000 | 4 (Wheel) | 3–5 | Long-range siege engine; shatters Castle Gates & heavy armor, fragile if flanked |
| **Land** | **Battle Mage** | 8,000 | 5 (Foot) | 1 | Arcane striker that shreds Gryphons, Drakes, Dragons, and foot soldiers |
| **Air** | **Pegasus Skiff** | 5,000 | 6 (Air) | — | Airlifts 1 Swordsmen/Pikemen over walls, rivers, and mountains |
| **Air** | **Gryphon Riders** | 9,000 | 6 (Air) | 1 | High-mobility Knight & foot hunter; weak to Battle Mages & Wind Drakes |
| **Air** | **Wind Drakes** | 20,000 | 9 (Air) | 1 | Air superiority only; intercepts Dragons & Gryphons |
| **Air** | **Dragon** | 22,000 | 7 (Air) | 1 | Devastating fire-breath striker vs. ground & sea; vulnerable to Wind Drakes & Mages |
| **Naval** | **Longship** | 12,000 | 6 (Lander) | — | Carries up to 2 ground units across seas onto shoals |
| **Naval** | **War Galley** | 18,000 | 6 (Ship) | 1 | Anti-air & coastal escort vessel |
| **Naval** | **Galleon** | 28,000 | 5 (Ship) | 2–6 | Massive indirect coastal bombardment; cannot move & shoot |

*(Optional Act II/III late-game additions: **Kraken / Sea Serpent** with submerge/stealth and **Arcane Titan** for climactic siege missions.)*

### 3.2 Terrain, Castles & Properties
- **Natural Terrain**: Plains (`1★`), Woods (`2★`), Mountains (`4★`), Roads (`0★`), Bridges (`0★`), Rivers (Foot/Pikemen only), Shoals (`0★`, Longship landing zones), Sea (`0★`), Reefs (`1★`).
- **Fortifications (Castles & Siege Terrain)**:
  - **Castle Wall / Battlement** (`3★`) — impassable to cavalry/siege; Foot & Battle Mages can hold ramparts for high defense (air units fly over).
  - **Castle Gate** (Destructible structure, e.g. 100 HP) — blocks enemy ground movement until breached by Siege/Golems/Dragons; allied units can pass through freely.
- **Capturable Properties**:
  - **Citadel / Keep (HQ)** (`4★`, 1,000G/turn) — capturing an enemy Citadel wins the battle immediately.
  - **Village** (`3★`, 1,000G/turn) — taxes + heals allied ground units (+2 HP/turn for proportional gold).
  - **Barracks / Fortress** (`3★`, 1,000G/turn) — recruits Land units + heals ground units.
  - **Aerie / Mage Tower** (`3★`, 1,000G/turn) — summons/recruits Air units + heals air units.
  - **Harbor / Shipyard** (`3★`, 1,000G/turn) — builds Naval units + repairs ships.
- **Capture Rule**: Swordsmen & Pikemen reduce property capture points (20) by their current displayed HP (1–10). Moving off or being destroyed resets capture progress.

### 3.3 Transparent Combat Formula
Units have `100` internal HP displayed as `1`–`10` (rounded up, classic *Advance Wars* feel). Damage dealt by an attacker with base matchup value $B$, attacker Hero Aura/Power offense $A_{\text{Hero}}$ (default 100), small luck roll $L \in [0, 9]$, defender Hero Aura/Power defense $D_{\text{Hero}}$ (default 100), and defender terrain stars $T_D \in [0, 4]$:

$$\text{Damage} = \left\lfloor \left( B \cdot \frac{A_{\text{Hero}}}{100} + L \right) \cdot \frac{\text{HP}_A}{10} \cdot \frac{200 - \left( D_{\text{Hero}} + T_D \cdot 10 \cdot \frac{\text{HP}_D}{10} \right)}{100} \right\rfloor$$

- **Counterattacks**: Direct-combat defenders that survive immediately counterattack using their **reduced** HP. Indirect units never trigger or perform counterattacks.
- **Live Combat Preview**: Hovering over a target displays exact expected damage % and expected counter-damage % (including active Hero Aura bonuses) before committing.

### 3.4 Unified Field Heroes (Commanders on the Map)
Instead of separate off-map COs and hero units, **your Commander is your Hero unit on the battlefield** — zero overlap, maximum tactical tension:
- **Buffed Archetype**: Each Hero is a stronger, uniquely sprited version of a unit class (e.g., Paladin-Knight, Archmage, Gryphon Lord, War Golem Champion) with elevated base stats and a signature passive trait.
- **Command Aura (2–3 Tile Radius)**: While alive on the map, the Hero projects a visible pixel-art aura ring that buffs nearby allied units (e.g., +15% offense, +10% defense, or +1 siege range). Pushing your Hero forward empowers your frontline, but exposes them to focus-fire.
- **Valor Meter & Hero Powers**: Combat (especially within the Hero's aura or by the Hero themselves) charges their **Hero Power** (`100` Valor), unleashed directly from their position for dramatic one-turn swings (healing, movement surge, arcane strikes, or offensive/defensive rallies). All four playable sisters share strict `100` Valor and `+30%` total Command Aura stat parity.
- **Fallen Hero Rule**:
  - *Standard / Skirmish*: A defeated Hero retreats to the Citadel, resets their Valor Meter, and can be re-summoned at the Citadel after a 2-turn cooldown (for a modest gold cost).
  - *Campaign Boss / Story Missions*: Specific missions can flag **Hero-Must-Survive** (losing your Hero = immediate defeat, or slaying the enemy Dread Lord = immediate victory).

---

## 4. World, Realms, Heroes & Branching Story Campaign

> [!IMPORTANT]
> Full character profiles, the Four Sisters parity design, the **Vanguard ("Push On") vs. Bulwark ("Hold & Fortify")** branching campaign, and the 1-to-1 Mission-to-Map blueprint now live in **[CAMPAIGN_STORY_PLAN.md](file:///c:/Users/david/OneDrive/Desktop/tactical-wars/CAMPAIGN_STORY_PLAN.md)**.

### Summary
- **The Four Playable Field Hero Sisters (Kingdom of Solaria)**: **Wren** (Paladin-Knight / Shield), **Percy** (Gryphon Lord / Sky-Captain), **Mona** (Sun-Arcane Archmage / Tactician), and **Tilly** (Storm-Cavalry Champion / Vanguard Breaker) — balanced with identical power budgets and equal campaign spotlights.
- **The Antagonists (The Iron Crown)**: **Warden Garrick** (Honorable Ironhold Warlord), **Admiral Vespera** (Storm Archmage), **High Artificer Kael** (Siege & War Golem Engineer), and **High Regent Malakor** (Final Despot).
- **Branching 25-Mission Structure (5 Missions per Act, 15 per Playthrough)**:
  - **Shared Act I (Missions 1–5)**: Revolution & liberation of Solaria's heartland.
  - **The Rebel Council Choice**: Player chooses **Branch A — Vanguard ("Push On", Act II-A & III-A: Missions 6A–15A)** to dismantle Malakor's war machine and storm the Obsidian Keep, or **Branch B — Bulwark ("Hold & Fortify", Act II-B & III-B: Missions 6B–15B)** to hold the borders, win over Garrick, and shatter Malakor's desperate Grand Invasion at Solaria's Gates.
- **Story Delivery & Replayability**: Visual Novel dialogue overlay with pixel Hero portraits & expressions, mid-battle triggers/reinforcements, S/A/B/C mission grading, and `IndexedDB` persistence.

---

## 5. CPU AI Architecture (4 Fair Skill Tiers)

> [!IMPORTANT]
> **Fairness Guarantee:** The CPU plays by the exact same rules, gold income, damage formula, and Valor Meter charge rates as the human player. Difficulty scales purely through **tactical intelligence**, never hidden resource cheats.

### Core AI Pipeline (Per Turn, in Web Worker)
1. **Board Analysis (`influence.ts`)**:
   - Computes **Threat Map** (max enemy damage reachable per tile), **Control Map** (allied coverage), **Aura Coverage Map** (tiles maximizing allied units inside the Hero's Command Aura), **Capture & Siege Targets** (Citadel > Castle Gates blocking paths > Barracks/Aerie/Harbor > Village), and **Frontline/Chokepoints**.
2. **Hero Power & Positioning Evaluation**:
   - Positions the CPU Hero to maximize Command Aura value while staying outside lethal focus-fire zones.
   - Evaluates whether activating Hero Power / Grand Power this turn creates a high-value swing (enough units ready to strike, healable HP threshold, or lethal push).
3. **Unit Action Loop (`tacticalAI.ts`)**:
   - Generates all legal `(moveTile, action)` pairs per unit and scores them with a weighted utility function:
     - **Combat Value**: `(Enemy Cost × Damage%) - (Own Cost × CounterDamage%) + KillBonus + CaptureInterruptBonus + GateBreachBonus`
     - **Capture Value**: High priority for Swordsmen/Pikemen on Citadels, production buildings, then Villages.
     - **Positioning Value**: Terrain defense stars, staying within Hero Aura, advancing toward frontline/objectives, keeping Ballistas/Trebuchets outside enemy direct threat zones, screening fragile siege units with Knights/Pikemen.
4. **Recruitment Planner (`economyAI.ts`)**:
   - Maintains healthy Swordsmen/Pikemen count for capturing/screening, inspects player's army composition to recruit counters (e.g., recruits Battle Mages/Wind Drakes if player builds Gryphons/Dragons; recruits Trebuchets/War Golems against fortified walls or heavy Knights), and avoids blocking Barracks/Aeries with idle units.

### The 4 Difficulty Profiles

| Tier | Target Player | Tactical Behavior |
| :--- | :--- | :--- |
| **1. Squire** | Newcomers / casual story play | Evaluates each unit independently with noisy scoring, ignores enemy threat maps, rarely protects siege units, recruits simple preset mixes, pops Hero Power immediately when ready. |
| **2. Captain** | Classic campaign baseline | Solid fundamentals: prioritizes capturing villages, avoids clearly losing trades, keeps Hero near allies, retreats or merges heavily wounded units, recruits balanced combined-arms rosters. |
| **3. Tactician** | Experienced tactics players | Uses full Threat Maps, screens Trebuchets/Ballistas with frontline units, coordinates focus-fire to secure kills before counterattacks, counters player army composition, holds Hero Powers for high-impact turns. |
| **4. Grandmaster** | Veterans seeking a real test | Performs **multi-unit move-ordering & beam search** on key engagements (e.g., breaching a Gate or clearing a blocker so Knights/Hero can finish a Trebuchet, or executing multi-unit lethal Citadel-capture setups), denies enemy captures aggressively, and optimizes gold snowballing. |

---

## 6. Phased Implementation Roadmap

Each phase ends with a **working, playable build** and automated tests — no months of invisible plumbing.

- **Phase 0 — Project Bootstrap & Tooling** ✅ *Completed*
  - Initialize Vite + React + TypeScript + Vitest at `c:\Users\david\OneDrive\Desktop\tactical-wars`.
  - Set up clean folder structure, linting, path aliases, and automated test runner.
- **Phase 1 — Playable Core Vertical Slice (Land Combat + Field Hero + Castle Gate)** ✅ *Completed*
  - Implement pure `src/engine/` (grid, movement Dijkstra, path arrows, combat math, Hero Command Aura & Hero Power, counterattacks, capturing, destructible Castle Gate, turn cycle, win/loss) + full scripted battle replay test.
  - Build HTML5 Canvas 2D renderer with crisp procedural pixel-art tiles, auto-orienting bridges, castle walls/gates, unit & Hero sprites, aura ring overlay, camera pan/zoom, clickable minimap, and on-map combat animations.
- **Phase 2 — Full Combined Arms, Economy, Realms & Audio** ✅ *Completed*
  - Complete the 16-unit fantasy roster (Land, Air, Naval + War Wagon / Pegasus / Longship load & unload).
  - Implement Barracks, Aeries, Harbors, recruitment modal, gold income/domain-healing cycle, and WebAudio retro fantasy SFX.
- **Phase 3 — Tiered CPU AI & Skirmish Mode** ✅ *Completed*
  - Implement Web Worker AI with Influence/Threat Maps, Hero Aura positioning, Counter-Recruitment Planner, and all 4 fair difficulty profiles (Squire → Grandmaster) + headless mirror benchmark (`npm run ai:bench`).
  - Build the **War Room** setup screen with 5 starter skirmish maps.
- **Phase 4 — Story Engine, Realm Map & Save System** ✅ *Completed*
  - Build Visual Novel dialogue overlay (pixel portraits, 4 expressions, typewriter, skip), Mission Trigger engine, Campaign Realm Map hub, S/A/B/C Mission Ranking screen, and `IndexedDB` save/quicksave + full-viewport `100vh` shell.
- **Phase 5 — Branching 25-Mission Revolution Campaign (See `CAMPAIGN_STORY_PLAN.md`)** ✅ *Completed*
  - **Step 5A**: Built **Wren**, **Percy**, **Mona**, and **Tilly** (plus **Warden Garrick**, **Admiral Vespera**, **High Artificer Kael**, and **High Regent Malakor**) as Field Heroes with custom pixel portraits and strict four-sister power parity.
  - **Step 5B**: Built **Shared Act I (Missions 1–5)** + the interactive **Rebel Council Choice** (**Vanguard** vs. **Bulwark**) and 5-theater branching Realm Map (`RealmMapArt.tsx`), per-mission difficulty selector, and hidden `🛠 Dev` mode (`Ctrl+Shift+D`).
  - **Step 5C & 5D**: Built **Branch A — Vanguard ("Push On", Act II-A: M6A–M10A & Act III-A: M11A–M15A)** with 10 unique maps.
  - **Step 5E & 5F**: Built **Branch B — Bulwark ("Hold & Fortify", Act II-B: M6B–M10B & Act III-B: M11B–M15B)** with 10 unique maps.
- **Phase 6 — Pixel Art, Audio & UX Polish Pass** ✅ *Completed*
  - Added procedural 16-bit fantasy chiptune BGM sequencer (`src/audio/bgm.ts`) with 4 dynamic themes (Realm Map, Solaria Turn, Ironhold Turn, Hero Power) + music toggle.
  - Added 60fps pixel particle engine (`src/renderer/particles.ts`), glowing Command Aura outer borders, waving realm banners, damaged Castle Gate cracks, plains wildflowers, smooth camera glide, and non-blocking Turn Transition Ribbon.
  - Upgraded recruitment to a zero-scroll **Centered Tactical Recruitment Modal** (`RecruitModal.tsx`) with live pixel-art unit sprites and added **Family Save Profiles** (`ProfileModal.tsx`) with isolated saves and two-step Reset.
- **Phase 7 — Split-Screen Combat Cutscenes, Save Portability & Static Web Deployment** ✅ *Completed*
  - Added classic toggleable split-screen animated battle cutscenes (`CombatCutsceneOverlay.tsx` with `Player / All / Off` toggle and click-to-skip).
  - Added `.json` Save Export / Import inside `ProfileModal.tsx` (`exportAllProfilesJson` / `importAllProfilesJson`) for moving progress between devices.
  - Configured relative static deployment (`base: './'` in `vite.config.ts`), `dist/` production bundle, GitHub Pages auto-deploy workflow (`.github/workflows/deploy.yml`), and quick-start deployment guide ([DEPLOY.md](file:///c:/Users/david/OneDrive/Desktop/tactical-wars/DEPLOY.md)) for Netlify Drop, GitHub Pages, Cloudflare Pages, and home Wi-Fi LAN play.

### Post-Launch Expansion Roadmap (Phases 8–10)

- **Phase 8 — Tactile Gameplay & Family Play** ✅ *Completed*
  - **Smooth Tile-by-Tile Unit Movement**: Units smoothly walk, gallop, fly, or sail along their movement path with terrain-matched movement SFX (`playMoveSfx`).
  - **Enemy Danger Zone Overlay**: Added `computeDangerZone` in `pathfinding.ts` + toggleable **`⚠ Danger`** crimson hazard overlay in the Battle top bar.
  - **Undo Last Move ("Oops!" Button)**: Added safe 1-step **`↩ Undo`** (`Ctrl+Z`) for non-combat moves (`WAIT`, `LOAD`, `UNLOAD`).
  - **In-Game Unit Codex & Counter Guide**: Built tabbed `CodexModal.tsx` (**📖 Codex**) with live pixel sprites, portraits, terrain stars, and rules.
  - **Pass-and-Play 2-Player Hotseat (War Room)**: Added **`👥 2P Pass & Play (Hotseat)`** in `WarRoomModal.tsx` where Player 2 can pick any Sister or Commander and both players share full HUD/recruitment/Hero Power controls.
- **Phase 9 — Theater Biomes, Mobile/Tablet PWA & Trophy Room** ✅ *Completed*
  - **5-Theater Visual Biomes** (`src/renderer/biomes.ts`): Distinct map palettes across all 25 maps — sunlit *Solaria Heartland*, snowy *Sunspire Peaks*, tropical *Shattered Archipelago*, volcanic *Cinder Coast*, and dark basalt *Obsidian Citadel*.
  - **Mobile, Tablet & PWA Support** (`index.html`, `public/manifest.webmanifest`, `public/icon.svg`, `App.tsx`, `index.css`): 1-finger drag-to-pan, 2-finger pinch-to-zoom, thumb-friendly bottom Action Bar (with inline damage & counter-damage), collapsible `🗺 Info` sidebar drawer, responsive modals, and "Add to Home Screen" full-screen PWA icon.
  - **Per-Profile Trophy Room & Medals** (`TrophyModal.tsx`, `persistence.ts`): Tracks lifetime S-Ranks, battles won, enemies defeated, Dragons slain, Castle Gates breached, favorite sister, and 8 unlockable milestone badges per daughter.
- **Phase 9.5 — Tactical Clarity, Audio & Turn Flow Polish** ✅ *Completed*
  - **Next Ready Unit (`➤ Next (N)` / `Tab`)** & **Start-of-Turn Camera Return**: Smoothly cycles unacted units and glides the camera back to your Field Hero when your turn starts.
  - **On-Map Tactical Clarity**: Added matchup advantage pips (**`▲`** strong / **`▼`** weak) when a unit is selected, click-to-inspect enemy movement/attack ranges, visible **`⚑`** capture progress badges on partially captured properties, floating **`+2 HP`** turn-start repair numbers, off-screen map pan chevrons, and **`+Nk`** income-per-turn readouts.
  - **Classic Unit Merging (`MERGE_UNITS`)**: Combine two wounded same-type allied units into one healthy squad with proportional gold refunds for overflow HP.
  - **Warm 64-Step Biome Soundtrack & End Turn Confirmation**: Upgraded `bgm.ts` to 8 low-pass filtered 18–20s fantasy compositions with `⏭` track cycling, plus an **End Turn confirmation dialog** warning about unacted units and ready Hero Powers.
- **Phase 10 — Map Forge (Custom Map Editor) & Optional Challenge Modifiers** 🔄 *Planned Next*
  - **Built-In Map Forge**: Tile-painting editor to create custom castles, islands, and armies, save them locally into the War Room, and share them as `.json` map files.
  - **Optional War Room Modifiers**: Toggleable **Fog of War**, **Weather** (Clear / Rain / Snow), and **Starting Gold** presets.

---

## 7. Verification & Quality Strategy

- **Engine Unit Tests (`Vitest`)**: 28+ automated tests covering combat math, Hero Command Auras, Castle Gate breaching, capture rules, transport load/unload, AI skill tiers, 25-map integrity, and multi-profile persistence isolation.
- **Headless AI Benchmarks**: Automated side-swapped mirror matches (`npm run ai:bench`) verifying `Grandmaster > Squire` with zero resource cheating.
- **Production Static Build**: Verified with `npm run typecheck`, `npm test`, and `npm run build`.
