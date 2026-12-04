# Crown & Citadel — 7.8.5 Roadmap: "Sage Mode" (Act I Squire Tactical Advisor)

> [!NOTE]
> **Baseline:** Crown & Citadel **v7.8.0** offers a 4-tier Fair AI (`Squire` → `Grandmaster`) and a 4-lesson Tutorial, but young or first-time players in **Act I** can still feel overwhelmed connecting movement, capturing, terrain cover, unit counters, and Hero Powers during a real battle.
> **7.8.5 Focus:** Introduce **Sage Mode** — an on-demand, friendly **Old Royal Sage (Elder Aldric)** advisor available whenever playing **Act I on Squire difficulty** (with a clean eligibility gate so Act II/III can easily opt in later after feedback). With one tap, the Sage inspects the live battlefield using our **Grandmaster Fair AI** and gives a clear, visual, kid-friendly step-by-step recommendation in **EN, ES, or PT-BR**.

---

## Phased 7.8.5 Implementation Plan

### Phase 7.8.5.1 — Grandmaster Single-Step Advisor Engine (`src/ai/sageAdvisor.ts`, `tests/sage.test.ts`)
- Pure, deterministic `computeSageAdvice(state: GameState): SageRecommendation` powered by `chooseActionForDifficulty(state, 'grandmaster')`:
  - Returns a structured `SageRecommendation` (`kind`, `action`, `unitId`, `fromTile`, `toTile`, `targetTile`, `targetUnitId`, `recruitUnitType`, `terrain`, `critLabel`, `heroPowerName`, `expectedDamage`, `isKo`).
  - Clean `isSageModeEligible(missionId, difficulty)` gate: returns `true` for Act I (`act1_*`) on `'squire'` difficulty (leaving the door wide open to expand to Act II/III later).
- Full Vitest coverage in `tests/sage.test.ts`.

### Phase 7.8.5.2 — Elder Aldric Portrait (`public/portraits/sage.jpg`, `CharacterPortrait.tsx`)
- Generate a matching high-fantasy portrait for **Elder Aldric, Royal Sage of Solaria** and register `'sage'` in `PortraitId` + fallback canvas portrait renderer.

### Phase 7.8.5.3 — Standardized EN / ES / PT-BR Kid-Friendly Advice Templates (`src/i18n/`)
- ~12 standardized, warm, crystal-clear advice keys (`sage.heroPower`, `sage.capture`, `sage.attackKo`, `sage.attackCrit`, `sage.attack`, `sage.attackGate`, `sage.heal`, `sage.recruit`, `sage.moveCover`, `sage.moveAdvance`, `sage.endTurn`, etc.) parameterized with localized unit/terrain/power names.

### Phase 7.8.5.4 — Visual Battlefield Coach & Act I Squire HUD (`pixelRenderer.ts`, `App.tsx`, `index.css`)
- **`🧙 Ask Sage`** button in Battle Top Bar whenever `isSageModeEligible(activeMissionId, cpuDifficulty)` is true.
- **Canvas Guidance Overlay:** Smoothly pans camera to frame the move, draws a pulsing golden spotlight on the unit/building, a dashed animated golden march arrow to the destination tile, and a bouncing beacon on the target tile.
- **Compact Sage Coach Card:** Anchored cleanly at the bottom of the canvas with Elder Aldric's portrait, 1-sentence localized advice, **`👁 Show Me`** camera recenter button, and **`Got It`** dismiss button. Auto-clears as soon as the player acts!

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **7.8.5.1** | Grandmaster Single-Step `sageAdvisor` Engine & Vitest Suite | ✅ Complete |
| **7.8.5.2** | Elder Aldric Royal Sage Portrait & `CharacterPortrait` Integration | ✅ Complete |
| **7.8.5.3** | Standardized EN / ES / PT-BR Kid-Friendly Advice Templates | ✅ Complete |
| **7.8.5.4** | Glowing Canvas Path Overlay, Act I Squire HUD & Verification | ✅ Complete |
