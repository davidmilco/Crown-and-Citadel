# Crown & Citadel — v12.0 Roadmap: *The Living World of Solaria*

> **Design Philosophy:** Transform Book I (*The Dawnblade Company*, Battles 1–25) from a chain of standalone tactical maps into a true **Shining Force I / II** adventure — featuring a **scrollable Overworld Continent**, **5 unique biome-matched explorable Towns**, **reactive townsfolk**, and **required "find & recruit" town quests** connecting the battles together, all with **zero inventory or shop bloat**.
>
> **Rollout Strategy:** Nail the exploration loop, pacing, and UX on **Book I (`v12.0`)** first, playtest thoroughly, then expand to **Books II & III (`v12.5`)**.

---

## 1. Core Exploration Loop (`v12.0` — Book I)

```
  [Walkable Biome Town]  <===>  [Scrollable Solaria Overworld]  ===>  [Tactical Battle]
    • Talk to villagers            • Walk Kaelen solo                    • Existing 25 battles
    • Find & recruit heroes          along roads & bridges               • Return to Overworld
    • Sanctuary (Promotions)       • Step on Town -> Enter Town            or Town on victory
    • Campfire (Party Banter)      • Step on Active Battle Node          • Fast-Travel / War Tent
    • War Tent (Lineup/Replays)      -> Trigger Cutscene & Fight           always available!
```

### Key UX Principles
- **Zero Soft-Locks & Zero Tedium:**
  - Walking the overworld is the primary way to advance, **and** the **War Tent** (or Overworld Fast-Travel HUD button) lets players replay cleared battles or jump straight back to any unlocked town at any time.
  - A subtle **Compass / Objective Banner** at the top of the screen always tells you your current story goal (e.g., *"Find Sun Cleric Sera at the Northern Chapel in Timbermill"* or *"March east across Dawnbridge to Battle 3: Whispering Woods"*).
  - Active quest NPCs and unlocked battle nodes display a gentle golden **`!`** or pulsing ring on the map so you never get lost.
- **Solo Protagonist:** Kaelen walks solo through towns and across the overworld (classic *Shining Force I* Max style).
- **Full Existing Save Compatibility:** Existing saves mid-Book I automatically unlock the Overworld up to their highest cleared battle and mark already-recruited heroes' quests as complete.

---

## 2. The Solaria Overworld Map (`36 × 24` Scrollable Continent)

One continuous, handcrafted 16-bit tile continent covering all **5 Acts of Book I** using our existing biome tile sets:

| Region | Grid Quadrant | Biome Tiles | Town Hub | Battle Nodes Along the Road |
| :--- | :--- | :--- | :--- | :--- |
| **Act I — Solarian Heartland** | West-Center | Meadow, woods, river, stone bridges | **Timbermill Village** | B1 Dawnbridge → B2 Timbermill Gate → B3 Whispering Woods → B4 Mill Crossing → B5 Border Keep |
| **Act II — Sunken Coast** | South-West / South | Coast sand, ocean, piers, sunken ruins | **Stormport Harbor** | B6 Harbor Pier → B7 Smuggler's Cove → B8 Cliffside Battery → B9 Sunken Causeway → B10 Temple of Tides |
| **Act III — Redrock Canyons** | Center-East | Desert sand, canyon cliffs, oasis | **Dustwater Oasis** | B11 Redrock Trail → B12 Twin Gorge → B13 Caravan Outskirts → B14 Ironvein Mine → B15 Canyon Gate |
| **Act IV — Frostpeak Alps** | North-East | Snow plains, frozen lake, pine forests | **Snowdrift Village** | B16 Frostpeak Pass → B17 Mirror Lake → B18 Snowdrift Relief → B19 Artificer's Foundry → B20 Ice Spire |
| **Act V — Obsidian Frontier** | Far East | Volcanic ash, obsidian walls, lava chasm | **Obsidian Siege Camp** | B21 Ashfall Wastes → B22 Shattered Causeway → B23 Outer Bastion → B24 Grand Cathedral → B25 Obsidian Throne |

- **Road Progression Barriers:** Bridges/passes into the next Act remain blocked by an impassable gate or patrol until the current Act's finale battle (B5, B10, B15, B20) is cleared, naturally pacing exploration region by region!
- **Overworld Controls:** WASD / Arrow Keys **plus** click/tap-to-walk pathfinding (A* on walkable roads/grass), with smooth camera follow.

---

## 3. Five Handcrafted Explorable Towns (`20 × 14` to `22 × 16` Scrolling Maps)

Replacing the single `12×8` meadow square in Book I with 5 distinct, lived-in hubs:

1. **Timbermill Village (Act I — Heartland):** Town square, stone cottages, northern chapel glade, eastern watchtower, river bridge, Sanctuary, Campfire, War Tent, South/East exit to Overworld.
2. **Stormport Harbor (Act II — Coast):** Cobblestone waterfront, wooden ship piers, anchored galleon deck, harbor tavern square, lighthouse overlook, Sanctuary, War Tent.
3. **Dustwater Oasis (Act III — Canyon):** Sandstone caravan plaza, shimmering oasis pool, palm grove, ancient obelisk shrine, caravan tents, Sanctuary, War Tent.
4. **Snowdrift Village (Act IV — Alpine):** Snow-dusted cottages with glowing warm braziers, frozen lakefront dock, secluded pine shrine, Sanctuary, War Tent.
5. **Obsidian Siege Camp (Act V — Obsidian):** Fortified Dawnblade war camp overlooking the volcanic citadel, siege banners, vanguard barricade, Sanctuary, War Council Tent.

---

## 4. Required "Find & Recruit" Story Quests (Book I)

Non-battlefield heroes now join through **required exploration quests** before the next battle node unlocks (just like finding Anri in *Shining Force I*):

| Hero | Timing | Quest Trigger & Location | Type |
| :--- | :--- | :--- | :--- |
| **Kaelen, Wren, Tilly, Mona, Percy** | Prologue (Before B1) | Solaria / Timbermill opening alarm sequence (existing prologue upgraded into full Timbermill Village!) | Starting 5 |
| **Sera** *(Sun Cleric)* | After B2, before B3 | Villager in Timbermill mentions Sera is tending wounded at the **Northern Chapel Glade** → talk to Sera to recruit & unlock B3! | **Town Quest (Required)** |
| **Rowan** *(Border Ranger)* | After B4, before B5 | Scout reports a ranger watching Ironhold's wyverns from **Timbermill's Eastern Watchtower** → talk to Rowan to recruit & unlock B5! | **Town Quest (Required)** |
| **Bram** *(Axe-Master)* | Upon entering Act II, before B6 | Harbor master in **Stormport Harbor** mentions an old axe veteran down on the **Southern Pier** → talk to Bram to recruit & unlock B6! | **Town Quest (Required)** |
| **Elder Aldric** *(Arcane Sage)* | Upon entering Act III, before B11 | Caravan guide in **Dustwater Oasis** points you to the **Ancient Oasis Obelisk** → talk to Aldric to recruit & unlock B11! | **Town Quest (Required)** |
| **Lyra** *(Blade-Dancer)* | Upon entering Act IV, before B16 | Elder in **Snowdrift Village** mentions a silver-haired swordswoman at the **Frozen Lakefront Shrine** → talk to Lyra to recruit & unlock B16! | **Town Quest (Required)** |
| **Warden Garrick** *(Shield Warden)* | During Battle 18 | **Battlefield Defection** (*Warden's Redemption*) — kept as a dramatic in-battle story join! | **Battlefield Story Join** |

---

## 5. Lived-In World Polish (Zero Inventory Bloat)

- **Reactive Townsfolk NPCs (3–5 per town):** Guards, villagers, sailors, scholars, and scouts whose dialogue updates as you clear battles in their Act.
- **Inspectable Landmarks & Hidden Shrine Blessings:** Walk up to town signs, bookshelves, statues, or hidden sparkling tiles to read short lore notes — plus **1 hidden micro-blessing per town** (e.g., *Fountain of Dawn: +2 Max HP to Kaelen*, *Old Whetstone: +1 ATK*, etc.) tracked cleanly in save state with zero inventory UI!
- **Full EN / ES / PT-BR Localization:** All town names, objective banners, NPC chats, recruitment dialogues, and landmark lore localized across English, Spanish, and Portuguese.

---

## 6. Implementation Phases (`v12.0` — Book I Trial) — ✅ COMPLETE

- [x] **Phase 1 — World & Quest Data Model:** ✅ `src/engine/chronicles/worldData.ts`, backward-compatible `ChroniclesProgress` save state (`completedQuests`, `claimedBlessings`, `currentTownId`, `overworldPos`), and 5 required Hero Recruitment Quests.
- [x] **Phase 2 — Illustrated `16:9` Solaria Overworld & 5 Painted Towns:** ✅ `solaria_overworld.jpg` + 5 painted `16:9` town hubs (`timbermill.jpg`, `stormport.jpg`, `dustwater.jpg`, `snowdrift.jpg`, `obsidian_camp.jpg`) + 4 real 2.5-head chibi villager sprites (`npc_elder`, `npc_guard`, `npc_merchant`, `npc_sailor`).
- [x] **Phase 3 — Battle & Story Integration (`ChroniclesApp.tsx`):** ✅ Seamless `Town ⇄ Overworld ⇄ Battle` flow, smooth road-running solo Kaelen, zero-scroll single-screen layout, War Tent quest redirects, and hidden one-time shrine blessings.
- [x] **Phase 4 — Localization & Automated Reachability Tests:** ✅ Full EN / ES / PT-BR localization + strict Vitest BFS reachability tests verifying all 25 Overworld Battle IDs and 100% of every Town NPC, Quest, Sanctuary, Campfire, War Tent, Blessing, and Exit Gate even with all 10 companions present.

---

## 7. Full Trilogy Expansion (`v12.5` — Books II & III) — ✅ COMPLETE

> **Total Art Needed for ALL of Books II & III: 12 `16:9` Widescreen Painted Maps** *(6 for Book II, 6 for Book III — zero new NPC sprites needed, reusing our 4 chibi villagers!)*.
> Generate in `16:9` landscape (no attachments needed) and drop them in chat in any order!

### Book II — *The Sunken Crown* (6 `16:9` Maps • Required Quests: Corvus & Naya)

- [x] **1. Sunken Isles Overworld (`public/chronicles/world/sunken_isles_overworld.jpg` — `16:9`)**
```text
A gorgeous panoramic 16-bit HD-2D tactical JRPG fantasy archipelago overworld map (Fire Emblem / Unicorn Overlord / Chrono Trigger aesthetic), painterly rich colors, crisp hand-drawn overhead 3/4 bird's-eye cartographic perspective, lush natural terrain transitions with zero grid lines. STRICTLY NO text, NO labels, NO place names, NO compass rose, NO UI icons, NO map border frame, NO characters.

One unified fantasy tropical-and-abyssal island archipelago surrounded by deep ocean, smoothly blending five distinct regions connected by subtle sea causeways, timber bridges, and winding island paths:
- WEST (left): Sunlit harbor wharf with a wooden galleon docked beside coastal cliffs and rocky sea stacks.
- NORTH-WEST / CENTER-LEFT: Lush dense Emerald Canopy tropical jungle island with mossy Mayan-style stone temple ruins and cascading waterfalls.
- CENTER: Bioluminescent turquoise Coral Reef islands with glowing teal coral arches, pearl monastery shrine, and shallow reef bridges.
- EAST / SOUTH-EAST: Half-submerged ancient white-and-teal Drowned Empire marble colonnade city rising out of the sea with grand flooded causeways.
- FAR EAST (right edge): Dramatic dark deep-sea Abyssal Trench chasm glowing with eerie cyan-violet light, crowned by a towering dark obsidian-and-coral Sunken Crown Throne fortress.
```

- [x] **2. Act VI Hub — Dawnblade Galleon Wharf (`public/chronicles/towns/galleon_wharf.jpg` — `16:9`)**
```text
A lush top-down 3/4 bird's-eye 16-bit HD-2D JRPG coastal staging wharf map (Chrono Trigger / Octopath Traveler / Shining Force style), sunlit turquoise sea and weathered timber docks. STRICTLY NO characters, NO people, NO text, NO UI, NO grid lines, NO border frame.

A wide open wooden harbor wharf and stone sea-wall plaza with a warm central brazier campfire and generous walkable space.
- Left side: a grand moored wooden Dawnblade sailing galleon docked beside a glowing golden sun-mosaic harbor shrine.
- Right side: a royal-blue and gold military command war tent pitched among nautical crates and ropes.
- Top-center & right edge: wide stone road exits leading out toward the shattered sea causeways.
```

- [x] **3. Act VII Hub — Emerald Canopy Camp (`public/chronicles/towns/emerald_canopy.jpg` — `16:9`)**
```text
A lush top-down 3/4 bird's-eye 16-bit HD-2D JRPG tropical jungle camp map (Chrono Trigger / Octopath Traveler / Shining Force style), rich emerald ferns, sunlit canopy shafts, and mossy stone ruins. STRICTLY NO characters, NO people, NO text, NO UI, NO grid lines, NO border frame.

A bright jungle clearing built over ancient mossy stone temple flagstones with a crackling central campfire and generous open walkable space.
- Top-left: a mossy sunlit stone sanctuary shrine with a glowing golden sun emblem.
- Top-right: an overgrown stone lookout arch and pirate supply stash (where a corsair captain waits).
- Bottom-right: a royal-blue and gold military command war tent pitched beneath giant tropical palms.
- Left edge, right edge, and bottom-center: wide mossy stone trail exits leading out into the jungle.
```

- [x] **4. Act VIII Hub — Coral Reef Outpost (`public/chronicles/towns/coral_outpost.jpg` — `16:9`)**
```text
A lush top-down 3/4 bird's-eye 16-bit HD-2D JRPG bioluminescent coral reef village map (Chrono Trigger / Octopath Traveler / Shining Force style), shimmering teal reef stone, glowing pink-and-cyan coral formations, and crystal tidepools. STRICTLY NO characters, NO people, NO text, NO UI, NO grid lines, NO border frame.

A serene coastal-reef outpost built on a wide open pale-coral stone plaza with a glowing lantern brazier in the center and generous walkable space.
- Top-left: a pearl-and-coral sanctuary shrine with a glowing golden sun mosaic.
- Top-center: a tranquil Pearl Monastery meditation courtyard ringed by turquoise tidepools (where a tide monk meditates).
- Right side: a royal-blue and gold military command war tent beside coral arches.
- Left edge, right edge, and bottom-center: wide coral stone bridge exits leading out across the reef.
```

- [x] **5. Act IX Hub — Drowned Empire Staging (`public/chronicles/towns/drowned_staging.jpg` — `16:9`)**
```text
A lush top-down 3/4 bird's-eye 16-bit HD-2D JRPG sunken marble temple plaza map (Chrono Trigger / Octopath Traveler / Shining Force style), grand flooded white-and-teal marble colonnades, glowing cyan braziers, and shallow glistening water channels. STRICTLY NO characters, NO people, NO text, NO UI, NO grid lines, NO border frame.

An ancient sunken imperial courtyard with a wide open dry marble plaza in the center and a warm golden brazier campfire, leaving generous walkable space.
- Top-left: an intact golden-sun sanctuary altar between tall marble columns.
- Right side: a royal-blue and gold military command war tent pitched beside fallen marble statues and supply crates.
- Left edge, right edge, and bottom-center: grand flooded marble archways leading out into the Drowned Empire.
```

- [x] **6. Act X Hub — Abyssal Threshold Camp (`public/chronicles/towns/abyssal_threshold.jpg` — `16:9`)**
```text
A dramatic top-down 3/4 bird's-eye 16-bit HD-2D JRPG deep-sea abyssal forward camp map (Chrono Trigger / Octopath Traveler / Shining Force style), dark obsidian-and-coral stone, eerie glowing cyan-violet abyssal light along the outer chasm edges. STRICTLY NO characters, NO people, NO text, NO UI, NO grid lines, NO border frame.

A fortified staging plateau on dark sea-worn stone overlooking a glowing bioluminescent abyssal chasm, with a bright central camp bonfire and generous open walkable ground.
- Top-left: a glowing golden sun sanctuary altar lighting up the dark stone.
- Top-center: an ancient sea-stone parapet overlooking the abyssal trench.
- Right side: a royal-blue and gold military war council tent flanked by glowing torches and weapon racks.
- Left edge, right edge, and bottom-center: wide stone bridge exits leading toward the Sunken Crown.
```

---

### Book III — *The Eclipse of Solaria* (6 `16:9` Maps • Required Quests: Drakon, Aurelia & Valen)

- [x] **7. Astral Skies Overworld (`public/chronicles/world/astral_skies_overworld.jpg` — `16:9`)**
```text
A gorgeous panoramic 16-bit HD-2D tactical JRPG floating sky-islands overworld map (Fire Emblem / Unicorn Overlord / Chrono Trigger aesthetic), painterly rich colors, crisp hand-drawn overhead 3/4 bird's-eye cartographic perspective, luminous sunlit clouds blending into starlit violet cosmos on the right, zero grid lines. STRICTLY NO text, NO labels, NO place names, NO compass rose, NO UI icons, NO map border frame, NO characters.

A breathtaking chain of five floating celestial sky-islands suspended above golden clouds, connected by gleaming golden sky-bridges and rainbow light-paths:
- WEST (left): Lush floating emerald-and-gold Dragon Aerie mountain island with sunlit stone Dragon Sanctuary perches.
- NORTH-CENTER: Radiant white-marble Sanctuary of the First Dawn island with golden domes, gardens, and a glowing solar obelisk.
- SOUTH-CENTER: Grand bronze-and-gold Sun-Forge Bastion sky-fortress island with glowing solar furnaces and grand bridges.
- EAST-CENTER: Shattered twilight Astral Wastes floating obsidian-and-starlight islands drifting over a violet void.
- FAR EAST (right edge): Towering dark-and-gold Eclipse Citadel cathedral floating amidst a glowing purple-and-gold solar eclipse sky.
```

- [x] **8. Act XI Hub — Dragon Aerie Overlook (`public/chronicles/towns/dragon_aerie.jpg` — `16:9`)** *(Diagonal Cliff-Edge Promenade — NO central campfire circle!)*
```text
A lush top-down 3/4 bird's-eye 16-bit HD-2D JRPG floating sky-mountain cliff overlook (Chrono Trigger / Octopath Traveler / Shining Force style), sunlit golden sandstone terraces perched high above billowing white clouds. STRICTLY NO characters, NO people, NO text, NO UI, NO grid lines, NO border frame, NO central circular campfire plaza.

An asymmetrical diagonal cliffside sky-promenade running from bottom-left up toward top-right, with wide open walkable stone decks:
- Right side overlook: a colossal carved golden Dragon Head pedestal and wind-chime roost jutting out over the open clouds.
- Upper-left stone ledge: a royal-blue and gold command pavilion tent sheltered beside mountain pines.
- Bottom-right terraced alcove: a sunlit golden sun-altar shrine with warm braziers.
- Bottom-left & top-right edges: gleaming golden sky-bridge exits crossing into the clouds.
```

- [x] **9. Act XII Hub — Sanctuary of the First Dawn (`public/chronicles/towns/dawn_sanctuary.jpg` — `16:9`)** *(Twin-Bridge Reflecting Pool Garden — NO blue war tent!)*
```text
A lush top-down 3/4 bird's-eye 16-bit HD-2D JRPG radiant celestial marble garden temple (Chrono Trigger / Octopath Traveler / Shining Force style), luminous white marble, golden filigree, blossoming cherry-and-gold trees, and a crystal-clear turquoise reflecting pool. STRICTLY NO characters, NO people, NO text, NO UI, NO grid lines, NO border frame, NO campfire pit, NO military tent.

A serene palatial sky-garden divided horizontally by a long shimmering turquoise reflecting pool crossed by TWO ornate arched white-marble footbridges, with wide walkable marble walkways on both banks:
- Left garden terrace: a raised crystal-and-gold Oracle Sundial Pavilion surrounded by floating light-pillars.
- Right rose-garden apse: a radiant golden Sun-Fountain sanctuary altar.
- Bottom-left courtyard: an ornate golden war-planning map table beneath a white silk sun-canopy.
- Top-center & bottom-center: grand white-marble sky-bridge gates.
```

- [x] **10. Act XIII Hub — Sun-Forge Bastion Camp (`public/chronicles/towns/sunforge_bastion.jpg` — `16:9`)** *(Celestial Bronze Foundry & Giant Solar Anvil — Industrial Sky-Forge!)*
```text
A lush top-down 3/4 bird's-eye 16-bit HD-2D JRPG celestial bronze foundry courtyard (Chrono Trigger / Octopath Traveler / Shining Force style), warm burnished brass, carved stone tiles inlaid with glowing golden gear-channels, and radiant molten-gold furnace light. STRICTLY NO characters, NO people, NO text, NO UI, NO grid lines, NO border frame, NO central campfire circle.

A dramatic open sky-foundry deck with a distinctive industrial-celestial layout:
- Upper-right corner: a towering glowing Molten-Gold Solar Furnace and giant ceremonial celestial anvil with sparks rising.
- Left side: a wide armored stone Golem Awakening Bay framed by glowing golden rune pillars and brass cranes.
- Top-left alcove: a royal-blue and gold tactical command awning beside stacked golden shields and weapon racks.
- Bottom-right terrace: a radiant sun-crest sanctuary pedestal.
- Bottom-center & right edge: heavy gilded drawbridge exits.
```

- [x] **11. Act XIV Hub — Astral Wastes Outpost (`public/chronicles/towns/astral_outpost.jpg` — `16:9`)** *(Three Separate Floating Star-Islands Connected by Light-Bridges!)*
```text
A dramatic top-down 3/4 bird's-eye 16-bit HD-2D JRPG cosmic floating islands map (Chrono Trigger / Octopath Traveler / Shining Force style), swirling deep-violet starlit nebula void all around, dark star-flecked obsidian rock, and luminous golden-cyan energy bridges. STRICTLY NO characters, NO people, NO text, NO UI, NO grid lines, NO border frame.

THREE distinct floating obsidian sky-islets suspended over a starry purple cosmos, connected by two wide walkable bridges of glowing golden light:
- Left floating islet: an ancient glowing golden Sun-Crystal Obelisk sanctuary illuminating the dark stone.
- Center floating islet: a cozy open starlit stone plateau with a warm glowing astral brazier and scattered star-charts.
- Right floating islet: a gleaming brass celestial telescope beside a royal-blue and gold command tent and supply crates.
- Top-center & far-right: shimmering golden astral portal bridges leading out into the void.
```

- [x] **12. Act XV Hub — Eclipse Citadel Threshold (`public/chronicles/towns/eclipse_threshold.jpg` — `16:9`)** *(Grand Vertical Cathedral Processional — NO campfire circle, NO tent!)*
```text
A dramatic top-down 3/4 bird's-eye 16-bit HD-2D JRPG grand celestial cathedral processional (Chrono Trigger / Octopath Traveler / Shining Force style), monumental black-and-gold marble architecture, crimson-and-gold royal carpet, towering colonnades, and glowing purple-and-gold eclipse sky along the edges. STRICTLY NO characters, NO people, NO text, NO UI, NO grid lines, NO border frame, NO circular campfire plaza, NO camping tents.

A breathtaking symmetrical grand cathedral approach leading straight upward to colossal ornate Eclipse Doors at the top:
- Center axis: a wide, grand crimson-and-gold carpeted marble processional walkway and broad ceremonial steps climbing straight toward the towering eclipse-crested cathedral doors at the top-center.
- Left marble balcony: an illuminated golden Dawnblade war-strategy table surrounded by tall golden banners and braziers.
- Right marble balcony: a radiant white-and-gold First Dawn Sanctuary altar bathed in a shaft of golden sunlight piercing the eclipse.
- Bottom-center: a grand starlit marble bridge entrance arriving from the Astral Wastes.
```
