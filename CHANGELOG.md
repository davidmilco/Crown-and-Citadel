# Changelog — Crown & Citadel

## v7.9.0 — Documentation Truth-Sync & Load-Time (9.0.1 / 9.2.3)
- **Current product inventory (live registries):** **18** recruitable army units (10 land / 4 air / 4 naval) + 4 hero chassis, **30** War Room / campaign battlefields (`MAP_LIST`), **30** War Academy puzzle trials (5 wings), **35** authored campaign/secret/epilogue missions, and **95** Vitest cases passing (`2` optional Sage benches skipped).
- **Docs & hub sync:** Updated `README.md` Highlights and test-suite wording; Realm Map Dev Tools skirmish optgroup now uses `MAP_LIST.length` (no more hardcoded “25”); War Room filter already reports `All ({count})` from live map count.
- **Load-time (9.2.3):** React.lazy hub/battle overlays, deferred HD-2D `pixelRenderer` until battle, on-demand BGM `import()` per track, Sprite Lab / Sage Advisor dynamic imports, `react-vendor` + `renderer-battle` chunks — main JS ~**1.13 MB → ~627 KB** (gzip ~313 → ~172 KB). Re-encoded large BGM assets (winter battle ~10.3 MB → ~3.9 MB; soundtrack total roughly halved).
- Historical changelog entries below keep the counts that were true at those releases (e.g. earlier 16-unit / 25-map / 6-puzzle milestones).

## v7.7.0 — Multi-Language Localization (English, Spanish & Brazilian Portuguese)
- **7.7.1 Core i18n Engine & Live Switcher:** Zero-dependency, type-safe `src/i18n/` localization system with `localStorage` persistence, automatic browser-locale detection (`es*` → Español, `pt*` → Português BR), and an instant live **`🌐 EN | ES | PT`** pill switcher on the Title Screen, Realm Map, and Battle Menu.
- **7.7.2 Full Gameplay UI & Tactical Data:** Complete Neutral Latin American Spanish (`es`) and Brazilian Portuguese (`pt-BR`) translations for core screens, Recruitment Modal, Combat Forecast, Victory/Defeat modals, all 16 Army Units + 4 Hero chassis, 19 Terrains, 8 Hero Titles, 5 Sister Masteries, Difficulties, Weather, and Positional Crits.
- **7.7.3 All 35 Campaign/Secret Missions & 6 Puzzles:** Localized mission titles, subtitles, objectives, Mastery Coach tips, and War Academy puzzle titles/tags/hints across Act I, Vanguard, Bulwark, Secrets, and Epilogue.
- **7.7.4 Complete 376-Line Narrative Script:** Live dialogue & speaker localization across all 35 mission intros/victories/triggers, 3-part Interactive Tutorial, 31 World & Theater March Interludes, 18 Campfire Support conversations, and 16/16 Hero Clash Banter — verified by automated 100% EN/ES/PT-BR parity tests in `tests/i18n.test.ts`.

## v7.6.0 — HD-2D Sprite Craft & Interactive Sprite Lab
- **Finalized HD-2D Sprite Polish (3-Round Iterative Craft):** Upgraded all 8 Heroes and 16 Army Units with 8-direction faction-tinted Sel-Out ink contours + sunlit upper-left rim-light, terrain-tinted 2-ring grounded contact shadows, signature animated Hero regalia (sunburst crest, sky-wind ribbons, orbiting arcane motes, twin lance pennants, boss embers), rich faction contrast & saturation color pop, and `3×` supersampled top-down HD-2D rendering.
- **Cutscene-Only Pixel-Snap:** Split-screen Combat Cutscenes and Recruit icons render with crisp quantized pixel-snap edges while preserving smooth `3×` HD-2D curves on the top-down battlefield.
- **Interactive Sprite Polish Lab (Dev Mode `Ctrl+Shift+D`):** Added a standalone `16×10` all-units & all-heroes showcase map with live `[ / ]` pass switching, individual layer toggles, and zoom presets tucked cleanly behind `Ctrl+Shift+D` on the Title Screen.

## v7.5.0 — Secret Missions, Sister Masteries & Auto-Respawn
- **7.5.1 Automatic 1-Turn Hero Respawn:** Fallen Heroes now sit out 1 full turn and automatically respawn at full HP at the start of their following turn on their Citadel (or nearest open passable tile within radius 3) for 0 Gold, ready to act immediately; removed manual Re-Summon Hero HUD clutter.
- **7.5.2 Secret Mission & Sister Mastery Framework:** Persisted `unlockedSecrets` & `unlockedMasteries` in IndexedDB (active forward *and* retroactively on older missions), shimmering golden `✦` battlefield Clue Markers, pulsing golden `?`/`★` Secret Theater nodes, and in-battle Mastery Coach Banners.
- **7.5.3 Act I Secret (*The Timber-Keep Trail*) & Mona's *Arcane Ride-Along*:** Capturing Village `(20, 16)` in Act I M4 unlocks the eastern river-bend keep secret; Mona mounts Wren, Percy, or Tilly into a `200 HP` (`20/20`) mega-unit that inherits carrier movement, fires a 2-beat double-attack & double-counter (with sequenced Carrier → Mona cutscene & VFX), overlaps both Sisters' Command Auras & Pair Bonds, heals up to `200 HP` via Sun Clerics/properties/powers, splits remaining HP equally on dismount, and retreats both Sisters on KO.
- **7.5.4 Act II Secrets — Percy's *Gale Swoop* & Wren's *Royal Aegis*:** Intercepting the telegraphed Ironhold Courier by Turn 5 in M8A/M8B unlocks *The Beacon Spire* (Percy's **Gale Swoop**: strikes both the primary enemy and the unit directly behind with ½ counter damage) and the vertical `12×18` *High Watch Ruin* (Wren's **Royal Aegis**: adjacent allies take −20% damage and passively heal +2 HP/turn).
- **7.5.5 Act III Secrets — Tilly's *Relentless Charge* & *Royal Citadel Blessing*:** Reaching the glowing golden landmark tiles in M12A/M12B unlocks *The Glacier Basin* (Tilly's **Relentless Charge**: once per turn on KO, full extra move & attack — including while carrying her twin Mona!) and *The River-Bend Hamlet* (**Royal Citadel Blessing**: +15 starting Valor & +10% stronger Pair Bonds for all 4 Sisters).

## v7.0.0 — Visual Spectacle, Game-Feel Juice & Smart Fair AI
- **7.1 Animated Split-Screen Cutscenes & Live Weather FX:** Sweeping projectile/arcane/flame volley streaks, glowing `⚡ CRIT! (+15%)` banners, `★ Vet` badges, heavy impact box-shake in `CombatCutsceneOverlay`, plus live battlefield rain streaks (`Heavy Rain`), sea-spray gusts (`Stormy Seas`), and driving snow/wind ribbons (`Alpine Gale`).
- **7.2 Intuitive Healing, Living Sprites & Tactile Audio Juice:** Direct-click emerald healing on adjacent wounded allies (plus exact `before→after HP` readouts and auto-wait fix for Sun Clerics), animated ship water wakes, dynamic airborne wingbeat shadow pulse, damped micro screen-shake on Crits/KOs/Gate breaches/Hero Powers, and crisp Crit chimes, selection ticks, and turn-start horn cues.
- **7.3 v6.0-Aware Fair AI (Difficulty-Gated):** Tactician & Grandmaster actively hunt Positional Crits, protect/heal `★ Veterans`, and time AoE & Breakthrough Hero Powers smartly—while keeping Squire 100% beginner-friendly with all advanced flags disabled.

## v6.0.0 — Tactical Mastery & Public Release
- **6.1 Signature Hero Powers:** Distinct board-changing mechanics for all 8 Heroes (Wren *Aegis Shield*, Percy *Tailwind Gust*, Mona *Solar Starfall* AoE, Tilly *Twin Thunder Breakthrough*, plus Ironhold Boss twists).
- **6.2 Combat Depth:** In-battle **Unit Veterancy (`★`, +10% Atk/Def on KO)** and transparent **Positional Crits (+15% Atk: `Charge`, `Phalanx`, `High Ground`, `Flank Dive`)** surfaced live in the Combat Forecast and Battlefield Inspector.
- **6.3 Battlefield Ergonomics & Intel:** Persisted `1×/2×` Enemy Turn Speed toggle, live Army Size & Economy comparison bar, Desktop Right-Click cancel/undo, Tablet/Mobile Long-Press threat inspection, and Controls & Crits quick reference.
- **6.4 War Academy Puzzle Trials:** 6 handcrafted 1-turn tactical puzzles with Vitest 10-seed solvability proofs, collapsible hints, instant retry, and per-profile completion tracking.
- **6.5 Public Release Polish:** Clean hub presentation (Dev Tools tucked behind `Ctrl+Shift+D`), in-game Credits modal, root `README.md`, `LICENSE`, `CHANGELOG.md`, and mobile safe-area inset polish.

## v5.0.0 — Visuals & Gameplay Polish
- Readable enemy turn pacing (move → pause → attack), Valor accumulation rebalance, dedicated Defeat screen with Tactical Counsel, sharper Combat Forecast (`☠ KO!`, `✓ No Counter`), and smart post-battle Act returns + World Map next-Act fade-in.
- Aged-parchment World Map pins, unit-specific on-map attack projectiles/FX, Epilogue mid-battle triggers, full 16/16 Hero clash banter, War Room modifiers (Starting Gold, Weather, Fair Fog of War), persisted audio preferences, and Victory/Defeat fanfares.

## v4.0.0 — The Chronicle Update
- Connected 30-mission campaign narrative (*The Eclipse of the Sun-Crown*), 31 World & Theater March Interludes, Living Map Reveal ink trails, Codex Chronicle archive, unified 16-bit portraits, and inland hilltop Act III-B siege map.

## v3.0.0 — HD-2D Craft, Fair AI & Combined Arms
- 2× supersampled HD-2D sprites for all 8 Heroes & 16 army units, 4-tier Fair AI in Web Workers, 25 War Room maps, 2P Hotseat, Sisterhood Pair Bonds & 2× Resonance, Royal Armory Relics, and orchestral soundtrack.
