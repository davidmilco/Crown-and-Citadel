# Crown & Citadel — 9.3 Roadmap: Identity Expansion (War Room Playlists, Branch Curiosity & Battlefield Beats)

> [!NOTE]
> **Baseline:** Crown & Citadel **v7.9.0** (plus **9.0–9.2** tighten / retention / polish work) already owns a strong fantasy tactics identity — sisters, shrines, weather, gates, land/air/naval domains, and a branching Vanguard vs Bulwark campaign.
> **9.3 Focus:** Expand that identity through **presentation and mission framing**, not roster bloat. War Room playlists, unchosen-branch curiosity, and battlefield beats that woods/rivers/gates alone cannot deliver. **Map Forge, Citadel Defense, banner cosmetics, and offline PWA** remain on **ROADMAP_8_0**.

---

## Core Design Principles
1. **Identity Before Inventory:** Prefer named playlists, domain chapters, and shrine/weather scripts over new recruitable chassis.
2. **No Trophy Punishment:** Exploring the unchosen campaign branch is curiosity and chronicle — never a completion trap.
3. **Audit Before New Terrain:** New tiles only after a map candidate audit proves existing terrain cannot create the readable fantasy beat.
4. **Defer Creator/Endless Tools:** Custom map editors, wave survival, and cosmetics stay on the existing 8.0 roadmap.

---

## Phased 9.3 Implementation Plan

### Phase 9.3.1 — War Room Playlists (`src/ui/WarRoomModal.tsx`, map/hero metadata)
- Add named skirmish **playlists** that preset map + recommended modifiers (+ optional hero hints):
  - **Siege Night** — gate-focused fortress maps, optional fog
  - **Island Hop** — archipelago / shoal maps emphasizing transports and air
  - **Naval Domination** — harbor/sea-heavy boards and weather that favors fleets
- Each playlist launches into existing 1P Fair CPU or 2P Hotseat flows with Starting Gold / Weather / Fog pre-filled but still editable.
- Keep the full map browser; playlists are shortcuts, not a replacement for `All (30)`.
- Optional: short blurb per playlist teaching the domain fantasy in one sentence.

### Phase 9.3.2 — Branch Curiosity (`src/data/campaign/`, Chronicle / Realm Map / War Room)
- After epilogue clear, invite the profile to sample the **unchosen** Vanguard or Bulwark path without invalidating trophies:
  - Chronicle entries or theater framing that acknowledge the mirror campaign
  - and/or a War Room **Mirror Campaign** playlist of the alternate-act maps
- Completion denominators and medal math must not require both branches for “full” story pride — curiosity is additive.
- Reuse existing map/mission definitions; do not duplicate the entire alternate act as mandatory content.

### Phase 9.3.3 — Battlefield Identity Beat (`src/data/maps/`, campaign scripts, terrain only if needed)
- Push existing fantasy language first on selected Act II+/War Room/Academy content:
  - **Shrine contest** missions that make War / Aegis / Sun shrines the strategic prize
  - **Weather-as-theme** missions (Alpine Gale, Stormy Seas, Heavy Rain as authored beats, not only War Room toggles)
  - **Domain chapters** that force air or naval roster flexibility for a stretch of maps
- Produce a short **Map Candidate Matrix** before any tile-set expansion: theme, choke points, balance, Act I purity (Act I stays classic).
- Add **new terrain only** where the audit shows woods / rivers / gates / shrines cannot deliver a readable high-fantasy beat players will understand in one glance (Fair AI + pathfinding + Codex/i18n required in the same change set if terrain is added).
- Explicitly **do not** implement Map Forge share codes, Citadel Defense waves, Royal Banner cosmetics, or Service Worker offline PWA here — see **ROADMAP_8_0**.
- Run `npm run typecheck`, `npm test`, and `npm run build`.

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **9.3.1** | War Room Named Playlists & Modifier Presets | 🔄 Planned |
| **9.3.2** | Unchosen-Branch Curiosity (Chronicle / Mirror Playlist) | 🔄 Planned |
| **9.3.3** | Battlefield Identity Beats + Optional Audited Terrain | 🔄 Planned |
