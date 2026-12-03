# Crown & Citadel — 7.8 Roadmap: Zero-Scroll UI, Unified `⚙ Settings` Modal, Mobile/Tablet Fit & i18n Polish

> [!NOTE]
> **Baseline:** Crown & Citadel **v7.7.0** ships Secret Missions & Sister Masteries (7.5), 3× HD-2D Sprite Craft (7.6), and full EN / ES / PT-BR localization (7.7).
> **7.8 Focus:** Eliminate horizontal clipping **and** tedious vertical scrolling across **phone (`375px–430px`)**, **tablet (`768px–1024px`)**, and **desktop (`1280px+`)** by consolidating cluttered action bars into a unified **`⚙ Settings` modal** and **`🏰 Hub` menu**, breaking long Codex/Chronicle lists into **zero-scroll sub-tabs**, and localizing every remaining Realm Map string.

---

## Core Design Principles
1. **Minimal, Breathable Action Bars (6 Buttons Max):** Stop cramming 12–13 buttons into one header row. Move preferences (`Language`, `Music/Track/Next`, `SFX`, `Cutscenes`, `Auras`) into a single pop-up **`⚙ Settings` modal** accessible from Title, Realm Map, and Battle.
2. **Zero-Scroll Modals via Sub-Tabs & Compact Grids:** Instead of dumping 31 Chronicle interludes + 8 dossiers or 18 units into a giant scrollable wall, slice them into 1-click sub-tabs (`Solaria | Ironhold | Act I | Act II | Act III | Epilogue`, `Land | Air | Naval`) so each view fits cleanly in the viewport.
3. **Zero-Scroll Viewport Lock:** Lock the Realm Map / World Map and Battle Screen to `100dvh` (`overflow: hidden`) so there is no awkward page scroll at any resolution.
4. **100% i18n Chrome Consistency:** Catch every straggler English label in the Realm Map, World Map, Chapter Tabs, Campfire, Trophies, and Settings Modal so **EN**, **ES**, and **PT-BR** have zero mixed-language buttons.

---

## Phased 7.8 Implementation Plan

### Phase 7.8.1 — Unified `⚙ Settings` Modal & Streamlined Action Bars
- **New `src/ui/SettingsModal.tsx`:** One clean, zero-scroll pop-up modal accessible from **Title Screen**, **Realm Map**, and **Battle HUD**, containing:
  - **Language:** `EN` | `ES` | `PT` pill selector.
  - **Audio:** Music ON/OFF, current track name + `⏭ Next Song` (during battle), SFX ON/OFF.
  - **Battle Preferences (when in Battle):** Combat Cutscenes (`You` / `All` / `Off`), Aura Rings (`ON` / `OFF`), `↺ Replay Enemy Turn`, and quick `📖 Codex` button.
- **Streamlined Realm Map Top Bar (`RealmMapScreen.tsx`):** Drops from **12 buttons → 6 clean buttons** at every resolution:
  - `👤 Profile`, `▶ Continue` (if quicksave exists), **`🏰 Hub`** popover/modal (housing `🔥 Campfire`, `🏆 Trophies`, `⚖ Council`, `🎓 Tutorial`, `🧩 Academy` — with an unread badge when Campfire/Council needs attention), `⚔ War Room`, `📖 Codex`, **`⚙`** (Settings), `⌂ Title`.
- **Streamlined Battle Top Bar (`App.tsx`):** Drops from **13 buttons → 6–7 tactical-only buttons**:
  - `← Map`, `➤ Next`, `★ Power`, `↩ Undo` (when available), `⚠ Danger`, `💾 Save`, **`⚙`** (Settings), `End Turn`.
  - Removes redundant desktop-only audio/cutscene/aura clutter and unifies desktop & mobile options into one `⚙ Settings` modal.
- **Title Screen Chrome (`TitleScreen.tsx`):** Replace multi-button corner chrome with compact `👤 Profile` + `⚙` (Settings) so even `360px` phones have generous breathing room.

### Phase 7.8.2 — Zero-Scroll Codex, Chronicle, Campfire & Trophies
- **Chronicle Sub-Tabs (`CodexModal.tsx`):** Split the monolithic Chronicle scroll wall into 6 crisp sub-tabs:
  - `Solaria (4)` — 2×2 compact dossier grid (zero scroll).
  - `Ironhold (4)` — 2×2 compact dossier grid (zero scroll).
  - `Act I` | `Act II` | `Act III` | `Epilogue` — 4–8 compact interlude cards per tab in a 2-column grid (zero scroll).
- **Units, Heroes & Terrain Sub-Tabs (`CodexModal.tsx`):**
  - **Units:** `Land (10)` | `Air (4)` | `Naval (4)` in a dense multi-column grid.
  - **Heroes:** `Solaria (4)` | `Ironhold (4)` in a 2×2 grid.
  - **Terrain:** `Tactical Rules` | `Terrain Guide` compact grid.
- **Campfire & Trophies Compact Fit (`CampfireModal.tsx`, `TrophyModal.tsx`):**
  - Tighten card padding into a 3×2 Campfire grid and 4×2 Trophy badge grid + 1-row stats strip so both modals fit without scrolling on desktop & tablet.

### Phase 7.8.3 — Zero-Scroll Realm Map, Pin Clamping & Remaining i18n Stragglers
- **Zero-Scroll Realm Shell (`index.css`):** Lock `.realm-shell` to `height: 100dvh; overflow: hidden;` with `flex: 1; min-height: 0;` map stage so World Map and Act Theater Maps never scroll off-screen.
- **Pin Clamping for Longer ES/PT Titles:** Use `font-size: clamp(...)` and `max-width` on `.map-node-label` so longer Spanish/Portuguese names (e.g. `★ Sendero del Fuerte Maderero`) never clip past the map frame edge on narrow screens.
- **Remaining i18n Stragglers (`RealmMapScreen.tsx`, `src/i18n/ui.ts`):** Localize `X / 35 Missions Cleared`, `Campfire`, `Trophies`, `Council: Vanguard/Bulwark`, `← World Map`, `Act I` / `Act II` / `Act III` / `Epilogue` chapter tabs, `Story`, `Hub`, and all `SettingsModal` labels in **EN**, **ES**, and **PT-BR**.
- **Battle HUD, 2-Beat Tandem Cutscene & Dialogue Mobile Fit (`CombatCutsceneOverlay.tsx`, `DialogueOverlay.tsx`, `index.css`):** Verify compact scaling on `< 640px` screens so Tandem follow-up banners and longer ES/PT dialogue wrap cleanly without overflow.

### Phase 7.8.4 — Multi-Breakpoint Verification & Polish
- Verify Title Screen, World Map, Act Theater Map, Settings Modal, Hub Menu, Codex/Chronicle Sub-Tabs, Battle HUD, and Tandem Cutscenes across **Phone (`390×844`)**, **Tablet (`768×1024` / `1024×768`)**, and **Desktop (`1440×900`)** in **EN**, **ES**, and **PT-BR**.
- Run `npm run typecheck`, `npm test` (including `tests/i18n.test.ts` parity checks for all new keys), and `npm run build`.

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **7.8.1** | Unified `⚙ Settings` Modal & Streamlined Action Bars (6 Buttons Max) | ✅ Complete |
| **7.8.2** | Zero-Scroll Codex & Chronicle Sub-Tabs + Compact Campfire/Trophies | ✅ Complete |
| **7.8.3** | Zero-Scroll Realm Map Fit, Pin Clamping & Remaining i18n Stragglers | ✅ Complete |
| **7.8.4** | Multi-Breakpoint Audit (Phone / Tablet / Desktop) & Verification | ✅ Complete |
