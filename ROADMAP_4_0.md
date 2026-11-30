# Crown & Citadel — 4.0 Roadmap: Public Release Readiness

> [!NOTE]
> **Baseline:** **Crown & Citadel 3.0** is content-complete (Shrines & Supply Caches, set-piece objectives, Sun Cleric + Sea Serpent, Royal Armory Relics) and deployable via GitHub Pages (`https://davidmilco.github.io/Crown-and-Citadel/`).
> **4.0 Focus:** Make the game **worthy of strangers on the open web**—safe exits, trustworthy saves, no prototype chrome, a real public front door, and polish that no longer feels like stubs next to the finished campaign.

---

## Core Architectural Guardrails (Carried from 1.0–3.0)
1. **Strict Pure Engine Boundary:** `src/engine/` remains free of DOM/React/Audio imports; rules stay deterministic and Vitest-covered.
2. **Fair AI Guarantee:** The CPU never cheats on gold, vision, or information the player lacks.
3. **Zero-Scroll UI Discipline:** New Settings / Credits / confirm dialogs stay compact on desktop and mobile.
4. **Public-Safe UX:** No silent data loss, no visible Dev spoiler controls in a normal session, and clear feedback when storage or audio fails.

---

## Explicitly Deferred (Not 4.0)
- **Phase 10 Map Forge** and Fog / Weather / Starting Gold modifiers (`IMPLEMENTATION_PLAN.md`)
- Online multiplayer / netcode
- Arcane Titan / Sea Serpent submerge
- Full canvas keyboard play and deep accessibility rewrite (light pass only in 4.5–4.6)

---

## Phased 4.0 Implementation Plan

### Phase 4.1 — Safe Exits & Path Home
- **Abandon-Battle Confirm (`src/App.tsx`, `src/store/gameStore.ts`):**
  - Leaving battle via **← Realm Map** (or equivalent) requires a confirm dialog when the mission is still in progress—warn that progress is lost unless Quicksave was used.
  - Mirror the care already given to **End Turn** confirmation.
- **Quit to Title (`src/ui/RealmMapScreen.tsx`, `src/App.tsx`):**
  - Add a clear **Title / Main Menu** path from Realm Map and from the battle menu so Title is not a dead-end first screen.
  - Mobile ⚙ menu gains Quit / Abandon alongside existing toggles.

### Phase 4.2 — Save Trust & Audio Prefs
- **IndexedDB Health (`src/store/persistence.ts`, UI toast/banner):**
  - When IDB is unavailable or open fails, show a persistent warning that progress will not survive refresh—do not fail silently into memory-only mode.
  - Surface save/write failures with actionable copy (try Export, or free browser storage).
- **Clearer Import Errors (`src/ui/ProfileModal.tsx`):**
  - Distinguish invalid JSON, wrong schema, and IO failures instead of a single “Invalid backup file.”
- **Persisted Audio Prefs:**
  - Remember BGM/SFX mute (and volume if added) per profile or globally across sessions—not only in-memory toggles.

### Phase 4.3 — Release Chrome (Hide Prototype Tooling)
- **Dev Mode Gate (`src/ui/RealmMapScreen.tsx`):**
  - Remove the always-visible **🛠 Dev** control from the Realm Map header in normal play.
  - Keep a non-obvious developer path (e.g. `Ctrl+Shift+D`) for unlock-all / jump-to-mission while testing.
- **Progress Math (`src/ui/TitleScreen.tsx`, profile/trophy surfaces):**
  - Fix hardcoded `/15` (and inconsistent denominators) so campaign + epilogue never show nonsense like `20/15`.
  - Use one coherent progress story (path length vs total content) across Title, Realm Map, and Profile.

### Phase 4.4 — Public Shell, Docs & Versioning
- **Title Front Door (`src/ui/TitleScreen.tsx`):**
  - Add compact **Settings** (BGM/SFX + volume), **Credits**, and a short **How to Play** entry.
  - Expose Export/Import (or link to Profile tools) from Title so returning players are not trapped on Realm Map-only flows.
  - Optional Privacy one-liner: saves stay local in the browser; no accounts.
- **Repo Hygiene:**
  - Root **README** (play URL, `npm run dev` / `build` / `test`, family profiles, Export/Import, mobile notes).
  - **LICENSE** and in-game/repo **audio & art credits** for custom tracks and key art.
  - Bump [`package.json`](package.json) to **`4.0.0`**, stamp Title `v4.0`, and add a short **CHANGELOG**.

### Phase 4.5 — Feel Finished (Defeat, Hub Audio, Boot)
- **Defeat Screen (`src/ui/VictoryRankModal.tsx`):**
  - Give defeat distinct framing from victory: tip or retry guidance, clear **Retry / Retreat** actions—not a stub win modal with flipped text.
- **Remaining BGM Slots (`src/audio/bgm.ts`):**
  - Priority: real custom track for **`realm_map`** (most-visited hub).
  - Optional: `ironhold_turn`, `hero_power`, and victory/defeat fanfares when assets are ready.
- **Boot Shell (`index.html`, `src/main.tsx` / `App.tsx`):**
  - Lightweight splash/loading shell so first paint is not a blank `#root` while modules and audio hydrate.
- **Light A11y Pass:**
  - Battle canvas `aria-label`; respect `prefers-reduced-motion` for particles/cutscenes where cheap.

### Phase 4.6 — PWA Hardening
- **Installable Icons (`public/`, `manifest.webmanifest`):**
  - Add PNG **192** and **512** icons suitable for Android/Chrome “Add to Home Screen” (keep SVG where useful).
- **Offline Shell:**
  - Lightweight service worker caching the app shell so a revisit offline does not hard-fail (honest offline story).
- **Safe Areas (`src/index.css`):**
  - Honor `env(safe-area-inset-*)` so notch / home-indicator devices do not clip HUD chrome.

### Phase 4.7 — Epilogue Light Polish
- **Less Rematch Theater (`src/data/campaign/epilogue.ts`, map intros):**
  - Keep map reuse if needed, but give each epilogue mission unique intro battle logs and **at least one mid-battle trigger beat**.
  - Fill sparse banter gaps that epilogue matchups hit (e.g. missing clash pairs in `src/data/campaign/banter.ts`).
- **Not required for 4.0:** five fully unique epilogue maps (nice-to-have if time allows).

---

## Verification Checklist (Per Phase)
- [ ] `npm run typecheck` — zero TypeScript errors
- [ ] `npm test` — all Vitest suites passing
- [ ] `npm run build` — clean production bundle for GitHub Pages
- [ ] Playtest: desktop + mobile viewport; leave-battle confirm; Title reachable; Dev hidden; storage warning if IDB blocked

---

## Phase Status Tracker

| Phase | Milestone | Status |
| :---: | :--- | :---: |
| **4.1** | Safe Exits & Quit to Title | 🔄 Planned |
| **4.2** | Save Trust, Import Clarity & Persisted Audio Prefs | 🔄 Planned |
| **4.3** | Hide Dev Mode & Fix Progress Math | 🔄 Planned |
| **4.4** | Public Shell (Settings/Credits/How to Play) + README/LICENSE/Version | 🔄 Planned |
| **4.5** | Defeat Polish, Realm Map BGM, Boot Shell & Light A11y | 🔄 Planned |
| **4.6** | PWA Icons, Offline Shell SW & Safe-Area Insets | 🔄 Planned |
| **4.7** | Epilogue Light Polish (Logs, Triggers, Banter Gaps) | 🔄 Planned |
