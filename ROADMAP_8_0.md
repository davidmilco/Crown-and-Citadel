# Crown & Citadel — 8.0 Roadmap: Creator Tools, Endless Modes & Outer-Game Content

> [!NOTE]
> **Baseline:** Crown & Citadel 7.0 completes the core tactical & sensory polish loop (animated cutscenes, live weather, direct-click healing, ship wakes, screen-shake, tactile SFX, and v6.0-aware difficulty-gated Fair AI).
> **8.0 Focus:** Outer-game replayability, player-created content, endless challenge modes, and meta-progression rewards.

---

## Phased 8.0 Implementation Plan

### Phase 8.1 — Map Forge (Custom Battlefield Editor & Shareable Codes)
- **Custom Map Engine & Compact Serialization (`src/engine/customMaps.ts`):**
  - Pure deterministic validator (requires both Citadels, valid bounds, passable spawns) and compact Base64/RLE **Share Code** encoder/decoder.
- **Interactive Map Forge UI (`src/ui/MapForgeModal.tsx`, `src/store/persistence.ts`):**
  - Paint terrain & properties, place starting Solaria & Ironhold armies, choose map size (`12×9`, `16×11`, `20×13`), save custom maps to IndexedDB, copy/paste Share Codes, and launch straight into **1P vs. Fair CPU** or **2P Hotseat**.

### Phase 8.2 — Citadel Defense (Endless Wave Survival Mode)
- Hold Solaria's Citadel against escalating Ironhold waves on a dedicated defensive fortress map, earning bonus gold & Veterans between waves, with a persistent **Best Wave** high score per profile.

### Phase 8.3 — War Chronicle & Commander Stats Dashboard
- Expand the Trophy / Profile screen with a crisp **Commander Stats Dashboard** (win rate by Sister, total Positional Crits landed, Veterans promoted, Puzzle Trials mastered, S-Rank progress bar).

### Phase 8.4 — Unlockable Army Banners & Royal Cosmetics
- Reward Campaign S-Ranks, Puzzle Mastery, and Citadel Defense milestones with selectable **Royal Banner Palettes** (Classic Solaria Cobalt, Golden Dawn, Crimson Guard, Twilight Arcane) that tint your army's trim and map flags.

### Phase 8.5 — True Offline PWA & Service Worker Caching
- Register a lightweight Service Worker (`public/sw.js` + registration in `src/main.tsx`) compatible with GitHub Pages (`base: './'`) so installed mobile/tablet/desktop builds launch and play 100% offline (Airplane Mode):
  - Precache the core app shell, portraits, and map artwork with stale-while-revalidate updates when back online.
  - Runtime-cache orchestral music tracks as they play (or optional "Download All Audio for Offline" toggle in `⚙ Settings`).

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **8.1** | Map Forge (Custom Battlefield Editor, IndexedDB Saves & Shareable Codes) | 🔄 Planned |
| **8.2** | Citadel Defense (Endless Wave Survival Mode & High Scores) | 🔄 Planned |
| **8.3** | War Chronicle & Commander Stats Dashboard | 🔄 Planned |
| **8.4** | Unlockable Army Banners & Royal Cosmetics | 🔄 Planned |
| **8.5** | True Offline PWA & Service Worker Caching (Airplane Mode Play) | 🔄 Planned |
