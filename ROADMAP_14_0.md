# Roadmap 14.0 — Living & Breathing Towns (Timbermill Village Pilot)

> **Goal:** Transform **Timbermill Village** (Camp 1) from a single static `20×11` screen into a **full-scale *Shining Force I*–style explorable town** with a scrolling camera, enterable buildings with room transitions, wandering & reactive NPCs, and reusable tile/building kits that will later power **villages, port towns, abbeys, and castles** across all three Books.
>
> **Coexistence:** All other 14 hubs keep working on their existing painted maps untouched while we build, playtest, and perfect the tile-based town engine on **Timbermill Village** first.

---

## 1. Architecture Decision: Tile-Based Scrolling Town vs. Static Painted Image

| Dimension | Static Painted Backdrop (v12.0–13.x) | **Tile-Based Scrolling Town + Interiors (v14.0)** |
| :--- | :--- | :--- |
| **Scale & Exploration** | Single fixed `16:9` screen; feels like a hub diorama | **True *Shining Force I* scale (`36×26` exterior + interiors)** with smooth camera following Kaelen |
| **Enterable Buildings** | Hard to align doors to perspective paintings; every interior needs a bespoke painting | **Seamless door transitions!** Step on any doorway → fade into interior grid → exit back to exact doorstep |
| **Reusability (Villages, Castles, Abbeys, Ports)** | Every new town requires a full repaint + manual collision mask | **Modular kits!** Exterior & interior tile packs reuse cleanly across villages, ports, abbeys, and castles |
| **Visual Cohesion** | Sprites sit on top of perspective art | **100% unified 16-bit HD-2D style** sharing the exact same tile scale & lighting as our v13.5 battlefields |
| **Living World Feel** | Static background | **Animated river water, flickering lanterns, wandering NPCs, Y-sorted sprites, & reactive `afterBattle` dialogue** |

**Recommendation:** **Scrolling Tile-Based Engine (`ChroniclesTownCanvas.tsx` v2)** with multi-room transitions and reusable tile/building kits.

---

## 2. Timbermill Village Master Layout (`36×26` Exterior + 4 Interiors)

### Exterior Districts (`36×26` tiles — smooth camera centered on Kaelen)
1. **South Gate & Road** *(Bottom-center)* — Guarded timber archway leading out to the **Solaria Overworld**, town signboard, patrolling gate guard.
2. **Market Square** *(Center)* — Cobblestone plaza with a central stone fountain, market stalls, Baker/Villager, Merchant, and the **Dawnblade War Board / Tent** (launches War Tent / Battle select).
3. **Millstream & Timbermill** *(West)* — Animated river flowing north-to-south crossed by wooden bridges, rustic timber mill building, and a **hidden side-yard blessing chest** tucked behind the mill!
4. **Blacksmith Yard** *(Southwest)* — Outdoor anvil, weapon rack, and **Enterable Forge** (`npc_blacksmith`).
5. **Sun Chapel Hill** *(North)* — Elevated stone terrace with flowerbeds and **Enterable Sun Chapel** (housing the **Sanctuary Promotion Altar**, `npc_priestess`, and **Sera's recruitment**!).
6. **Elder's Hall & Village Cottages** *(Northwest / East)* — **Enterable Elder's Hall** (Timbermill Elder with standing Act Goal & dynamic post-battle briefings reacting to Dawnbridge, Whispering Woods, and Border Keep!).
7. **Eastern Watchtower & Campfire Meadow** *(East)* — Overlooks the eastern road; **Rowan** scouts from the watchtower base, and recruited party companions gather around the **Campfire Meadow**!

### Enterable Interior Rooms (Fade-to-Black Transitions)
1. **Sun Chapel (`14×10`)** — Stone-and-carpet nave, glowing Promotion Sanctuary altar, stained-glass sun window, `npc_priestess`, and **Sera** (until recruited).
2. **Elder's Hall (`14×10`)** — Warm oak floor, long war-map table, bookshelves, hearth, and **Village Elder** (repeats the standing Act Goal & reacts after every Book I landmark battle!).
3. **Timbermill Forge (`12×9`)** — Stone hearth, glowing forge fire, anvil, weapon racks, **Village Blacksmith**, and a one-time **+1 ATK Forge Blessing**.
4. **Wayfarer's Inn / Tavern (`14×10`)** — Oak tables, bar counter, warm lanterns, **Innkeeper**, **Traveling Bard** (or local rumors about Ironhold & Whispering Woods), and resting travelers!

---

## 3. Engine Upgrades Required (`ChroniclesTownCanvas.tsx` + `townData.ts`)

- [ ] **Phase 1 — Scrolling Camera & Multi-Room Data Model**
  - Add `TileTownDef` (`width`, `height`, `groundGrid`, `propPlacements`, `doors`, `interiors`, `wanderingNpcs`) alongside existing `TrilogyTownDef` so Timbermill upgrades cleanly without breaking the other 14 hubs.
  - Smooth lerp camera (`camX`, `camY`) tracking Kaelen across `36×26` maps, clamped to map bounds.
  - Fade-to-black **Door Transition** (220ms fade out → swap room → place Kaelen at target spawn → 220ms fade in), with golden `▼` doorway indicators when Kaelen approaches.
- [ ] **Phase 2 — Layered Tile & Building Renderer**
  - Layer 1: Seamless terrain tiles (reuses our v13.5 `plains.png`, `water.png`, `bridge.png`, `woods.png`, `road.png` + new Town Cobblestone & Interior Floor tiles!).
  - Layer 2: Multi-tile **Building Sprites** (Cottage, Chapel, Forge, Inn/Watchtower) & **Town Props** (Fountain, Market Stall, Lamp Post, Fence, Barrel/Crate, Altar, Bookshelf, Table).
  - Layer 3: **Y-Sorted Entities** (Kaelen, Companions, Quest Heroes, Wandering & Standing NPCs) so characters walk cleanly in front of and behind props!
  - Layer 4: **Ambient Life** (animated river shimmer, warm flickering lantern halos, subtle drifting sunbeams/pollen motes).
- [ ] **Phase 3 — Living NPCs & Reactive Story Dialogue**
  - **Wandering Patrols:** Select villagers stroll gentle 3–5 tile loops with natural pauses (stopping & facing Kaelen when talked to!).
  - **Multi-Stage `afterBattle` Dialogue:** Every key Timbermill NPC reacts to your latest battle (B1 Dawnbridge ballista, B2 Timbermill defense, B3 Whispering Woods, B5 Border Keep!) + repeats the **Standing Act Goal** (`DAWNBLADE_SUGGESTIONS.md` §1 & §6).
  - **Automated Reachability Test:** Extend `tests/chronicles.test.ts` to BFS-verify **Timbermill Exterior + all 4 Interiors** (every door, exit mat, NPC, quest hero, blessing, Sanctuary, War Board, and Campfire 100% reachable!).

---

## 4. Asset Shopping List (4 Compact `2×2` Sheets — 16 Reusable Assets!)

We already have **8 town NPC sprites**, **all 55 hero sprites**, and **seamless grass, woods, road, river water, and wooden bridge tiles** from v13.5! To build full-scale Timbermill (and reuse across future villages & abbeys), we only need **4 compact `2×2` sheets**:

### Sheet T1 — Town Exterior Buildings (`2×2`, `#FF00FF` Magenta Chroma-Key)
1. **Thatched Village Cottage** (warm timber-framed medieval house with chimney, window, and arched wooden door)
2. **Sun Chapel / Abbey** (cream stone village church with golden sun rose-window, pitched blue-slate roof, and double oak doors)
3. **Blacksmith Forge** (sturdy stone-and-timber smithy with smoking chimney, awning, and glowing forge opening)
4. **Wayfarer's Inn / Tavern** (larger two-story timber-framed medieval tavern with hanging mug sign and warm lit windows)

### Sheet T2 — Town Exterior Ground & Props (`2×2` Seamless Tiles / Props)
1. **Town Cobblestone Plaza** (seamless warm hand-laid village cobblestone tile)
2. **Stone Plaza Fountain** (`#FF00FF` prop — ornate carved village well/fountain with sparkling blue water)
3. **Market Canopy Stall** (`#FF00FF` prop — striped red-and-cream wooden market stall with bread/fruit baskets)
4. **Wooden Fence & Lantern Post** (`#FF00FF` prop — rustic village signpost & warm glowing iron street lantern)

### Sheet T3 — Universal Interior Tileset (`2×2` Seamless Tiles — Reusable for ALL Future Towns & Castles!)
1. **Warm Oak Floor Planks** (seamless top-down tavern/cottage wooden floorboards)
2. **Chapel Marble & Red Carpet Floor** (seamless sunlit stone abbey floor tile)
3. **Interior Timber & Plaster Wall** (seamless medieval indoor stone-base & plaster-beam wall tile)
4. **Interior Furniture Set** (glowing stone hearth/bookshelf/table props or altar tile)

### Sheet T4 — Extra Townfolk NPCs (`2×2`, `#00FF00` Green Chroma-Key — Brings Roster to 12 Villagers!)
1. **`npc_innkeeper`** (jovial tavernkeeper with white apron & wooden tankard)
2. **`npc_bard`** (cheerful traveling minstrel with feathered cap & lute)
3. **`npc_child`** (energetic village kid with wooden toy sword admiring the Dawnblade heroes)
4. **`npc_captain`** (armored town watch captain with plumed helm & halberd)

---

## 5. Build Sequence (Pilot → Expand)
1. **Approve Architecture & Layout** (confirm Exterior districts + 4 Interiors).
2. **Generate & Slice Asset Sheets T1–T4** (16 reusable town assets).
3. **Build Scrolling Tile Town Engine + Door Transitions + Wandering NPCs** in `ChroniclesTownCanvas.tsx`.
4. **Construct Timbermill Village (`36×26` + 4 Interiors)** with reactive post-battle dialogue, hidden mill chest, Sera in Sun Chapel, and Rowan at the Eastern Watchtower.
5. **Playtest & Polish** — nail the feel, pacing, camera speed, and visual polish before expanding the same engine to Stormport (Port Town), Dustwater (Oasis), Abbeys, and Castles in v14.5+!
