# Crown & Citadel — 2.0 Roadmap: Presentation, Polish & Story Depth

> [!NOTE]
> **Baseline:** **Crown & Citadel 1.0** is pushed and live on GitHub Pages (`https://davidmilco.github.io/Crown-and-Citadel/`).
> **2.0 Focus:** Elevate visual/audio presentation first (**Phases 2.1–2.3**), then deepen the Sisterhood story, character banter, and campaign lore (**Phases 2.4–2.6**).

---

## Core Architectural Guardrails (Carried from 1.0)
1. **Strict Pure Engine Boundary:** `src/engine/` remains 100% free of DOM/React/Audio imports; all game rules stay deterministic and unit-tested in Node via Vitest.
2. **Strict Four-Sister Parity:** Wren, Percy, Mona, and Tilly maintain identical power budgets, equal support-scene counts, and equal narrative spotlight.
3. **Incremental Playable Milestones:** Every phase ends with `npm run typecheck`, `npm test`, and `npm run build` green.

---

## Part 1 — Presentation & Polish 2.0

### Phase 2.1 — Living Battlefields (Animated Sprites, Biome Atmosphere & Hero Cut-In) ✅
- **2-Frame Map Unit Animations (`src/renderer/pixelRenderer.ts`)**
  - Add subtle frame-synced idle/march motion: bobbing infantry & knights, flapping wings on Gryphons/Wind Drakes/Dragons/Pegasus Skiffs, gentle wave bobbing on naval ships, and glowing arcane pulses on Battle Mages & Mona.
  - Keep animation smooth and readable (zero visual clutter; respects `isExhausted` dimmed state).
- **Ambient Biome Atmosphere (`src/renderer/particles.ts`, `src/renderer/biomes.ts`)**
  - Add lightweight ambient background particles per theater biome:
    - `solaria`: soft drifting golden sun-motes / dandelion seeds
    - `alpine`: gentle diagonal falling snowflakes
    - `archipelago`: coastal sea-spray sparkles
    - `cinder`: rising volcanic embers
    - `obsidian`: slow drifting dark ash & violet sparks
  - Render cleanly behind HUD overlays and scale gracefully with camera zoom.
- **Hero Power Dramatic Cut-In (`src/ui/HeroPowerCutIn.tsx`, `src/store/gameStore.ts`)**
  - Trigger a crisp ~1.1s non-blocking (click-to-skip) comic-style banner flash whenever a Hero Power activates, featuring the Hero's pixel portrait, power title, realm crest, and a golden **`2× SISTER RESONANCE`** burst when a sister is inside the aura.

### Phase 2.2 — Combat Cutscene 2.0 (`src/ui/CombatCutsceneOverlay.tsx`) ✅
- **Bespoke Hero Sprites in Cutscenes**
  - Pass `attackerHeroId` and `defenderHeroId` in `CombatClash` so Wren (white warhorse), Tilly (chestnut charger + lightning lance), Percy (Royal Gryphon), Mona (levitating sun-orb), and all 4 Ironhold commanders render with their custom hero sprites instead of generic unit icons.
- **Biome & Terrain-Matched Backdrops**
  - Draw pixel-art backdrop strips on each side matching the unit's actual tile (`plains`, `woods`, `mountain`, `wall`, `castle`, `sea`, `bridge`, etc.) tinted by the active map biome.
- **Attack-Type Visual Effects**
  - Tailor clash animations by unit archetype: arrow/bolt volleys (Ballista), arcing siege boulders (Trebuchet), arcane lightning/sunbeams (Battle Mage, Mona, Vespera), fire breath (Dragon), and steel slash/lance impacts (melee & cavalry).

### Phase 2.3 — Audio 2.0 & Turn Clarity (`src/audio/bgm.ts`, `src/audio/sfx.ts`) ✅
- **Smooth BGM Crossfades**
  - Replace hard track switches with smooth ~600ms volume fade-out/fade-in transitions across Title Screen, Realm Map, Battle themes, Ironhold Turn, and Hero Power.
  - Keep clean drop-in slots in `CUSTOM_AUDIO_URLS` for any additional custom MP3/OGG tracks (`realm_map`, `ironhold_turn`, `hero_power`, victory/defeat fanfares).
- **Expanded Combat & UI SFX (`src/audio/sfx.ts`)**
  - Add distinct WebAudio SFX profiles for archery, trebuchet launch/impact, arcane spells, dragon breath, gate cracking/breaching, and a shimmering chord for **2× Sister Resonance**.
- **"Replay Enemy Turn" (`src/store/gameStore.ts`, `src/App.tsx`)**
  - Record the CPU's last turn action sequence (`lastEnemyTurnReplay`) and add a compact **`↺ Replay`** button so players can re-watch what the enemy just did at 1× or 2× speed.

---

## Part 2 — Story & Sisterhood 2.0

### Phase 2.4 — Sister Campfire Supports (All 6 Pairings) ✅
- **Per-Profile Bond Progression (`src/store/persistence.ts`, `src/data/supports.ts`)**
  - Track mission deployments for all 6 Sister pairs (`wren+percy`, `wren+mona`, `wren+tilly`, `percy+mona`, `percy+tilly`, `mona+tilly`) per Family Profile, unlocking **Rank C → Rank B → Rank A** support conversations (18 scenes total; 9 per sister for strict parity).
- **Campfire Hub on the Realm Map (`src/ui/CampfireModal.tsx`, `src/ui/RealmMapScreen.tsx`)**
  - Add a **`🔥 Campfire`** button on the Realm Map with an unread badge when a new Sister Support unlocks.
  - Scenes play using the full Visual Novel dialogue overlay with portraits & expressions.
- **Trophy & Pair Bond Cosmetic Rewards**
  - Reaching **Rank A** unlocks a golden Pair Crest in the Trophy Room and a special Pair Bond title in the Battlefield Inspector.

### Phase 2.5 — Deeper Campaign Storytelling & Mid-Battle Drama ✅
- **Mid-Battle Boss & Sister Banter (`src/data/campaign/banter.ts`, `src/engine/triggers.ts`)**
  - Trigger short, punchy 2–3 line in-battle exchanges on key moments:
    - First combat clash between a Sister and an Ironhold Commander (Wren vs. Garrick, Percy vs. Vespera, Mona vs. Kael, Tilly vs. Malakor).
    - First Castle Gate breach on siege maps.
    - First **2× Sister Resonance** activation in a campaign playthrough.
- **Expanded Story Turning Points (`src/data/campaign/`)**
  - Enrich Act I Finale, the **Rebel Council** branch choice, Garrick's Bulwark turning point, and both Act III Finales with multi-sister discussions and partner-reactive lines.
- **Chronicle & Character Bios (`src/ui/CodexModal.tsx`)**
  - Add a **`📜 Chronicle`** tab to the Codex where players can browse unlocked story recaps, re-read unlocked Campfire Supports, and view full character dossiers for all 4 Sisters and all 4 Ironhold Commanders.

### Phase 2.6 — Expressive Portraits & Post-Game Epilogue *(Optional Capstone)* ✅
- **Expanded Portrait Expressions (`src/renderer/portraits.ts`)**
  - Add expressive variants (`determined`, `smiling`, `worried`) alongside existing expressions so briefings, boss clashes, and Campfire Supports feel even more alive.
- **"After the Crown" 4-Mission Epilogue**
  - Unlock a short 4-mission post-game mini-arc after clearing either branch—one spotlight chapter per Sister (leading up to all four together)—tying up Solaria's reconstruction and Ironhold's future.

---

## Verification Checklist (Per Phase)
- [ ] `npm run typecheck` — zero TypeScript errors
- [ ] `npm test` — all Vitest unit, campaign, and AI tests passing
- [ ] `npm run build` — clean production bundle for GitHub Pages
- [ ] Visual playtest in browser (desktop + mobile viewport)

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **2.1** | Living Battlefields (Animated Sprites, Biome Atmosphere, Hero Cut-In) | ✅ Completed |
| **2.2** | Combat Cutscene 2.0 (Bespoke Hero Sprites, Terrain Backdrops, Attack FX) | ✅ Completed |
| **2.3** | Audio 2.0 (Smooth Crossfades, Expanded SFX, Enemy Turn Replay) | ✅ Completed |
| **2.4** | Sister Campfire Supports (18 Scenes across all 6 Pairings) | ✅ Completed |
| **2.5** | Deeper Campaign Storytelling, Mid-Battle Banter & Chronicle Tab | ✅ Completed |
| **2.6** | Expressive Portraits & 5-Mission Post-Game Epilogue (4 Spotlights + Crown of Four) | ✅ Completed |
