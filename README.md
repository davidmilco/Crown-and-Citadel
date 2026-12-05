# Crown & Citadel

A **Medieval High-Fantasy** turn-based tactical war simulator inspired by *Advance Wars*, *Wargroove*, and *Shining Force* — built with TypeScript, React 19, HTML5 Canvas 2D, Zustand, Web Workers, WebAudio, and IndexedDB.

**[Play Live on GitHub Pages →](https://davidmilco.github.io/Crown-and-Citadel/)**

---

## Highlights
- **Branching Campaign (35 authored missions):** Lead the Four Sisters — **Wren**, **Percy**, **Mona**, and **Tilly** — across **Act I**, branching **Act II / III (Vanguard vs. Bulwark)**, **5 Secret Mastery** missions, and the 5-mission **Epilogue**, complete with illustrated World & Theater maps, Chronicle interludes, Campfire Supports, and S/A/B/C mission grading.
- **Combined-Arms Tactical Engine:** **18** Land, Air, and Naval unit types, Castle Gate sieges, Transports, Shrines, Supply Caches, **In-Battle Unit Veterancy (`★`)**, and transparent **Positional Crits (`⚡ Charge`, `Phalanx`, `High Ground`, `Flank Dive`)**.
- **8 Unique Heroes & Sisterhood Resonance:** Command Auras, overlapping Sisterhood Pair Bonds, 2× Sister Resonance, and board-changing **Signature Hero Powers** (*Aegis Rally*, *Gale Dive*, *Starfall Ward*, *Twin Thunder Breakthrough*, plus 4 Ironhold Boss powers).
- **4-Tier Fair AI Guarantee:** Squire, Captain, Tactician, and Grandmaster CPU tiers run in a background Web Worker using the exact same gold, income, combat math, weather, and Fog of War rules as the player.
- **War Room & War Academy:** **30** skirmish battlefields, 2P Pass & Play Hotseat, optional **Starting Gold**, **Battlefield Weather**, and **Fair Fog of War** modifiers, plus **30** mathematically verified 1-turn Tactical Puzzle Trials across five Academy wings.
- **Desktop & Touch Friendly:** Pan/zoom camera, Right-Click cancel/undo on desktop, Long-Press enemy range inspection on tablet/mobile, `1×/2×` enemy turn speed toggle, and installable PWA manifest.

---

## Controls
| Action | Desktop | Tablet / Mobile |
| :--- | :--- | :--- |
| Select / Move / Act | Left-Click | Tap |
| Cancel / Undo Move | Right-Click, `Esc`, or `Ctrl+Z` | Tap empty tile / `✕` / `↩ Undo` |
| Inspect Enemy Range | Click enemy unit | Long-Press (`0.4s`) on enemy/tile |
| Cycle Ready Unit | `Tab` | Next Unit button |
| Confirm Wait | `Space` | `✓ Wait` |
| Pan & Zoom | Drag / `WASD` / Arrows & Wheel | Drag & Pinch-Zoom |
| Dev Tools *(testing)* | `Ctrl+Shift+D` on Realm Map | — |

---

## Local Development
```bash
npm install
npm run dev        # Start local Vite dev server
npm run typecheck  # Strict TypeScript check
npm test           # Run full Vitest suite (95 deterministic engine, AI & puzzle tests; 2 optional Sage benches skipped)
npm run build      # Production build (dist/)
```

## License
MIT — see [LICENSE](./LICENSE).
