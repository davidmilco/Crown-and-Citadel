# Crown & Citadel — v13.0 Roadmap: *Tactical Map Polish, Tile Fidelity & World Consistency*

> **Goal:** Bring every tactical battle map across all **75 battles** up to the same hand-crafted quality as our **v12.5 Painted Overworlds & Towns** — fixing every world-to-battle mismatch, replacing visible tile shortcuts/color-swaps with crisp biome-authentic art, and adding smooth tile-edge transitions so square grids feel lush and natural.
>
> **Working Style:** Tackle items **one at a time**, verifying visually after each pass.

---

## 1. Identified World-to-Battle & Map Mismatches (75-Battle Audit)

### Quick Fixes (Code / Layout Only — Zero New Art)
- [x] **1.1 — `B48: The Shattered Altar` (Book II, Act X):** ✅ Replaced `T` trees with `R` ruins and switched to dark `eclipse` abyssal biome — zero fallback tile leaks across all 75 battles!
- [x] **1.2 — `B39: Monastery of the Pearl` (Book II, Act VIII):** ✅ Moved Overworld pin directly onto the painted white-domed Pearl Monastery `(58.0, 42.5)`.
- [x] **1.3 — `B46` & `B48` (Book II, Act X — Abyssal Trench):** ✅ Switched to dark `eclipse` abyssal stone matching the Abyssal Trench on `sunken_isles_overworld.jpg`.
- [x] **1.4 — `B51: Shadows Over Solaria` (Book III, Act XI):** ✅ Switched from snowy `alpine` to sunlit `sky` matching the Dragon Aerie sky-island.
- [x] **1.5 — `B62: The Sun-Forge Ring` (Book III, Act XIII):** ✅ Switched from dark `obsidian` to gilded `sky` matching the Sun-Forge sky-fortress.
- [x] **1.6 — `B34: Corsair's Cove` (Book II, Act VII):** ✅ Switched to our new golden sandy `coast` biome + `palmCove` layout!
- [ ] **1.7 — Layout De-Duplication Pass (Book II & III):** Optional fresh silhouettes for the most-reused layouts (`cruciformTemple` ×4, `twinGateCoral` ×3, `skyIslands` ×4, `sunSanctuary` / `cloudBridge` / `astralRing` / `eclipseFort` / `eclipseCathedral` ×3 each) so no two battles in the same Act feel repetitive.

---

## 2. Honest Inventory of Current Tile Shortcuts & Color-Swaps

Where our tactical maps currently rely on fallbacks or Pillow color-tints instead of bespoke art:

| Area | Current Shortcut | Visual Impact | Recommended Upgrade |
| :--- | :--- | :--- | :--- |
| **`coast` Biome** (`B6–B9`, `B26`, `B28`, `B29`) | **Zero custom tiles** — falls back to green Heartland `plains.png` / `hill.png` / `woods.png` + `14%` teal wash | Beach & shoal battles look like teal-tinted grass meadows instead of golden sand & palm groves | **Pack A (`2×2` Coastal Beach Tileset):** sandy beach `plains`, tropical palm `woods`, sea-rock `hill`, weathered boardwalk/sand `road` |
| **All 7 Biome `hill.png` Files** | Pillow color-tinted copies of Heartland's grassy rounded `hill.png` | Color matches now, but coral reefs, volcanic crags, and astral spires still share the exact same rounded grass-mound silhouette | **Pack C (`2×2` Bespoke Hills):** coral reef outcrop, obsidian basalt crag, gilded marble sky-ridge, violet astral crystal spire |
| **Bridges Across All 10 Biomes** | Single brown wooden `bridge.png` used everywhere — even in Sky Islands, Sunken Marble Temple, and Eclipse Citadel | Wooden planks look great in Heartland/Coast/Jungle, but feel out of place spanning astral voids or marble canals | **Pack B:** Add `bridge_marble.png` (`sky`/`interior`/`coral`) and `bridge_obsidian.png` (`obsidian`/`eclipse`) |
| **Ship Hulls (`B27`)** | Uses stone wall `#` (`coral_h.png`) as the ship's fore/aft railing | Reads as stone masonry instead of wooden ship gunwales | **Pack B:** Dedicated wooden `ship_rail.png` (or dark timber bulwark) for naval decks |
| **Non-Forest Cover (`woods.png`)** | Only `heartland`, `alpine` (snow pines), and `jungle` (canopy) have custom cover tiles | `coral`, `canyon`, `sky`, and `eclipse` can't use `T` cover without leaking green trees | **Pack B:** Add `coral/woods.png` (bioluminescent coral fan grove) and `canyon/woods.png` (desert palm/cactus cluster) |
| **Color-Swapped Wall Kits (`walls/*.png`)** | 4-piece stone castle wall kit tinted across 7 biomes | Works well for castles/fortresses; looks slightly uniform across 15 Acts | Optional later polish; already reads very cleanly |

---

## 3. Tile-Edge Transitions & Environmental Depth (Canvas Renderer Upgrades)

Even before generating new tiles, upgrading `ChroniclesMapCanvas.tsx` with **automatic neighbor-aware edge transitions** removes the "stamped square tile" look across **all 75 battles at once**:

1. **Shoreline Foam & Wet-Sand Bevel (`water ↔ land`):**
   - Automatically draw a soft 4–5px animated shoreline highlight / wet-sand rim on every edge where `water` meets `plains`, `road`, `hill`, or `ruins` (and a soft glowing orange ember rim where `obsidian` lava meets basalt!).
2. **3D Wall & Hill Drop-Shadows:**
   - Draw a subtle soft shadow along the **South** and **East** edges of every `wall` (`#`) and `hill` (`^`) tile onto adjacent lower ground — immediately gives castles, canyons, and ridges crisp 16-bit depth!
3. **Feathered Road / Path Edges (`road ↔ plains`):**
   - Soften the hard square border where `road` meets `plains` with a gentle 3px edge blend so dirt trails, cobblestones, and ship planks sit naturally in the terrain.
4. **Biome-Matched Bridge Selection:**
   - Automatically pick `bridge_marble.png` in `sky`/`interior`/`coral`, `bridge_obsidian.png` in `obsidian`/`eclipse`, and classic wooden `bridge.png` in `heartland`/`coast`/`jungle`/`canyon`/`alpine`.

---

## 4. High-Impact Art Packs for v13.0 (3 Packed `2×2` Tile Sheets — Ready-to-Use Prompts)

> Generate each pack as a **`1:1` square** image (no attachments needed) and drop it in chat — I'll slice all 4 tiles, wire them into `ChroniclesMapCanvas.tsx`, and verify!

- [x] **Pack A — Coastal Beach Tileset (`public/chronicles/tiles/coast/` — `1:1` Square, `2×2` Grid)**
```text
A clean 2x2 grid of 4 seamless top-down 16-bit SNES / HD-2D tactical RPG terrain tiles (Shining Force / Fire Emblem GBA / Octopath style), crisp readable pixel-art painterly texture, orthographic top-down view, full-bleed square tiles filling each quadrant completely. STRICTLY NO text, NO labels, NO grid lines, NO border frames, NO characters, NO shadows cut off at edges.

Top-left (coast/plains.png): Sunlit warm golden beach sand with subtle wind ripples, tiny scattered seashells, and smooth seamless edges.

Top-right (coast/woods.png): Lush tropical coastal palm tree cluster and ferns growing directly out of warm golden beach sand (NO green meadow grass).

Bottom-left (coast/hill.png): Weathered grey-tan coastal sea-rock outcrop and tidal cliff mound rising from warm golden beach sand (NO green grass).

Bottom-right (coast/road.png): Weathered coastal cobblestone-and-timber boardwalk trail set into warm golden beach sand, straight horizontal orientation.
```

- [x] **Pack B — Specialty Bridges & Non-Forest Cover (`1:1` Square, `2×2` Grid)**
```text
A clean 2x2 grid of 4 seamless top-down 16-bit SNES / HD-2D tactical RPG terrain tiles (Shining Force / Fire Emblem GBA / Octopath style), crisp readable pixel-art painterly texture, orthographic top-down view, full-bleed square tiles filling each quadrant completely. STRICTLY NO text, NO labels, NO grid lines, NO border frames, NO characters.

Top-left (bridge_marble.png): Ornate white-marble and gilded gold celestial stone bridge running STRICTLY STRAIGHT HORIZONTALLY left-to-right with carved marble balustrades along the top and bottom edges over soft sky-blue mist/water.

Top-right (bridge_obsidian.png): Dark volcanic obsidian-and-runed-iron stone bridge running STRICTLY STRAIGHT HORIZONTALLY left-to-right with low spiked dark stone rails along the top and bottom edges over glowing dark chasm.

Bottom-left (coral/woods.png): Dense cluster of glowing turquoise, pink, and seafoam bioluminescent coral fans and sea-anemones growing on pale sandy-teal sunken reef stone (NO green forest trees).

Bottom-right (canyon/woods.png): Desert canyon oasis palm trees, desert agave, and red-rock scrub bushes growing on warm terracotta desert sand (NO green meadow grass).
```

- [x] **Pack C — Bespoke Late-Game Biome Hills (`1:1` Square, `2×2` Grid)**
```text
A clean 2x2 grid of 4 seamless top-down 16-bit SNES / HD-2D tactical RPG elevated hill/ridge terrain tiles (Shining Force / Fire Emblem GBA / Octopath style), crisp readable pixel-art painterly texture, orthographic top-down view, full-bleed square tiles filling each quadrant completely. STRICTLY NO text, NO labels, NO grid lines, NO border frames, NO characters, NO green grass.

Top-left (coral/hill.png): Jagged elevated pale-teal and coral-encrusted sunken reef rock outcrop rising from pale sandy reef stone.

Top-right (obsidian/hill.png): Dramatic jagged dark-black volcanic basalt crag and ridged obsidian rock mound with subtle faint ember cracks in the crevices.

Bottom-left (sky/hill.png): Elevated sunlit white-marble and burnished-gold terraced sky-island stone ridge surrounded by pale ivory cloud-stone.

Bottom-right (eclipse/hill.png): Dramatic jagged starlit obsidian rock spire encrusted with glowing amethyst-violet astral crystals rising from dark eclipse flagstones.
```

---

## 5. Recommended One-at-a-Time Execution Order

1. **Pass 1 (Zero-Art Canvas Transitions):** Shoreline foam/lava rims + 3D wall/hill drop-shadows + feathered road edges in `ChroniclesMapCanvas.tsx` *(upgrades all 75 maps immediately!)*.
2. **Pass 2 (Quick Audit Fixes #1.1–#1.6):** Fix `B48` green trees, `B39` Pearl Monastery pin, `B46`/`B48` abyssal biome, `B51` alpine→sky, `B62` obsidian→sky, and `B34` Corsair's Cove layout.
3. **Pass 3 (Pack A — Coastal Beach Tiles):** Generate & wire `coast/` tiles so `B6–B9`, `B26`, `B28`, `B29` become true sandy beaches.
4. **Pass 4 (Pack B & Pack C — Bridges, Cover & Bespoke Hills):** Wire marble/obsidian bridges, coral/canyon cover, and bespoke late-game hills.
5. **Pass 5 (Optional Layout Variety #1.7):** Refresh any repeated Book II/III map silhouettes you want to feel more distinct.
