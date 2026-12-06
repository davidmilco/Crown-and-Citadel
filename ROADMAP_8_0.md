# Crown & Citadel — 8.0 Roadmap

> **Single Post-7.9 Roadmap** — Consolidates the high-value items from the former 7.9.5, 8.0, and 9.x plans into one focused release roadmap built on top of shipped **v7.9.0** (War Academy 2.0 + 30 Puzzles).
>
> **Core Pillars (Non-Negotiable):**
> - Pure `src/engine/` separation (zero React/DOM imports in simulation or AI)
> - **Fair AI Guarantee** — AI plays under the exact same Fog of War, gold, and damage rules as the player
> - **Four-Sister Parity** — Wren, Percy, Mona, and Tilly remain balanced co-leads
> - **100% EN / ES / PT-BR Parity** — All new UI, Codex, and mission text must ship in all three locales (`tests/i18n.test.ts`)
> - **Zero-Scroll Desktop HUD & Mobile Touch Ergonomics**

---

## Completed Foundations (Shipped Post-7.9.0)

These items from the former 9.x plans are **already built, verified, and pushed on `main`**:

### 8.0a — Truth-Sync Pass ✅ Complete
- Synced live content counts across documentation and UI (`18` recruitable units, `30` battlefields, `30` War Academy puzzles across 5 Wings).

### 8.0b — Complete EN / ES / PT-BR Localization & Public Profiles ✅ Complete
- Full Spanish (`es`) and Brazilian Portuguese (`pt`) coverage across `src/i18n/content.ts`, Codex, War Room, Recruit/Profile/Trophy/Campfire/Council modals, Combat Cutscenes, Hero Power Cut-Ins, all 30 War Academy trials (objectives + results), and all 3 Interactive Tutorial lessons (19 steps + coach bar).
- **Customizable Public Save Profiles:** Default `Commander 1–5` / `Comandante 1–5` slots with inline Rename and 8-Hero + Crown avatar picker while keeping 100% backward compatibility with existing IndexedDB save keys (`wren`, `percy`, `mona`, `tilly`, `guest`).
- Fixed mode-transition state bleed (`activePuzzleId` / `activeTutorialId` / `spriteLabMode`).

### 8.0c — Load-Time & Bundle Optimization ✅ Complete
- Code-split heavy hub and battle bundles (main JS chunk reduced from `1.12 MB` → `676 KB`).
- Lazy-loaded music tracks (`0.10 KB` metadata stubs) and compressed oversized audio assets (e.g., *Battle in the Winter* `10.5 MB` → `3.98 MB`).

---

## Remaining 8.0 Phases (Prioritized)

### Phase 8.1 — Accessibility & Readability Settings
**Goal:** Make Crown & Citadel comfortable and readable for every player without cluttering the default HUD.
- **Reduced Motion:** Damp screen shake, combat cutscene jolts, and ambient weather/combat particles.
- **Colorblind-Safe Indicators:** High-clarity faction markers, distinct tile-overlay patterns/shapes (move vs. attack vs. danger zone), and accessible contrast tokens.
- **UI Text Scale & High-Contrast Overlays:** Optional larger HUD/modal font scale and high-contrast selection/danger-zone borders.
- **Persistence:** Saved per-device in `SettingsModal.tsx` alongside existing audio/gameplay toggles, with full EN / ES / PT-BR labels.

---

### Phase 8.2 — True Offline PWA & Service Worker
**Goal:** 100% offline / Airplane Mode playability on desktop and mobile installs via GitHub Pages.
- Add a lightweight, cache-versioned `public/sw.js` compatible with relative GitHub Pages hosting (`base: './'`).
- **Precache:** App shell, core JS/CSS chunks, portraits, sprites, and theater maps.
- **Runtime Cache:** Audio tracks and secondary assets cached on first fetch with clean cache-invalidation on version bumps.
- Graceful update prompt or automatic activation without breaking in-progress quicksaves.

---

### Phase 8.3 — Grandmaster Fair AI Look-Ahead
**Goal:** Sharpen Tactician and Grandmaster AI into a genuinely rewarding late-game opponent while keeping Squire casual and **100% cheat-free**.
- **Transport Intelligence:** Smarter embark/unload positioning for Land Transports, Sea Transports, and Sky Transports near objectives and undefended flanks.
- **Capture-Threat Look-Ahead:** Recognize imminent HQ/production-building captures 1–2 turns ahead and prioritize blocking, contesting, or counter-capturing.
- **Multi-Action Turn Sequencing:** Order chip damage, artillery softening, hero power timing, and lethal finishers before blocking choke points.
- Verify with automated AI benchmark tests in `tests/` (zero Fog-of-War or economy cheats).

---

### Phase 8.4 — Epilogue Battlefield Refresh
**Goal:** Give the four-sister epilogue finales bespoke maps so the campaign's climax never feels recycled.
- Replace or substantially remix the **5 reused epilogue maps** in `src/data/campaign/epilogue.ts` and `src/data/maps/`.
- Preserve S-Rank par turns, starting economy fairness, Sage Mode hints, and localized mission titles/briefings (EN / ES / PT-BR).
- Verify all refreshed missions pass campaign structural and balance tests.

---

### Phase 8.5 — Living Fantasy Terrain (Paired Waygates & Cursed Bogs)
**Goal:** Add two iconic high-fantasy tactical terrain mechanics to late-game maps while keeping **Act I 100% pure** for new players.
- **Paired Waygates (Arcane Portals):** Linked teleport arches allowing infantry/cavalry flanking plays across choke points, with clear pair-color visual links on the canvas and hover preview.
- **Cursed Bogs:** Mire terrain that applies end-of-turn attrition damage (negated by **Sun Cleric** aura or **Wren's Royal Aegis**), creating meaningful risk/reward shortcuts.
- **Selective Placement:** Introduce only on audited Act II+ / Epilogue / War Room maps plus **2–4 War Academy showcase puzzles**.
- **Full System Integration:** Pathfinding, Fair AI evaluation, Sage Mode advice, Codex entries, and EN / ES / PT-BR localization.

---

### Phase 8.6 — Replayability Polish (Optional / Post-Core)
Pick-and-choose replayability additions after Phases 8.1–8.5 are complete:
- **War Room Playlists:** One-click thematic skirmish presets (`Siege Night`, `Island Hop`, `Naval Domination`) inside the War Room.
- **Post-Clear Challenge Flags:** Opt-in modifiers on already-cleared campaign missions (*Forced Fog*, *Low Gold*, *Ironman*) for veteran replay runs.
- **Citadel Defense (Endless Wave Survival):** Dedicated fortress-defense mode against escalating waves with a **Best Wave** high score saved per profile.

---

### Phase 8.7 — Thin Browser Smoke Suite
**Goal:** Catch real-browser regressions cheaply without duplicating engine unit tests.
- Add a minimal Playwright smoke suite covering **Title → Campaign**, **War Room**, and **War Academy** boot & first-turn interaction.
- Keep **Vitest** as the primary, fast source of truth for engine, AI, campaign, i18n, and puzzle verification.

---

## Phase Status Tracker

| Phase | Deliverable | Status |
| :--- | :--- | :--- |
| **8.0a** | Truth-Sync Pass (live counts across UI & docs) | ✅ Complete |
| **8.0b** | Complete EN / ES / PT-BR i18n + Customizable Public Profiles | ✅ Complete |
| **8.0c** | Load-Time & Bundle Optimization (code-splitting + audio compression) | ✅ Complete |
| **8.1** | Accessibility & Readability Settings | ✅ Complete |
| **8.2** | True Offline PWA & Service Worker | ✅ Complete |
| **8.3** | Grandmaster Fair AI Look-Ahead | ✅ Complete |
| **8.4** | Epilogue Battlefield Refresh (5 bespoke maps) | ✅ Complete |
| **8.5** | Living Fantasy Terrain (Paired Waygates & Cursed Bogs) | ✅ Complete |
| **8.6** | Replayability Polish (Playlists, Challenge Flags, Citadel Defense) | ✅ Complete |
| **8.7** | Thin Playwright Browser Smoke Suite | ✅ Complete |

---

## Intentionally Cut / Deferred

These ideas from earlier draft roadmaps were deliberately removed to protect playability, balance stability, and maintenance overhead:
- **Map Forge (Custom Editor & Share Codes)** — High UI/validation/maintenance cost with low ROI for solo/family play.
- **Mid-Battle First-Time Coach Popups** — The Interactive Tutorial, War Academy, and Sage Mode already teach cleanly without interrupting turn flow.
- **New Game+ / Rotating Weekly Challenges / Branch Curiosity Duplication** — Players can already replay missions and switch campaign branches freely without artificial timers.
- **Rewriting Existing Campaign Missions into 4 New Objective Types** — Risks destabilizing tuned S-Rank pacing, Fair AI behavior, and Sage Mode benchmarks.
- **Separate Stats Dashboard & Army Banner Palette Cosmetics** — The Trophy Room already surfaces core career stats; banner recolors risk hurting visual faction readability.
