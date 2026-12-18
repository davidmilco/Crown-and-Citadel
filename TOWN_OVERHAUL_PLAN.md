# Living Towns Overhaul Plan (v14.0 Playbook & Trilogy Rollout)

> **Goal:** Convert all **15 Dawnblade Chronicles hubs** (Books I–III) from static illustrated backdrops into full-scale, *Shining Force I*–inspired **scrolling, multi-room, tile-and-sprite Living Towns**—fast, consistent, and bug-free—using the reusable engine and hard-won lessons from our first two pilots (**Timbermill Village** and **Stormport Harbor**).

---

## 1. What We Built in v14.0 (Completed Foundation)

### Reusable Scrolling Multi-Room Town Engine
- **Renderer & Controller:** [`src/ui/chronicles/ChroniclesLivingTownCanvas.tsx`](src/ui/chronicles/ChroniclesLivingTownCanvas.tsx)
  - Smooth lerping camera (`camX`, `camY`) tracking Kaelen across large `36×26` exterior maps and cozy `12×10`–`14×10` interior rooms.
  - Fade-to-black door transitions (`fadeRef`) between exterior and interior rooms.
  - Y-sorted depth rendering (`buildings`, `props`, `NPCs`, `companions`, `quest heroes`, `Kaelen`) with tight canvas silhouette contact shadows.
  - Deferred `topLabels` pass (floating pills for `War Tent`, `Campfire`, `Overworld Exit`, and `Sanctuary Altar` render **after** all ground tiles and entities so nothing is ever clipped).
  - Animated environmental effects: shimmering river/ocean water with shoreline foam, ringed stone campfire with flickering flames & rising embers, lantern glow halos, wandering NPC patrols, and gentle wave-bobbing (`prop.bobbing`) for moored ships/rowboats.
  - **Zero-friction UI:** Top bar pared down to `🏘 Town` and `🗺 Overworld`. Entering the **War Tent**, **Sanctuary**, or **Campfire** opens a centered modal overlay directly over the still-mounted Town—closing it (`✕ Return to Town`) drops Kaelen right back on the exact tile and room he stood in.
- **Registry Hook:** [`src/ui/chronicles/ChroniclesTownCanvas.tsx`](src/ui/chronicles/ChroniclesTownCanvas.tsx) routes any registered `LivingTownDef` to `<ChroniclesLivingTownCanvas key={living.townId} />` while leaving un-converted hubs on their painted backdrops untouched.
- **Automated Verification:** [`tests/chronicles.test.ts`](tests/chronicles.test.ts) runs a **BFS reachability audit** across every room of every Living Town to guarantee 100% of doors, return landings, NPCs, recruitment quests, inspectables, companion spots, Sanctuary, War Tent, Campfire, and Overworld exits are walkable and reachable.

### Completed Living Towns (2 / 15)
| # | Town | Book / Act | Biome | Size & Rooms | Highlights |
|---|---|---|---|---|---|
| 1 | **Timbermill Village** | Book I • Act I | `heartland` | `36×26` + **6 interiors** | Sun Chapel (Sera + Sanctuary), Elder's Hall, Blacksmith Forge (+1 ATK anvil), Wayfarer's Inn, West Millhouse, East Watchtower, central Fountain, River Mill Bridge. |
| 2 | **Stormport Harbor** | Book I • Act II | `coast` | `36×26` + **5 interiors** | Seaside Sun Chapel (Sanctuary), Stormport Tavern, Harbormaster's Villa, Navigator's Cottage, **boardable Dawnblade Caravel Cabin (+1 AGI compass)**, twin southern piers, Bronze Harbor Bell (+1 DEF), Bram's pier quest. |

---

## 2. Locked-In Design Standards & Lessons Learned

Every rule below came directly from playtesting Timbermill Village and Stormport Harbor. **Follow these on every future town to avoid rework:**

1. **Every Placed Building Must Be Enterable**
   - If a building has a door on the map, Kaelen must be able to walk into it—even if it's a modest villager cottage, watchtower, or moored ship cabin with flavor dialogue and an optional micro-blessing.
2. **Door Triggers Go Directly ON the Building's Door Tile**
   - Never place the door trigger on the tile *below* the door. `isLivingTileWalkable` automatically carves out `room.doors` from building `solidRect`s, so place the door coordinate directly on the visual doorway tile (and set `returnTo` to 1 tile below it).
   - Check the building's `drawW / drawH` and `solidRect` visually: in our 3/4-view buildings, the front door is typically at `x + 1` or `x + 2` along the bottom wall row (`y + h - 1`).
3. **No Door Arrows (`▲` / `▼`)**
   - Let players explore naturally without cluttered floor arrows. The **only** exterior door indicator is a pulsing gold **`!`** badge when an active, required recruitment quest hero is waiting *inside* that building.
4. **Tight Silhouette Contact Shadows — Never Round Ovals**
   - Elliptical ground shadows under isometric buildings make them look like they're floating. Always rely on the engine's tight `ctx.shadowOffsetX = 3, shadowOffsetY = 4, shadowBlur = 5` silhouette drop shadow.
5. **No Floating Circle Icons for Lore Objects**
   - Non-blessing inspectables (plaques, fountains, signs) should be interacted with directly on the landmark—no floating dark circle badges hovering over them. Reserve glowing golden sparkles for one-time permanent stat **blessings**.
6. **Transparent Props Only (No Grass/Stone Baked Under Props)**
   - Generate all buildings and props on solid **hot magenta (`#FF00FF`)** backgrounds (and NPCs on solid **chroma green (`#00FF00`)**) so background removal produces crisp alpha cutouts that sit cleanly on grass, cobble, sand, snow, or stone.
   - We already replaced the old grass-backed War Tent with `prop_war_tent.png`, which works on every terrain type.
7. **All Floating Pills Go in the Deferred `topLabels` Pass**
   - Never draw text pills during the ground-tile loop; the next tile row will overwrite the bottom half of the pill. Always push pills into `topLabels` so they render on top of everything.
8. **Preserve the Spirit of Each Existing Town Painting**
   - Before laying out a new `36×26` grid, reference the town's existing illustrated backdrop (`public/chronicles/towns/<id>.jpg`) so its signature landmarks, water/cliff orientation, and color mood carry over seamlessly.

---

## 3. Existing Reusable Asset Library (24 Assets Ready Now)

Any future town can immediately reuse these without generating new images:

- **Universal Props & Ground:** `prop_war_tent.png`, `prop_fountain.png`, `prop_market.png`, `prop_watchtower.png`, `prop_lantern.png`, `prop_dock_cargo.png`, `prop_harbor_bell.png`, `prop_harbor_ship.png`, `prop_rowboat.png`, `cobble.png`, `wood_floor.png`, `chapel_floor.png`, `interior_wall.png`.
- **Heartland Buildings:** `building_cottage.png`, `building_chapel.png`, `building_forge.png`, `building_inn.png`.
- **Mediterranean / Coastal Buildings:** `building_port_chapel.png`, `building_port_tavern.png`, `building_port_house.png`.
- **Townfolk Sprites (12 total):** `npc_elder`, `npc_guard`, `npc_merchant`, `npc_sailor`, `npc_priestess`, `npc_blacksmith`, `npc_villager`, `npc_scholar`, `npc_innkeeper`, `npc_bard`, `npc_child`, `npc_captain`.
- **Battlefield Biome Tiles (already in `public/chronicles/tiles/<biome>/`):** Ground, roads, water, trees/palms/pines, bridges, cliffs, and stone floors for `heartland`, `coast`, `canyon`, `alpine`, `obsidian`, `jungle`, `coral`, `interior`, `sky`, and `eclipse`.

---

## 4. Fast-Track 4-Step Town Conversion Pipeline (~15–20 Min / Town)

To convert any remaining town at maximum speed:

1. **Step 1 — Biome Asset Pack (1–2 `2×2` Sheets per Biome, NOT per Town):**
   - Generate **one `2×2` Building Sheet** (Sanctuary/Chapel, Tavern/Hall, House/Tent, Specialty Landmark) and **one `2×2` Prop Sheet** (biome landmark, local craft/statue, crates/lanterns, blessing object) on `#FF00FF` magenta.
   - Slice all 4 quadrants automatically into `public/chronicles/tiles/town/` with chroma-key alpha cleanup + edge despill.
2. **Step 2 — Add Any New Biome Tile Symbols (if needed) to `ChroniclesLivingTownCanvas.tsx`:**
   - Currently supported: `.` (grass/biome ground), `,` (cobble), `=` (road), `~` (water), `b` (bridge), `T` (trees), `s` (sand), `P` (palms), `d` (wooden pier), `w` (seawall), `F` (campfire), `W` (war tent), `E` (overworld exit), `A` (sanctuary altar), `I` (interior floor), `X` (interior wall).
   - For upcoming biomes, simply add `waterStyle` / `biomeTheme` palettes (e.g., `'oasis'`, `'alpine'`, `'obsidian'`, `'jungle'`, `'coral'`, `'sky'`, `'eclipse'`) so existing battlefield tiles (`canyon/plain.png`, `alpine/snow.png`, `obsidian/lava.png`, etc.) render automatically without duplicating renderer logic!
3. **Step 3 — Author `src/engine/chronicles/<townId>LivingTown.ts`:**
   - Copy `stormportLivingTown.ts` as the template.
   - Build the `36×26` exterior grid + 3–5 enterable interior rooms (always including a **Sanctuary** interior or shrine, **War Tent**, **Campfire**, **Overworld Exit**, **Recruit Quest** if applicable, **1–2 micro-blessings**, and **5–8 NPCs** with EN/ES/PT-BR text).
   - Register it in `LIVING_TOWNS` in `ChroniclesTownCanvas.tsx` (1-line addition).
4. **Step 4 — Add to `tests/chronicles.test.ts` & Verify:**
   - Append the new town to the `for (const living of [...])` loop in `tests/chronicles.test.ts`.
   - Run `npm run typecheck`, `npx vitest run tests/chronicles.test.ts`, and `npm run build`. Any blocked door, NPC, or companion spot is caught instantly by BFS before you even open the browser.

---

## 5. Master 15-Town Rollout & Biome Batching Plan

Grouping the remaining **13 towns** by visual biome lets us share building & prop sheets across sister hubs—requiring only **~12–14 total `2×2` sheets** for the entire trilogy!

### Wave 2 — Finish Book I (3 Towns • 5 Sheets)
| # | Town (`id`) | Biome | Recruit Quest | New Sheets Needed |
|---|---|---|---|---|
| 3 | **Dustwater Oasis** (`dustwater`) | `canyon` (Desert Oasis) | **Elder Aldric** (Obelisk) | **2 sheets:** Desert Buildings (Adobe Chapel, Caravan Bazaar, Mudbrick House, Oasis Pavilion) + Desert Props (Ancient Obelisk, Oasis Palm Cluster, Caravan Cart, Star-Iron Whetstone) |
| 4 | **Snowdrift Village** (`snowdrift`) | `alpine` (Snowy Nordic) | **Lyra** (Frozen Lake Shrine) | **2 sheets:** Alpine Buildings (Timber Longhouse, Frost Shrine, Snow-Roof Cottage, Frost-Smith Forge) + Alpine Props (Glacial Wardstone, Frozen Pine/Ice Lantern, Woodpile/Sled, Stone Hearth) |
| 5 | **Obsidian Siege Camp** (`obsidian_camp`) | `obsidian` (Volcanic Siege) | *(Warden Garrick joins in B18)* | **1 sheet:** Siege Camp Set (Command Bastion, Field Chapel Tent, Siege Armory, Iron Brazier / Barricade) — *reuses `prop_war_tent.png` & `prop_watchtower.png`!* |

### Wave 3 — Book II: The Sunken Crown (5 Towns • 5 Sheets)
| # | Town (`id`) | Biome | Recruit Quest | New Sheets Needed |
|---|---|---|---|---|
| 6 | **Galleon Wharf** (`galleon_wharf`) | `coast` (Naval Staging) | — | **0 sheets!** Reuses Stormport Harbor pack (`building_port_*`, `prop_harbor_ship`, `prop_dock_cargo`, `prop_war_tent`) with a grand naval dockyard layout! |
| 7 | **Emerald Canopy** (`emerald_canopy`) | `jungle` (Jungle Ruins) | **Corvus** | **2 sheets:** Jungle Buildings (Treehouse Lodge, Vine-Wrapped Shrine, Bamboo Hut, Herbalist Tent) + Jungle Props (Jade Totem, Rope Bridge Pillar, Glow-Fern Cluster, Hanging Brazier) |
| 8 | **Coral Outpost** (`coral_outpost`) | `coral` (Reef Sanctuary) | **Naya** | **2 sheets:** Coral Buildings (Pearl Pagoda/Sanctuary, Shell-Roof Hall, Reef Stilt-House, Tide Pool Arch) + Coral Props (Giant Pearl Shrine, Bioluminescent Coral, Driftwood Lantern, Tide Skiff) |
| 9 | **Drowned Capital Staging** (`drowned_staging`) | `interior` (Sunken Ruins) | — | **1 sheet:** Sunken Ruins Set (Flooded Archway Chapel, Sunken Library Hall, Ancient Ruin Pillar, Mossy King Statue) |
| 10 | **Abyssal Threshold** (`abyssal_threshold`) | `obsidian` (Deep Trench) | — | **0 sheets!** Reuses Obsidian Siege Camp + Sunken Ruins assets with abyssal blue-violet water/chasm lighting! |

### Wave 4 — Book III: The Skyward Crown (5 Towns • 4 Sheets)
| # | Town (`id`) | Biome | Recruit Quest | New Sheets Needed |
|---|---|---|---|---|
| 11 | **Dragon Aerie Overlook** (`dragon_aerie`) | `sky` (Sky-Cliff) | **Drakon** | **2 sheets (shared across Acts XI–XIII):** Sky-Citadel Buildings (Marble Sun Temple, Cloud-Spire Hall, Sky-Cliff Villa, Celestial Foundry) + Sky Props (Wind Chime Pillar, Reflecting Sun Pool, Celestial Anvil, Cloud-Dock Mooring) |
| 12 | **Sanctuary of the First Dawn** (`dawn_sanctuary`) | `sky` (Reflecting Garden) | **Solaris** | **0 sheets!** Reuses Sky-Citadel pack with grand reflecting pools & marble gardens. |
| 13 | **Sun-Forge Bastion** (`sunforge_bastion`) | `sky` (Celestial Foundry) | **Valen** | **0 sheets!** Reuses Sky-Citadel + Forge props with radiant foundry terraces. |
| 14 | **Astral Wastes Outpost** (`astral_outpost`) | `eclipse` (Star-Islands) | — | **2 sheets (shared across Acts XIV–XV):** Astral/Eclipse Set (Star-Observatory Dome, Crystal Sanctum, Void-Stone Bastion, Astral Beacon) + Eclipse Props (Floating Star Crystal, Astral Bridge Pylon, Sunbeam Obelisk, Void Brazier) |
| 15 | **Eclipse Citadel Threshold** (`eclipse_threshold`) | `eclipse` (Final Ascent) | — | **0 sheets!** Reuses Astral/Eclipse + Siege Camp assets for the climactic final staging ground. |

**Total Remaining Asset Effort for All 13 Towns:** Just **14 `2×2` sheets** (56 assets total), with **5 towns requiring 0 new art** thanks to smart biome sharing!

---

## 6. Ready-to-Generate Prompts for Wave 2 (Next Up: Dustwater Oasis)

Whenever you're ready to tackle **Town #3 (Dustwater Oasis)**, generate these two `2×2` sheets:

### Sheet D1 — Dustwater Oasis Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG desert oasis buildings in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), warm sandstone and terracotta palette, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing between items and no cast ground shadows: (top-left) small desert sun-sanctuary chapel with sandstone dome, golden sun crest above wooden double doors, and desert archways; (top-right) bustling desert caravan bazaar hall with colorful red-and-gold striped cloth awnings, sandstone walls, and woven rugs at the doorway; (bottom-left) cozy flat-roofed sandstone adobe cottage with wooden shutters, clay amphora jars, and arched door; (bottom-right) ornate desert oasis pavilion tent with cream-and-turquoise silk drapes, brass lanterns, and open shaded entrance.`

### Sheet D2 — Dustwater Oasis Props (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG desert oasis props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) tall ancient weathered sandstone obelisk covered in glowing cyan-gold desert runes; (top-right) wooden desert merchant caravan wagon loaded with spice sacks, rolled carpets, and water skins; (bottom-left) glowing meteoric star-iron whetstone shard resting on a carved desert stone pedestal; (bottom-right) carved sandstone desert well with wooden canopy and hanging clay water bucket.`
