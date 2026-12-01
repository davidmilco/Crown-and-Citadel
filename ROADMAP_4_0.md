# Crown & Citadel — 4.0 Roadmap: The Chronicle Update (Connected Saga & Living Map)

> [!NOTE]
> **Baseline:** Crown & Citadel has its full 30-mission campaign (Act I, Vanguard II–III, Bulwark II–III, Epilogue), Shining Force-style illustrated portraits & dialogue boxes, HD-2D battlefield visuals, and progressive World/Theater Maps with planted banner pins.
> **4.0 Focus:** Elevate the campaign from individual battles into a **sweeping, connected fantasy saga**—with a larger-scale overarching mystery (*The Eclipse of the Sun-Crown*), **mission-to-mission and act-to-act March Interludes** (alternating Heroes, Villains, and direct Rival Parleys), and an **animated dot-by-dot map trail reveal** as each new mission unlocks.

---

## Core Guardrails
1. **Four-Sister Parity:** Wren, Percy, Mona, and Tilly share equal narrative spotlight, agency, and voice across every act.
2. **Dynamic Perspectives:** Mix **Solaria War Table** scenes, **Ironhold Villain Cutaways** (Malakor, Garrick, Vespera, Kael), and **Hero-vs-Villain Parleys** so every transition feels fresh and dramatic.
3. **Zero Friction:** Every interlude is 1-click skippable (`Skip ⏭`), auto-plays once on first unlock, and stays replayable in **Codex → Chronicle**.
4. **Strict Pure Engine Boundary:** Interlude scripts and map-reveal choreography live cleanly in `src/data/campaign/` and `src/ui/` with zero engine coupling.

---

## Phased 4.0 Implementation Plan

### Phase 4.1 — Story Bible & Full 30-Mission Arc (`STORY_BIBLE.md`)
- Establish the overarching plot (**The Eclipse of the Sun-Crown**: Malakor draining Solaria’s ancient Sun-Shrines to fuel Kael’s Runeforge and forge an Obsidian Crown).
- Define character arcs for all 4 Sisters (Wren, Percy, Mona, Tilly) and all 4 Ironhold commanders (Garrick’s honor vs. loyalty, Vespera’s ambition, Kael’s obsession, Malakor’s grand design).
- Map out every **mission-to-mission** and **act-to-act** connective beat across:
  - Opening Campaign Prologue → Act I (M1–M5) → Rebel Council Split
  - Vanguard Path (Act II Shattered Archipelago → Act III Obsidian Frontier)
  - Bulwark Path (Act II Solaria Borderlands → Act III Solaria’s Gates)
  - Post-Finale → Epilogue (After the Crown, E1–E5)

### Phase 4.2 — Living Map Reveal & Interlude Engine
- **Data & Persistence (`src/data/campaign/interludes.ts`, `src/store/persistence.ts`):**
  - Define typed `MapInterlude` entries keyed by trigger (e.g. `campaign_start`, `after_act1_m1`, `act_unlock_act2_vanguard`, etc.) with `perspective: 'solaria' | 'ironhold' | 'parley'` and `locationLabel`.
  - Track `seenInterludes: string[]` per player profile in IndexedDB.
- **Dot-by-Dot Map Trail Animation (`src/ui/RealmMapArt.tsx`, `src/ui/RealmMapScreen.tsx`, `src/index.css`):**
  - After clearing a mission and returning to the Theater Map:
    1. Play the post-mission **March Interlude** over the illustrated map.
    2. When dialogue finishes, animate the **curved hand-inked dotted trail dot-by-dot** toward the next landmark.
    3. Reveal the next mission’s **Crossed Swords & Parchment Scroll** with a crisp golden pop-in flourish!
  - On Act transitions, play the **Act Interlude** over the **Continental World Map** as the newly unlocked region illuminates.

### Phase 4.3 — Act I Connected Interludes & Opening Prologue
- Write & wire the **Campaign Opening Prologue** (before Mission 1) + all 4 **Act I mission-to-mission interludes** (`M1→M2`, `M2→M3`, `M3→M4`, `M4→M5`) + the **Act I Victory → Rebel Council** transition scene.

### Phase 4.4 — Vanguard & Bulwark Connected Interludes (Acts II & III)
- Write & wire all **Vanguard Path** interludes (Act II-A `M6→M7→M8→M9→M10`, Act II→III Obsidian Frontier transition, Act III-A `M11→M12→M13→M14→M15`).
- Write & wire all **Bulwark Path** interludes (Act II-B `M6→M7→M8→M9→M10`, Act II→III Solaria’s Gates transition, Act III-B `M11→M12→M13→M14→M15`, including Garrick’s turning point).

### Phase 4.5 — Epilogue Interludes & Codex Chronicle Archive
- Write & wire the **Post-Finale → Epilogue** transition and all 4 **Epilogue mission-to-mission interludes** (`E1→E2→E3→E4→E5`).
- Add a clean **Rewatch Interludes** section inside **Codex → Chronicle** so players can replay any unlocked story beat anytime.

---

## Verification Checklist
- [ ] `npm run typecheck` — zero TypeScript errors
- [ ] `npm test` — all Vitest suites passing (plus validation test ensuring every interlude references valid portrait/mission IDs)
- [ ] `npm run build` — clean production bundle
- [ ] Playtest: clearing a mission triggers the March Interlude → dot-by-dot trail animation → next mission pop-in on desktop & mobile

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **4.1** | Story Bible & Full 30-Mission Connected Arc (`STORY_BIBLE.md`) | ✅ Done |
| **4.2** | Living Map Reveal (Dot-by-Dot Trail Animation) & Interlude Engine | ✅ Done |
| **4.3** | Act I Prologue, Mission Interludes & Council Transition | ✅ Done |
| **4.4** | Vanguard & Bulwark Interludes (Acts II & III) | ✅ Done |
| **4.5** | Epilogue Interludes & Codex Chronicle Archive | ✅ Done |
