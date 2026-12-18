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

## 5. Master 15-Town Rollout (Full Bespoke Art — Every Town Unique!)

Rather than aggressively reusing buildings across towns, **every single remaining hub gets its own bespoke buildings, signature props, and biome-specific ground/interior tiles** (plus extra biome NPCs). Having extra tiles and props in the library is a huge plus—it guarantees that all 15 hubs feel handcrafted and unmistakably distinct from Book I through the finale of Book III.

### Wave 2 — Finish Book I (3 Towns • 9 Environment Sheets + 1 Bonus NPC Sheet)
| # | Town (`id`) | Biome | Recruit Quest | Bespoke Sheets |
|---|---|---|---|---|
| 3 | **Dustwater Oasis** (`dustwater`) | `canyon` (Desert Oasis) | **Elder Aldric** (Obelisk) | **3 sheets:** `D1` Desert Buildings, `D2` Desert Props & Landmarks, `D3` Desert Plaza/Oasis & Interior Tiles |
| 4 | **Snowdrift Village** (`snowdrift`) | `alpine` (Snowy Nordic) | **Lyra** (Frozen Lake Shrine) | **3 sheets:** `S1` Alpine Buildings, `S2` Alpine Props & Ice Shrines, `S3` Snow/Timber/Ice Ground & Interior Tiles |
| 5 | **Obsidian Siege Camp** (`obsidian_camp`) | `obsidian` (Volcanic Siege) | *(Warden Garrick joins in B18)* | **3 sheets:** `O1` Siege Bastions & Command Tents, `O2` Siege Engines, Braziers & Armory Props, `O3` Basalt/Ash/Fortress Ground & Interior Tiles |
| + | **Book I Regional Villagers** | Desert / Alpine / Siege | — | **1 sheet (`N2`):** Desert Merchant, Nomad Scholar, Frost-Smith, Siege Quartermaster |

### Wave 3 — Book II: The Sunken Crown (5 Towns • 14–15 Bespoke Sheets + 1–2 NPC Sheets)
| # | Town (`id`) | Biome | Recruit Quest | Bespoke Sheets |
|---|---|---|---|---|
| 6 | **Galleon Wharf** (`galleon_wharf`) | `coast` (Grand Naval Dockyard) | — | **3 sheets:** Naval Drydock & Admiralty Hall, Flagship War-Galleon / Crane / Cannons, Heavy Dock Timber & Stone Quay Tiles |
| 7 | **Emerald Canopy** (`emerald_canopy`) | `jungle` (Jungle Ruins) | **Corvus** | **3 sheets:** Jungle Treehouses & Vine Shrine, Jade Totem / Rope-Bridge Pillars / Glow-Ferns, Mossy Stone & Bamboo Interior Tiles |
| 8 | **Coral Outpost** (`coral_outpost`) | `coral` (Reef Sanctuary) | **Naya** | **3 sheets:** Pearl Pagoda / Shell-Roof Hall / Reef Stilt-Houses, Giant Pearl Shrine / Bioluminescent Coral / Tide Skiff, Coral Cobble & Mother-of-Pearl Interior Tiles |
| 9 | **Drowned Capital Staging** (`drowned_staging`) | `interior` (Sunken Ruins) | — | **3 sheets:** Flooded Cathedral / Sunken Library / Ruined Archway, Mossy King Statue / Sunken Brazier / Broken Columns, Flooded Marble & Ancient Tilework |
| 10 | **Abyssal Threshold** (`abyssal_threshold`) | `obsidian` (Deep Trench) | — | **2–3 sheets:** Abyssal Watch-Spire / Trench Outpost / Seal-Gate, Abyssal Lanterns / Rune Chains / Trench Overlook, Deep-Trench Stone & Bioluminescent Seam Tiles |
| + | **Book II Regional Villagers** | Naval / Jungle / Reef | — | **1–2 sheets:** Bosun, Jungle Herbalist, Reef Monk, Abyssal Scholar |

### Wave 4 — Book III: The Skyward Crown (5 Towns • 14–15 Bespoke Sheets + 1–2 NPC Sheets)
| # | Town (`id`) | Biome | Recruit Quest | Bespoke Sheets |
|---|---|---|---|---|
| 11 | **Dragon Aerie Overlook** (`dragon_aerie`) | `sky` (Sky-Cliff) | **Drakon** | **3 sheets:** Wyvern Perch Tower / Aerie Lodge / Cliffside Chapel, Wind-Chime Pillar / Sky-Mooring / Dragon Statue, Cloud-Rim Stone & Marble Tiles |
| 12 | **Sanctuary of the First Dawn** (`dawn_sanctuary`) | `sky` (Reflecting Garden) | **Solaris** | **3 sheets:** Grand Sun-Cathedral / Cloister Pavilion / Sun-Library, Reflecting Sun Pool / Golden Sundial / Marble Gazebo, Sunlit Marble & Mosaic Garden Tiles |
| 13 | **Sun-Forge Bastion** (`sunforge_bastion`) | `sky` (Celestial Foundry) | **Valen** | **3 sheets:** Celestial Foundry / Radiant Armory / Artificer Hall, Sun-Forged Anvil / Molten Gold Conduit / Forge Golem Pedestal, Gilded Forge Floor & Brass-Inlaid Tiles |
| 14 | **Astral Wastes Outpost** (`astral_outpost`) | `eclipse` (Star-Islands) | — | **3 sheets:** Star-Observatory Dome / Astral Sanctum / Rift-Watch Tower, Floating Star Crystal / Astrolabe / Star-Bridge Pylon, Starlight Slate & Nebula-Edge Tiles |
| 15 | **Eclipse Citadel Threshold** (`eclipse_threshold`) | `eclipse` (Final Ascent) | — | **2–3 sheets:** Final War-Citadel Gate / Dawnblade Command Pavilion / Eclipse Altar, Sunbeam Obelisk / Royal Banners / Void-Ward Braziers, Obsidian-Gold Citadel Tiles |
| + | **Book III Regional Villagers** | Sky / Dawn / Astral | — | **1–2 sheets:** Wind-Keeper, Dawn Acolyte, Master Forger, Stargazer / Royal Herald |

---

## 6. Ready-to-Generate Prompts for Wave 2 (Finish Book I!)

All building & prop sheets use solid **hot magenta (`#FF00FF`)** with no cast ground shadows; all seamless tile sheets are edge-to-edge `2×2` squares; all NPC sheets use solid **chroma green (`#00FF00`)**.

---

### Town #3 — Dustwater Oasis (`dustwater`)

#### Sheet D1 — Dustwater Oasis Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG desert oasis buildings in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), warm sandstone and terracotta palette, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing between items and no cast ground shadows: (top-left) small desert sun-sanctuary chapel with sandstone dome, golden sun crest above wooden double doors, and desert archways; (top-right) bustling desert caravan bazaar hall with colorful red-and-gold striped cloth awnings, sandstone walls, and woven rugs at the doorway; (bottom-left) cozy flat-roofed sandstone adobe cottage with wooden shutters, clay amphora jars, and arched door; (bottom-right) ornate desert oasis pavilion tent with cream-and-turquoise silk drapes, brass lanterns, and open shaded entrance.`

#### Sheet D2 — Dustwater Oasis Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG desert oasis props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) tall ancient weathered sandstone obelisk covered in glowing cyan-gold desert runes; (top-right) wooden desert merchant caravan wagon loaded with spice sacks, rolled carpets, and water skins; (bottom-left) glowing meteoric star-iron whetstone shard resting on a carved desert stone pedestal; (bottom-right) carved sandstone desert well with wooden canopy and hanging clay water bucket.`

#### Sheet D3 — Dustwater Oasis Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG desert oasis ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) warm sun-baked sandstone plaza flagstones with subtle sandy mortar joints; (top-right) desert caravan stone mosaic path with terracotta and turquoise geometric accents; (bottom-left) cool interior sandstone temple floor with woven desert carpet border pattern; (bottom-right) warm adobe mudbrick interior wall with carved desert niches and subtle plastered texture.`

---

### Town #4 — Snowdrift Village (`snowdrift`)

#### Sheet S1 — Snowdrift Village Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG snowy mountain village buildings in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), dark Nordic timber, stone foundations, and thick snow-laden roofs with icicles, warm glowing amber windows, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no cast ground shadows: (top-left) Nordic alpine sun-shrine chapel with steep snow-covered timber roof, carved wooden gable, and warm lantern beside arched doors; (top-right) grand timber mead-hall tavern with smoking stone chimney, elk antlers above the heavy wooden door, and glowing windows; (bottom-left) cozy snow-roofed mountain cottage with stacked firewood under the eaves and stone doorstep; (bottom-right) rugged frost-smith mountain forge with glowing orange furnace hearth, outdoor anvil under a snow-dusted lean-to roof, and steaming chimney.`

#### Sheet S2 — Snowdrift Village Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG snowy alpine village props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) ancient carved glacial wardstone monolith glowing with pale ice-blue runes; (top-right) wooden alpine cargo sled piled with fur bundles, supply crates, and iron lanterns; (bottom-left) tall snow-covered evergreen pine tree dusted with frost and sparkling icicles; (bottom-right) stone mountain brazier hearth with roaring warm orange flames and glowing embers.`

#### Sheet S3 — Snowdrift Village Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG snowy alpine ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) frosted grey mountain cobblestones lightly dusted with white snow in the cracks; (top-right) shimmering translucent frozen mountain lake ice with subtle pale-blue cracks and frost sheen; (bottom-left) warm dark-oak Nordic lodge interior floorboards with woven wool rug texture; (bottom-right) sturdy hewn pine-log cabin interior wall with stone trim.`

---

### Town #5 — Obsidian Siege Camp (`obsidian_camp`)

#### Sheet O1 — Obsidian Siege Camp Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG volcanic siege camp structures in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), dark ironwood, basalt stone, and royal blue-and-gold Dawnblade banners contrasting against volcanic iron, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no cast ground shadows: (top-left) fortified stone-and-iron field bastion keep with arched ironbound doorway and Dawnblade sun banners; (top-right) large white-and-gold military field chapel tent with glowing lantern and sun-crest entrance flap for healing and promotions; (bottom-left) dark timber-and-steel siege armory shed with weapon racks, shields, and open double doors; (bottom-right) heavy iron-plated siege watchtower with spiked battlements and glowing signal brazier on top.`

#### Sheet O2 — Obsidian Siege Camp Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG military siege camp props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) tall wrought-iron volcanic fire brazier blazing with bright orange-gold flames; (top-right) wooden military weapon rack and shield stand holding spears, longswords, and blue-and-gold Dawnblade kite shields; (bottom-left) heavy timber-and-iron siege ballista / supply cannon cart ready for battle; (bottom-right) carved basalt war-monument stone with a glowing golden sun emblem inlaid at its center.`

#### Sheet O3 — Obsidian Siege Camp Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG volcanic siege camp ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) dark volcanic basalt flagstone courtyard paving with subtle warm ash in the mortar; (top-right) packed volcanic ash and charred gravel military camp road with faint wagon tracks; (bottom-left) dark fortified stone fortress interior floor with inlaid iron border trim; (bottom-right) heavy dark basalt fortress interior wall with iron wall brackets.`

---

### Bonus Sheet N2 — Book I Regional Townfolk NPCs (2×2 on `#00FF00`)
> **Prompt:** `2x2 grid of 4 full-body chibi 2.5-head-tall 16-bit JRPG townfolk NPC sprites facing front-right in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure chroma green (#00FF00) background with generous spacing and no ground shadows: (top-left) cheerful desert caravan master in cream turban, crimson-and-gold vest, and holding a rolled parchment map; (top-right) wise robed desert nomad scholar wearing turquoise veil and holding a brass astrolabe; (bottom-left) burly Nordic mountain frost-smith in thick fur-lined leather apron holding a glowing forging hammer; (bottom-right) battle-hardened Dawnblade siege quartermaster in blue-and-steel brigandine carrying a clipboard and iron lantern.`

