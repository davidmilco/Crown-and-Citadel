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

### Completed Living Towns (5 / 15 — 100% of Book I Live!)
| # | Town | Book / Act | Biome | Size & Rooms | Highlights |
|---|---|---|---|---|---|
| 1 | **Timbermill Village** | Book I • Act I | `heartland` | `36×26` + **6 interiors** | Sun Chapel (Sera + Sanctuary), Elder's Hall, Blacksmith Forge (+1 ATK anvil), Wayfarer's Inn, West Millhouse, East Watchtower, central Fountain, River Mill Bridge. |
| 2 | **Stormport Harbor** | Book I • Act II | `coast` | `36×26` + **5 interiors** | Seaside Sun Chapel (Sanctuary), Stormport Tavern, Harbormaster's Villa, Navigator's Cottage, **boardable Dawnblade Caravel Cabin (+1 AGI compass)**, twin southern piers, Bronze Harbor Bell (+1 DEF), Bram's pier quest. |
| 3 | **Dustwater Oasis** | Book I • Act III | `canyon` | `36×26` + **4 interiors** | Oasis Sun Chapel (Sanctuary), Caravan Bazaar, Adobe Cottage, Oasis Silk Pavilion (+2 MP elixir), turquoise oasis pool, Runed Obelisk (Elder Aldric), Star-Iron Whetstone (+1 ATK). |
| 4 | **Snowdrift Village** | Book I • Act IV | `alpine` | `36×26` + **4 interiors** | Alpine Sun Shrine (Sanctuary), Mead-Hall, Elder Freya's Cottage, Frost-Smith Forge (+3 HP tonic), Frozen Mountain Lake, Glacial Wardstone (+1 DEF + Lyra). |
| 5 | **Obsidian Siege Camp** | Book I • Act V | `obsidian` | `36×26` + **4 interiors** | Field Sun Chapel (Sanctuary), Command Bastion, Siege Armory (+1 DEF plate), Obsidian Watchtower, pulsing lava rivers, Siege Ballistae, Sun War-Monument (+1 ATK). |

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

### Bonus Sheet N2 — Book I Regional Townfolk NPCs (2×2 on `#00FF00`) *(COMPLETED)*
> **Prompt:** `2x2 grid of 4 full-body chibi 2.5-head-tall 16-bit JRPG townfolk NPC sprites facing front-right in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure chroma green (#00FF00) background with generous spacing and no ground shadows: (top-left) cheerful desert caravan master in cream turban, crimson-and-gold vest, and holding a rolled parchment map; (top-right) wise robed desert nomad scholar wearing turquoise veil and holding a brass astrolabe; (bottom-left) burly Nordic mountain frost-smith in thick fur-lined leather apron holding a glowing forging hammer; (bottom-right) battle-hardened Dawnblade siege quartermaster in blue-and-steel brigandine carrying a clipboard and iron lantern.`

---

## 7. Ready-to-Generate Prompts for Wave 3 (Book II: The Sunken Crown — 17 Sheets / 68 Assets)

### Town #6 — Galleon Wharf (`galleon_wharf`)

#### Sheet GW1 — Galleon Wharf Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG grand naval dockyard buildings in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), weathered sea-stone, dark ship-timber, and royal blue-and-gold nautical banners, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no cast ground shadows: (top-left) imposing stone-and-timber Admiralty Hall with pitched slate roof, nautical wheel emblem above wide oak double doors, and fluttering navy pennants; (top-right) stone dockside Mariners' Sun Chapel with arched stained-glass porthole windows, golden sun-anchor crest, and lantern-lit entrance; (bottom-left) bustling wooden shipwright drydock workshop shed with stacked hull planks, coiled ropes, and open double workshop doors; (bottom-right) tall white-and-slate stone harbor lighthouse tower with glowing golden beacon lantern room at the summit and arched base door.`

#### Sheet GW2 — Galleon Wharf Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG grand naval dockyard props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) grand three-masted Dawnblade flagship war-galleon with furled cream sails, royal blue-and-gold hull trim, and ornate stern cabin; (top-right) heavy timber dockside cargo crane with iron pulley hook lifting a netted wooden supply crate; (bottom-left) polished brass naval cannon mounted on a heavy oak carriage beside a pyramid of iron cannonballs; (bottom-right) ornate weathered brass mariner's compass rose resting on a carved sea-stone pedestal with subtle golden glow.`

#### Sheet GW3 — Galleon Wharf Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG naval dockyard ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) heavy salt-weathered wooden wharf deck planks with iron bolt heads and subtle plank gaps; (top-right) broad sea-worn grey stone harbor quay flagstones with subtle damp mortar; (bottom-left) rich polished teak ship-cabin and Admiralty hall interior floorboards with brass inlay strip; (bottom-right) sturdy dark-oak Admiralty wood-paneled interior wall with brass nautical trim.`

---

### Town #7 — Emerald Canopy (`emerald_canopy`)

#### Sheet EC1 — Emerald Canopy Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG lush tropical jungle village buildings in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), giant woven timber, palm-thatch roofs, emerald hanging vines, and ancient jade stonework, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no cast ground shadows: (top-left) vine-wrapped ancient jade Sun-Shrine temple with stepped mossy stone entrance, glowing golden sun relief, and lush orchids; (top-right) multi-level jungle canopy treehouse lodge built around massive gnarled roots with rope ladders, leafy thatch roof, and warm lantern doorway; (bottom-left) cozy woven bamboo herbalist hut with drying medicinal herbs under the eaves, clay potions, and beaded doorway; (bottom-right) elevated wooden jungle lookout platform hut with pitched palm-leaf roof and carved falcon totem post.`

#### Sheet EC2 — Emerald Canopy Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG tropical jungle ruins props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) tall ancient carved emerald-jade jungle totem pillar glowing with soft green-gold spirit runes; (top-right) mossy carved stone jungle rope-bridge anchor pillar wrapped in thick liana vines; (bottom-left) lush cluster of bioluminescent emerald jungle ferns and glowing golden-cyan lotus blossoms; (bottom-right) ornate hanging brass jungle fire-brazier suspended from a carved wooden tripod with warm flickering flames.`

#### Sheet EC3 — Emerald Canopy Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG jungle village ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) ancient mossy jungle stone plaza flagstones with emerald moss growing between the stones; (top-right) overgrown jungle cobblestone path flecked with fallen leaves and small ferns; (bottom-left) warm woven bamboo mat interior flooring with subtle dark-wood trim; (bottom-right) vine-laced jungle timber and mossy stone interior wall.`

---

### Town #8 — Coral Outpost (`coral_outpost`)

#### Sheet CO1 — Coral Outpost Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG fantasy coral-reef sanctuary buildings in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), pale ivory coral-stone, iridescent sea-shell roofs, pearl domes, and turquoise accents, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no cast ground shadows: (top-left) serene pearl-domed Reef Sun Pagoda sanctuary with iridescent pink-and-teal shell tiles, golden sun emblem, and arched doorway; (top-right) graceful curved shell-roofed Reef Meeting Hall with mother-of-pearl columns, sea-glass windows, and hanging pearl lanterns; (bottom-left) charming coastal reef stilt-cottage with driftwood porch, pink coral-tile roof, and woven fishing nets; (bottom-right) open carved coral-stone tide-pool pavilion archway draped with shimmering turquoise sea-silk.`

#### Sheet CO2 — Coral Outpost Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG coral-reef sanctuary props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) giant luminous pearl resting inside a carved clam-shell shrine pedestal radiating soft iridescent light; (top-right) vibrant cluster of bioluminescent pink, coral-orange, and turquoise reef corals; (bottom-left) tall sculpted driftwood sea-lantern post holding a glowing cyan sea-glass orb; (bottom-right) sleek wooden reef outrigger tide-skiff canoe with woven turquoise sail folded neatly inside.`

#### Sheet CO3 — Coral Outpost Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG coral-reef ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) pale sun-bleached coral-stone plaza cobbles with tiny crushed pearl and shell flecks; (top-right) crystalline shallow turquoise reef tidepool water with gentle rippling caustics; (bottom-left) luminous mother-of-pearl and pale marble interior floor with turquoise wave inlay; (bottom-right) sculpted pale ivory coral-brick interior wall with recessed sea-glass niches.`

---

### Town #9 — Drowned Capital Staging (`drowned_staging`)

#### Sheet DS1 — Drowned Capital Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG sunken ancient marble capital buildings in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), weathered sea-green marble, classical pillars, moss, and warm expedition torches, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no cast ground shadows: (top-left) grand half-ruined Sunken Sun Cathedral with cracked marble dome, intact golden sun sanctuary doorway, and glowing blue-gold braziers; (top-right) ancient Sunken Marble Library hall with fluted columns, carved pediment, mossy roof tiles, and arched bronze doors; (bottom-left) vaulted ancient stone archway hall converted into a dry Dawnblade expedition barracks with blue-and-gold cloth awning; (bottom-right) weathered classical marble rotunda shrine with sea-moss trim and lantern-lit entrance.`

#### Sheet DS2 — Drowned Capital Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG sunken ancient ruins props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) majestic mossy marble statue of an ancient Drowned King holding a trident and glowing crown; (top-right) ornate weathered bronze temple brazier burning with mystical pale cyan-blue flame; (bottom-left) broken fluted marble classical column overgrown with sea-kelp and glowing barnacles; (bottom-right) banded expedition supply chests, rolled charts, and brass diving lanterns stacked neatly together.`

#### Sheet DS3 — Drowned Capital Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG sunken marble ruins ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) wet cracked pale sea-marble plaza flagstones with subtle dark-teal moss in the seams; (top-right) ancient sunken stone walkway with shallow shimmering blue-green water puddles; (bottom-left) grand ancient sunken palace mosaic interior floor in cream, sea-teal, and faded gold; (bottom-right) weathered classical marble block interior wall with sea-moss and bronze sconces.`

---

### Town #10 — Abyssal Threshold (`abyssal_threshold`)

#### Sheet AT1 — Abyssal Threshold Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG deep-sea abyssal trench outpost structures in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), dark abyssal slate, glowing cyan-violet runes, and royal Dawnblade gold-and-blue field banners, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no cast ground shadows: (top-left) towering dark-slate Abyssal Watch-Spire with glowing cyan rune windows and arched ironbound base door; (top-right) luminous rune-warded Field Sanctuary dome tent glowing with warm golden sun-light against the deep-sea dark; (bottom-left) reinforced dark-stone Trench Outpost barracks with glowing sea-glass lanterns and stout oak doors; (bottom-right) monumental ancient deep-sea Seal Gatehouse archway carved with glowing cyan-violet abyssal glyphs.`

#### Sheet AT2 — Abyssal Threshold Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG deep-sea abyssal trench props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) tall dark-iron abyssal lantern post holding a bright bioluminescent cyan-violet orb; (top-right) massive ancient anchor and glowing rune-etched iron chains embedded in dark trench rock; (bottom-left) tall stone abyssal overlook beacon flaming with intense sapphire-and-gold fire; (bottom-right) jagged glowing abyssal crystal cluster rising from a carved dark-slate pedestal.`

#### Sheet AT3 — Abyssal Threshold Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG deep-sea abyssal trench ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) dark deep-trench obsidian-slate cobbles with subtle indigo sheen; (top-right) carved abyssal stone road inlaid with faint glowing cyan bioluminescent veins; (bottom-left) smooth dark abyssal slate interior floor with subtle silver-blue rune border; (bottom-right) heavy rune-carved dark abyssal stone interior wall with faint cyan glow.`

---

### Book II Regional Townfolk NPCs (2 Sheets on `#00FF00` — 8 New Sprites!)

#### Sheet N3 — Naval & Jungle Villagers (2×2 on `#00FF00`)
> **Prompt:** `2x2 grid of 4 full-body chibi 2.5-head-tall 16-bit JRPG townfolk NPC sprites facing front-right in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure chroma green (#00FF00) background with generous spacing and no ground shadows: (top-left) grizzled Dawnblade naval bosun in striped sailor shirt, navy coat, and coiled rope over shoulder; (top-right) sharp-eyed Admiralty female navigator in royal-blue naval tricorne hat holding a brass spyglass; (bottom-left) gentle jungle herbalist in leafy green shawl carrying a woven basket of glowing herbs; (bottom-right) nimble emerald-canopy jungle scout in vine-woven cloak holding a carved wooden blowpipe and dagger.`

#### Sheet N4 — Reef & Sunken-Ruins Villagers (2×2 on `#00FF00`)
> **Prompt:** `2x2 grid of 4 full-body chibi 2.5-head-tall 16-bit JRPG townfolk NPC sprites facing front-right in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure chroma green (#00FF00) background with generous spacing and no ground shadows: (top-left) serene pearl-robed Reef Monk with coral prayer beads and glowing turquoise staff; (top-right) cheerful coral-reef pearl diver in turquoise tunic holding a gleaming giant pearl shell; (bottom-left) scholarly sunken-ruins archivist in sea-green robes carrying ancient waterproof scrolls and spectacles; (bottom-right) steadfast abyssal torch-bearer guard in dark-steel breastplate holding a bright cyan bioluminescent lantern.`

---

## 8. Ready-to-Generate Prompts for Wave 4 (Book III: The Skyward Crown — 17 Sheets / 68 Assets)

### Town #11 — Dragon Aerie Overlook (`dragon_aerie`)

#### Sheet DA1 — Dragon Aerie Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG high-altitude sky-cliff mountain citadel buildings in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), gleaming white marble, sky-blue slate roofs, golden dragon carvings, and fluttering banners, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no cast ground shadows: (top-left) graceful white-marble Sky-Sun Chapel with azure tile roof, golden winged-sun crest above arched doors, and sunlit stained glass; (top-right) grand Dragon-Crest Aerie Lodge with timber-and-marble beams, carved dragon-head roof finials, and warm hearth chimney; (bottom-left) airy cliffside white-marble villa with arched balcony, blue window shutters, and potted mountain blooms; (bottom-right) tall marble-and-iron Wyvern Perch Tower with open upper landing deck, sky-blue banners, and arched base entrance.`

#### Sheet DA2 — Dragon Aerie Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG sky-cliff dragon aerie props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) tall ornate golden wind-chime pillar with fluttering sky-blue silk ribbons catching the mountain breeze; (top-right) noble carved white-marble winged dragon statue perched on a stepped sky-stone plinth; (bottom-left) sturdy sky-cliff mooring post with golden anchor ring, coiled harness ropes, and perched wyvern saddle rack; (bottom-right) graceful carved marble sky-lantern archway glowing with warm golden sunrise light.`

#### Sheet DA3 — Dragon Aerie Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG sky-cliff mountain promenade ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) sunlit pale white-and-cream cliffside flagstones with crisp clean mortar; (top-right) sky-blue and white marble promenade walkway with subtle gold diamond inlays; (bottom-left) bright polished pale-oak sky-lodge interior floorboards with sky-blue woven runner; (bottom-right) clean white marble interior wall with golden trim molding and sky-blue tapestry accent.`

---

### Town #12 — Sanctuary of the First Dawn (`dawn_sanctuary`)

#### Sheet FD1 — First Dawn Sanctuary Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG celestial sunlit marble sanctuary buildings in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), luminous alabaster marble, burnished gold domes, and radiant sun motifs, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no cast ground shadows: (top-left) majestic First-Dawn Sun Cathedral with gleaming golden dome, grand marble steps, radiant sun rose-window, and gilded double doors; (top-right) open white-marble Cloister Pavilion with gilded columns, sun-gold roof tiles, and sunlit entrance; (bottom-left) serene Radiant Sun-Library hall with arched alabaster windows, golden roof crest, and carved wooden doors; (bottom-right) peaceful Acolyte Garden Dormitory with cream marble walls, gold-trimmed tiled roof, and flowering trellis beside the door.`

#### Sheet FD2 — First Dawn Sanctuary Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG celestial garden sanctuary props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) circular white-marble Reflecting Sun Pool filled with crystal-clear water shimmering with golden sunlight; (top-right) ornate gilded brass-and-marble celestial sundial on a carved sun-crested pedestal; (bottom-left) delicate white-marble garden gazebo draped with blooming golden climbing roses; (bottom-right) slender sunlit golden-blossom cypress tree in an ornate carved alabaster planter.`

#### Sheet FD3 — First Dawn Sanctuary Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG celestial marble sanctuary ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) luminous white-and-cream sunlit marble plaza flagstones with delicate gold mortar lines; (top-right) radiant sun-mosaic temple walkway in ivory, gold, and sky-azure geometric tiles; (bottom-left) polished alabaster temple interior floor with rich crimson-and-gold woven carpet border; (bottom-right) sculpted alabaster temple interior wall with gilded sun-relief frieze.`

---

### Town #13 — Sun-Forge Bastion (`sunforge_bastion`)

#### Sheet SF1 — Sun-Forge Bastion Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG celestial golden foundry buildings in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), burnished brass, white marble, glowing molten gold furnaces, and sun-forged metalwork, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no cast ground shadows: (top-left) monumental Celestial Foundry Hall with brass-ribbed dome, glowing golden furnace vents, and grand arched bronze double doors; (top-right) Radiant Sun-Armory workshop with gilded weapon displays under a brass awning and open double doors; (bottom-left) brass-domed Artificer Sun-Chapel with glowing amber stained glass and gilded gear-and-sun crest above the door; (bottom-right) armored marble-and-brass Sky-Forge Watchtower topped with a blazing golden solar beacon.`

#### Sheet SF2 — Sun-Forge Bastion Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG celestial golden foundry props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) legendary radiant Sun-Forged Anvil gleaming with white-gold fire atop a carved brass-and-marble forge dais; (top-right) tall ornate brass conduit pillar channeling a glowing stream of liquid molten gold; (bottom-left) dormant gilded marble-and-brass celestial forge-golem standing guard on a circular pedestal; (bottom-right) ornate gilded weapon rack holding radiant sun-blades, golden halberds, and polished kite shields.`

#### Sheet SF3 — Sun-Forge Bastion Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG celestial foundry ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) pale stone foundry flagstones inlaid with crisp burnished brass framing strips; (top-right) radiant celestial foundry road with subtle glowing molten-gold channels recessed in stone; (bottom-left) warm gilded foundry interior floor tiles with riveted brass geometric border; (bottom-right) sturdy marble-and-brass riveted foundry interior wall with glowing amber sconces.`

---

### Town #14 — Astral Wastes Outpost (`astral_outpost`)

#### Sheet AO1 — Astral Wastes Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG cosmic star-island outpost buildings in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), deep midnight-indigo slate, gleaming silver-gold trim, and glowing violet-blue starlight crystals, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no cast ground shadows: (top-left) domed Star-Observatory with polished brass telescope slit, silver constellation inlays, and arched starlit doorway; (top-right) luminous Crystal Astral Sanctum chapel crowned with floating violet-gold shards and glowing golden sanctuary doors; (bottom-left) sturdy Void-Stone Outpost Bastion with glowing indigo ward-runes and reinforced silver-bound doors; (bottom-right) slender Astral Rift-Watch Tower with spinning golden armillary sphere at the peak and glowing doorway.`

#### Sheet AO2 — Astral Wastes Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG cosmic star-island props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) radiant floating Astral Star Crystal hovering above a carved midnight-stone rune pedestal; (top-right) giant ornate brass-and-silver celestial astrolabe rotating over a star-charted stone base; (bottom-left) tall silver-and-obsidian Star-Bridge energy pylon glowing with serene cyan-violet light; (bottom-right) sculpted cosmic iron brazier burning with swirling violet-and-gold nebula fire.`

#### Sheet AO3 — Astral Wastes Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG cosmic star-island ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) deep midnight-indigo starlight slate flagstones flecked with tiny silver starlight speckles; (top-right) glowing constellation stone pathway inlaid with fine golden star-lines; (bottom-left) polished dark star-quartz interior floor with silver celestial border trim; (bottom-right) deep indigo carved stone interior wall with subtle glowing star-glyphs.`

---

### Town #15 — Eclipse Citadel Threshold (`eclipse_threshold`)

#### Sheet ET1 — Eclipse Threshold Buildings (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG climactic final-assault citadel staging structures in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), dramatic black-obsidian stone contrasted with radiant Dawnblade gold-and-royal-blue banners and solar fire, clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no cast ground shadows: (top-left) grand Dawnblade Royal Command Pavilion with royal-blue-and-gold layered canopy, golden sun spire, and illuminated war-table entrance; (top-right) radiant Eclipse-Ward Field Cathedral in white marble and gold-trimmed obsidian with blazing golden sanctuary doors; (bottom-left) imposing Final-Assault Vanguard Armory fort with obsidian battlements, golden sun crests, and wide open ironbound doors; (bottom-right) monumental Eclipse Citadel Threshold Gatehouse with twin golden solar braziers and colossal arched gateway.`

#### Sheet ET2 — Eclipse Threshold Props & Landmarks (2×2 on `#FF00FF`)
> **Prompt:** `2x2 grid of 4 top-down 3/4 view 16-bit JRPG climactic final-assault staging props in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure hot magenta (#FF00FF) background with generous spacing and no ground shadows: (top-left) towering radiant Sunbeam Obelisk piercing the shadow with pure golden solar light; (top-right) triumphant trio of tall royal-blue-and-gold Dawnblade Company war banners mounted on gilded spear-poles; (bottom-left) massive golden Void-Ward Brazier roaring with brilliant white-gold solar fire; (bottom-right) carved obsidian-and-gold Final Assault War-Monument inscribed with the Dawnblade crest.`

#### Sheet ET3 — Eclipse Threshold Seamless Tiles (2×2 edge-to-edge tiles)
> **Prompt:** `2x2 grid of 4 seamless top-down 16-bit JRPG climactic citadel staging ground and interior tiles in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), filling each quadrant edge-to-edge with no borders, no grid lines, and no text: (top-left) grand dark obsidian citadel flagstones edged with gleaming inlaid gold seams; (top-right) radiant sun-gold and charcoal stone royal assault causeway paving; (bottom-left) royal obsidian-and-ivory checkered marble interior floor with gold trim; (bottom-right) imposing gold-banded black obsidian fortress interior wall with glowing solar sconces.`

---

### Book III Regional Townfolk NPCs (2 Sheets on `#00FF00` — 8 New Sprites!)

#### Sheet N5 — Sky & First-Dawn Villagers (2×2 on `#00FF00`)
> **Prompt:** `2x2 grid of 4 full-body chibi 2.5-head-tall 16-bit JRPG townfolk NPC sprites facing front-right in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure chroma green (#00FF00) background with generous spacing and no ground shadows: (top-left) serene Wind-Keeper in flowing sky-blue-and-white feathered cloak holding a golden wind-chime staff; (top-right) sturdy Dragon-Aerie wyvern groom in leather flight-vest carrying a saddle harness and brass whistle; (bottom-left) luminous Dawn Acolyte in white-and-gold temple vestments holding a glowing sun-censer; (bottom-right) gentle Sun-Library scribe in cream-and-gold robes cradling an illuminated gilded tome.`

#### Sheet N6 — Sun-Forge, Astral & Eclipse Villagers (2×2 on `#00FF00`)
> **Prompt:** `2x2 grid of 4 full-body chibi 2.5-head-tall 16-bit JRPG townfolk NPC sprites facing front-right in crisp hand-painted pixel-art style (Shining Force / SNES RPG style), clean dark outlines, isolated on a solid flat pure chroma green (#00FF00) background with generous spacing and no ground shadows: (top-left) master Celestial Forger in gilded brass apron and heat-goggles holding a glowing sun-forged tongs and hammer; (top-right) clever Sun-Forge artificer in white-and-brass coat holding a humming golden clockwork core; (bottom-left) mystical Astral Stargazer in starry midnight-indigo cloak holding a glowing crystal orb; (bottom-right) proud Royal Dawnblade Herald in gleaming white-blue-and-gold ceremonial plate holding a golden trumpet and banner.`


