# Campaign & Story Design Plan: *Crown & Citadel — The Four Banners*

> [!NOTE]
> **Scope:** **25 Unique Missions & Maps** (**5 per Act**: Shared Act I + Branch A *Act II-A & III-A* + Branch B *Act II-B & III-B* — **15 missions per playthrough**).
> **Core Promise:** **Wren**, **Percy**, **Mona**, and **Tilly** are the four equal Field Hero sisters with **strict gameplay parity** (identical stat/Valor budgets and equal spotlights), leading a medieval fantasy revolution that splits on a defining moral & strategic choice.

---

## 1. The Four Sisters (Equal Power Budget & Distinct Roles)

| Sister | Role & Hero Archetype | Command Aura (Radius 2) | Hero Power (100 Valor) | Personality & Arc |
| :--- | :--- | :--- | :--- | :--- |
| **Wren** *(Oldest)* | **Shield of the Rebellion** — Mounted Paladin-Knight | `+15% Atk / +15% Def` to nearby allies | **Aegis Rally**: Heals allies within 3 tiles (`+3 HP`) & `+15% Atk` this turn | Steady, protective, strategic. Carries the weight of leadership and champions the **Bulwark ("Hold & Fortify")** path. |
| **Percy** *(Second)* | **Sky-Captain** — Flying Gryphon Lord | `+20% Atk / +10% Def` to nearby allies | **Gale Dive**: `+25% Atk` across the army & `+2 HP` heal within 3 tiles | Bold, quick-witted, fearless. Commands the skies and champions the **Vanguard ("Push On")** path. |
| **Mona** *(Twin)* | **Arcane Tactician** — Sun-Arcane Archmage | `+20% Atk / +10% Def` (hits both Ground & Air!) | **Starfall Ward**: `+20% Atk / +20% Def` & `+2 HP` arcane ward within 3 tiles | Sharp, observant, clever. Outsmarts Kael's siege traps and backs **Bulwark** alongside Wren. |
| **Tilly** *(Twin)* | **Vanguard Breaker** — Storm-Cavalry Champion | `+20% Atk / +10% Def` (fast charger & capturer) | **Twin Thunder**: `+30% Atk / +15% Def` breakthrough surge across all forces | Energetic, fiercely loyal, unstoppable momentum. Breaks stalemates and backs **Vanguard** alongside Percy. |

> [!TIP]
> **Sisterhood Rule:** Whichever branch the player chooses at the Rebel Council after Act I, **all four sisters stay united** — respecting the Council's vote and fighting side-by-side with route-specific banter, while both branches remain playable from the Realm Map.

---

## 2. Expanded World Cast, Factions & Story Concepts

### The Iron Crown (Antagonists)
- **High Regent Malakor** *(The Despot)*: Cunning, composed tyrant who abolished the Provincial Councils under the claim that only an iron fist prevents civil war. Rules through tax-crushing garrisons, fortified Gatehouses, and forbidden arcane war-forges.
- **Warden Garrick** *(Honorable Old Guard)*: Veteran Ironhold general guarding the western passes. Respects courage and hates cruelty — his crisis of conscience is a major turning point in **both** routes.
- **Admiral Vespera** *(Storm-Archmage of the Armada)*: Brilliant commander of the eastern Dragon Aeries and Dreadnought Galleons; fiercely devoted to order until she sees Malakor's desperation.
- **High Artificer Kael** *(Master of the Arcane Forge)*: Malakor's obsessive royal engineer who builds **War Golems**, **Runic Gatehouses**, and **Arcane Obelisks** — a recurring tactical rival for Mona & Tilly.

### Third-Party Allies to Win Over
- **The Sky-Watchers of Sunspire**: Reclusive mountain gryphon-keepers who rally to Percy once the rebellion proves it won't burn neutral peaks.
- **The Free Harbor Guilds**: Coastal shipwrights and merchants strangled by Vespera's naval blockade; liberating their ports unlocks Harbors & Longships.
- **The Ironhold Reformers**: Exhausted border towns inside Malakor's own territory who watch closely to see whether the sisters fight as liberators or new conquerors.

### Signature Tactical Set-Pieces Across the 25 Missions
- **Standard Siege & Liberation** (`capture_or_rout`): Combined-arms land, air, and naval battles.
- **Hold-the-Line Defenses** (`survive_turns`): Defend castles, bridges, and ports against escalating waves.
- **Commander Duels** (`slay_hero`): Cut through escorts to defeat a key enemy leader.
- **Timed Village Rescues**: Capture neutral Villages before enemy raiders reach them to trigger allied militia reinforcements.
- **Arcane Obelisks** *(Act III Boss Structures)*: Destructible runic towers (like Castle Gates) guarding Malakor's inner fortresses that must be shattered by Trebuchets, Dragons, or War Golems.

---

## 3. Branching 25-Mission Architecture

```mermaid
flowchart TD
    A1["Shared Act I: The Spark of Rebellion\n5 Missions (M1–M5)"] --> Council{"The Rebel Council Choice\nHow far do we push?"}
    Council -->|"Push On (Percy & Tilly)"| A2A["Act II-A: Vanguard — Breaking the Blockade\n5 Missions (M6A–M10A)"]
    A2A --> A3A["Act III-A: Vanguard — The Obsidian Throne\n5 Missions (M11A–M15A)"]
    Council -->|"Hold & Fortify (Wren & Mona)"| A2B["Act II-B: Bulwark — The Unbroken Line\n5 Missions (M6B–M10B)"]
    A2B --> A3B["Act III-B: Bulwark — The Despot's Gamble\n5 Missions (M11B–M15B)"]
```

---

## 4. Complete 25-Mission Blueprint

### Shared Act I — The Spark of Rebellion *(5 Missions: M1–M5)*
*Overthrowing the local occupation and liberating the Solarian heartland.*

| # | Mission Title | Lead Sister | Enemy Hero | Map & Size | Domains | Objective | Key Story & Scripted Beat |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Border Keep** | **Wren** | Garrick | `border_keep` (14×10) | Land + Gate | Capture / Rout | Uprising begins; Gate breach triggers Garrick's reserve Knights |
| **2** | **Sunspire Pass** | **Percy** | Garrick | `sunspire_pass` (18×12) | Land + Air + Gates | Capture / Rout | Sky-Watchers join Percy; Trebuchet & Gryphon mountain flank |
| **3** | **Twin Citadels** | **Mona** | Kael | `twin_citadels` (16×12) | Land + Magic | Capture / Rout | Mona outsmarts Artificer Kael's mirror-bridge War Golem test |
| **4** | **Iron Valley** | **Tilly** | Garrick | `iron_valley` (26×18) | Land + 4 Bridges | Capture / Rout | Tilly sweeps the four valley bridges to cut off Garrick's supply line |
| **5** | **Solaria's Dawn** | **Wren** *(all 4)* | Garrick | `solarias_dawn` (20×14) | Land + Air + Gates | Capture Citadel | **Act I Climax**: All four sisters liberate the Solarian Capital; Garrick withdraws east |

---

### Branch A — Vanguard ("Push On") *(10 Missions: Act II-A & Act III-A)*
*Percy & Tilly's path: Never let a tyrant rebuild. Cross the seas, dismantle Malakor's war machine, and storm the Obsidian Keep.*

#### Act II-A: Breaking the Blockade *(M6A–M10A)*
| # | Mission Title | Lead Sister | Enemy Hero | Map & Size | Domains | Objective | Key Story & Scripted Beat |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **6A** | **Cinder Coast** | **Tilly** | Vespera | `cinder_coast` (20×14) | Land + Naval | Capture Citadel | Liberate the Free Harbor Guilds to build Solaria's first Longships |
| **7A** | **Shattered Archipelago** | **Percy** | Vespera | `shattered_archipelago` (24×18) | Land + Air + Sea | Capture Citadel | Island-hopping invasion against Dragons, Galleons, and coastal Aeries |
| **8A** | **The Golem Foundry** | **Mona** | Kael | `golem_foundry` (20×16) | Land + Siege | Capture Citadel | Raid Kael's coastal construct yard before his War Golems deploy |
| **9A** | **Twin-Tide Strait** | **Wren** | Vespera | `twin_tide_strait` (22×16) | Air + Naval + Land | **Slay Vespera** | Break Vespera's double-channel naval choke to clear the crossing |
| **10A** | **Fall of the Armada** | **Percy** | Vespera | `fall_of_armada` (24×18) | Full Combined Arms | Capture Citadel | **Act II-A Climax**: Vespera's flagship fleet falls; Ironhold mainland lies open |

#### Act III-A: The Obsidian Throne *(M11A–M15A)*
| # | Mission Title | Lead Sister | Enemy Hero | Map & Size | Domains | Objective | Key Story & Scripted Beat |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **11A** | **The Ashen Wall** | **Tilly** | Garrick | `ashen_wall` (22×14) | Land + Siege | Capture Citadel | Breach Malakor's triple-gate border wall; Ironhold towns fear invaders |
| **12A** | **Garrick's Honor** | **Wren** | Garrick | `garricks_honor` (20×16) | Land + Air | Capture Citadel | Wren spares surrendered Ironhold towns; Garrick yields & reveals the secret pass |
| **13A** | **Sky-Spire Bastion** | **Percy** | Vespera | `skyspire_bastion` (24×16) | Air + Land | Capture Citadel | High-altitude Dragon Aerie clash to strip Malakor of air supremacy |
| **14A** | **The Arcane Crucible** | **Mona** | Kael | `arcane_crucible` (22×16) | Land + Air + Siege | **Slay Kael** | Shatter Kael's Arcane Obelisks and final War Golem legion |
| **15A** | **Storming the Obsidian Keep** | **Player's Choice!** | **Malakor** | `obsidian_keep` (28×20) | Full Combined Arms | Capture Citadel | **Vanguard Finale**: All 4 sisters storm Malakor's throne and establish the Council of Four Banners |

---

### Branch B — Bulwark ("Hold & Fortify") *(10 Missions: Act II-B & Act III-B)*
*Wren & Mona's path: Refuse to become conquerors. Fortify Solaria, protect the liberated towns, win over Ironhold's people, and break Malakor when he overextends.*

#### Act II-B: The Unbroken Line *(M6B–M10B)*
| # | Mission Title | Lead Sister | Enemy Hero | Map & Size | Domains | Objective | Key Story & Scripted Beat |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **6B** | **The Border Watch** | **Wren** | Garrick | `border_watch` (18×14) | Land + Gates | **Survive 8 Turns** | Hold Solaria's fortified frontier gates against Malakor's first counter-offensive |
| **7B** | **Relief of Harbor Town** | **Tilly** | Vespera | `relief_harbor` (20×14) | Land + Naval | Capture Citadel | Break Vespera's naval blockade to keep coastal villages fed and supplied |
| **8B** | **The Saboteur's Bridge** | **Mona** | Kael | `saboteur_bridge` (20×14) | Land + Magic | **Slay Kael** | Expose Kael's false-flag raid meant to turn Solarian border towns against the sisters |
| **9B** | **Skies Over Solaria** | **Percy** | Vespera | `skies_solaria` (22×16) | Air + Land | **Survive 8 Turns** | Intercept Vespera's Dragon raid across the heartland Aeries before villages burn |
| **10B** | **The Prisoner Exchange** | **Wren** | Garrick | `prisoner_exchange` (22×16) | Land + Air | Capture Citadel | **Act II-B Climax**: Sparing Garrick's captured troops sparks open dissent inside Ironhold |

#### Act III-B: The Despot's Gamble *(M11B–M15B)*
| # | Mission Title | Lead Sister | Enemy Hero | Map & Size | Domains | Objective | Key Story & Scripted Beat |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **11B** | **Garrick's Defection** | **Mona** | Kael | `garricks_defection` (20×16) | Land + Siege | Capture Citadel | Malakor orders border towns razed; Garrick breaks ranks and joins the sisters! |
| **12B** | **Tide of Iron** | **Tilly** | Vespera | `tide_of_iron` (24×16) | Land + Air + Sea | **Survive 9 Turns** | Malakor's treasury is failing — he commits Vespera's full armada to a coastal landing |
| **13B** | **The Broken Siege** | **Percy** | Kael | `broken_siege` (22×16) | Air + Land + Siege | **Slay Kael** | Counter-strike Kael's forward Trebuchet & Obelisk camp before it shells the capital |
| **14B** | **March of the Tyrant** | **Wren** | **Malakor** | `march_of_tyrant` (24×18) | Full Combined Arms | **Survive 10 Turns** | Malakor personally crosses the river with his Royal Guard — hold the outer ring! |
| **15B** | **Stand at Solaria's Gates** | **Player's Choice!** | **Malakor** | `solarias_gates` (26×18) | Full Combined Arms | **Slay Malakor** / Rout | **Bulwark Finale**: Shatter Malakor's Grand Invasion on home soil as his own provinces rise up and lock him out of the Iron Throne! |

---

## 5. Phased Build Cadence (Phase 5)

We'll build Phase 5 in clean, playable chapters so every step is tested and playable right away:
- **Step 5A**: Add **Wren, Percy, Mona, Tilly**, **High Artificer Kael**, and **High Regent Malakor** (balanced Hero stats, custom pixel portraits with 4 expressions each).
- **Step 5B**: Complete **Shared Act I (Missions 1–5)** + *Solaria's Dawn* map + **Rebel Council Choice** screen & branching Realm Map UI.
- **Step 5C**: Build **Act II-A (Vanguard: M6A–M10A)**.
- **Step 5D**: Build **Act III-A (Vanguard: M11A–M15A)**.
- **Step 5E**: Build **Act II-B (Bulwark: M6B–M10B)**.
- **Step 5F**: Build **Act III-B (Bulwark: M11B–M15B)**.
