# Dawnblade Saga — Improvement Notes

Reference for the Shining Chronicles campaign (Books I–III, Battles 1–75). These are suggestions from a pass over the battle data, the camp flow, and the map renderer. The locked pillars in `CHRONICLES_DESIGN.md` stay as they are: full heal between battles, no inventory, damage-based experience, and Kaelen’s retreat rule.

Work top to bottom. Each section is a separate pass.

---

## Priority

1. **Story presence.** A player halfway through the saga can clear battle after battle and still not know why the company is marching. This is the change that shows up on the next session. The lines should play on the cleared field and in town, not only in a box on the way back to camp.
2. **Battle identity.** From Book II on, fights are stamped from a mold: same coordinates, four enemy types rotated through them, and “defeat everyone.” A bigger or prettier map still feels like the last fight when the puzzle does not change.
3. **Map identity.** Book I is actually small. Books II and III are large enough and repeat silhouettes.
4. **More tiles.** The v13 biome art, bridges, hills, shoreline foam, and wall shadows are already in `ChroniclesMapCanvas.tsx`. Another ground tile will show up the least.

---

## 1. Story presence

The plot exists. Book I is the march on Malakor. Battle 26 states the turn: the Obsidian Seal was a lock, and breaking it woke the empire under the Shattered Sea. After that line, the game goes back to “clear this dock.”

What a player actually receives between fights:

| Source | What it does today |
| :--- | :--- |
| Battle intro | About two lines, mostly tactics (“hold the harbor,” “charge the gangplank”). Book I averages 2.7 lines; Books II and III average about 2.1. |
| Victory | Usually one line that names the next location. |
| Act openers | Two lines each, and only for Acts II–V. `getActInterludeLines` in `src/engine/chronicles/prologue.ts` has no scenes for Acts VI–XV. The camp screen asks for them and gets nothing back. |
| Campfire | Optional character banter in `src/engine/chronicles/campfire.ts`. Marching from the war tent skips it. |

The goal lives in act subtitles, then leaves the screen. The beat-by-beat plan for putting it back is in `DAWNBLADE_STORY_OVERHAUL.md`.

### Do this

- [ ] **A standing goal on the camp screen and the pre-battle card.** One sentence, updated every act, always visible. For the Book II stretch: “The Seal was a lock. Cross the Emerald Canopy and reach the Coral Citadel before the tideborn raise Thalassor.” Shining Force keeps the next destination alive because every town repeats it.
- [ ] **Act openers for Acts VI–XV.** The interlude player already runs for Book I. Ten scenes, four to six lines each: what just changed, who this act’s villain is, and what winning the act accomplishes. Write these before rewriting individual battle dialogue.
- [ ] **A consequence scene after each act boss.** Victory currently points at the next map. After Vespera, Corvus, Naya, and the other act bosses, the scene should change the situation: an ally explains the next threat, a seal fails, a fleet is gone. Recruits are already the best plot beats. The battles around them still read as another rout.
- [ ] **One stakes line in each battle intro.** Keep the tactical line. Add one line that says who gets hurt if this fight is lost.

Do not write a new story. The spine is already in `CHRONICLES_ACTS` and the Battle 26 intro. Put it back on screen, and stage the chapter’s landmark fights on the map itself. That pass is in the section on the field after the battle.

---

## 2. Battle identity

Book I places every enemy by hand in `src/engine/chronicles/battles.ts`. From Book II on, `buildBook2Battle` (and the Book III equivalent) builds a fight from three pieces: a map silhouette, a fixed list of coordinates, and a `rosterMix` of four archetypes cycled through those coordinates. Reuse `cruciformTemple` and the squares, the fourteen bodies, and the formation come back with a new boss name.

Nothing arrives late. Nothing on the map opens or closes. The win condition is “defeat everyone.” `seize` is a real objective in `ChroniclesObjective` and no battle uses it. `boss` (killing the commander ends the fight while other enemies remain) is reserved for finales. From Battle 26 on, `maxPartySize` is 11 every time, so the bench stops being a decision. By Book III the company is seventeen heroes and the same eleven take the field.

Full heals and no inventory are the right call. They also mean a fight has nothing to remember it by unless the map asks a different question.

### Three or four landmarks in a chapter

A chapter is one book: twenty-five battles across five acts. Three or four of those battles carry a landmark rule from the set-piece list. That is about one memorable fight every six to eight battles. The rest stay straight fights. An act can hold one of them. Some acts hold none. Author the landmarks the way Book I places its enemies, by hand.

### Make the roster a choice

- [ ] Cap a few battles at six or eight deployed.
- [ ] Say why on the pre-battle card. Example: “Three bridges. Bring the fliers and the archer.”
- [ ] Keep the full company for act finales, where the crowd is the point.

Leave items, permadeath, and the combat formula alone.

---

## 3. Map identity

Two different problems.

### Book I is small

Twelve of the twenty-five Book I battles are 12×7 or 14×8. Battles 1–10 are almost all that size: a road, a strip of water, a shrine, and both sides already in contact. With five to eleven heroes on a map that small there is no approach and no flank. Later Book I maps do open up (Ashfall Wastes is 22×14, the throne approach is 18×20).

- [ ] Rebuild those twelve maps to about 18×12.
- [ ] Give each one a second route, a shrine off the road, and a pocket of cover. Dawnbridge, Timbermill, and the coast fights are the ones a player feels first.
- [ ] Spend the new space on a job. About 64% of Book I tiles are plains or road. Woods are about 2%. A larger meadow still feels like the last meadow. A ford, a boarded ship, a terraced climb, or a shrine you have to reach plays differently at the same tile count.

### Books II and III repeat shapes

The maps are big enough. The same silhouettes come back inside the campaign:

- Book II: `cruciformTemple` four times, `twinGateCoral` three times, and the aqueduct, whirlpool, and abyssal ascent twice each. Sixteen shapes cover twenty-five battles.
- Book III: about nine shapes for twenty-five battles. Sky islands, cloud bridge, astral ring, eclipse fort, and eclipse cathedral are each used three or four times.

A new biome tint on the same cross-shaped hall still reads as the last cross-shaped hall. `ROADMAP_13_0.md` item 1.7 already flags this and left it open.

- [ ] Replace a repeated layout when it occurs again inside the same book.
- [ ] Keep one cruciform temple, one gate breach, and one vertical ascent as the act finale. The second copy is a rerun.
- [ ] Skip a redraw of all seventy-five maps.

---

## 4. Tiles and props

v13 already wired the art that was missing:

- Coastal sand, palms, sea-rock, and boardwalk under `public/chronicles/tiles/coast/`.
- Jungle and canyon cover, marble and obsidian bridges, biome hills.
- Shoreline foam, wall and hill shadows, and biome-matched bridges in `src/ui/chronicles/ChroniclesMapCanvas.tsx`.

More ground tiles pay off only where a map actually places that terrain. Another plains variant will not change a grid that is half open floor.

- [ ] After the layout pass, add props on tiles that already exist: pier masts on the harbor maps, cottages in Timbermill, a statue in the cruciform halls, lava glow on the obsidian spans.
- [ ] Place woods, ruins, and hills on the rebuilt Book I maps so the tiles from v13 have somewhere to show up.

---

## 5. Set pieces — the Pao Bridge standard

The target is Shining Force 1, Battle 11, Pao Bridge. Zylo’s chapter sends the Force across one long bridge while the Laser Eye, an immobile ancient weapon, charges at the far end. After a visible countdown it fires a beam the length of the bridge and hurts every unit in that lane, friend or foe. Alcoves off the lane are safe. Waiting is a legal plan, because the beam will wound the enemy’s own line. Pushing is also legal, if someone sturdy enough to eat the shot (Zylo) can reach the weapon before it fires again. Fliers come in from off the bridge, where the beam never looks.

What makes it stick:

- The rule fits in one sentence, and the pre-battle card says it.
- The player sees the shot coming. Mark the lane. Count the rounds down on the weapon.
- There is a safe pocket, a side path, or a way to aim the weapon at the enemy.
- The geography is the puzzle. The soldiers on the bridge are the cost of ignoring it.

Each chapter below has a slate of four. The bench under it is the rest of the brainstorm, there to swap in if a slate fight is the wrong one for that stretch of the war. Building the bench as well would put a trick in every act, and the trick would stop being the thing a player remembers.

Four rules cover the whole list. Build the rule once, then change the place:

| Rule | What it does | First costume |
| :--- | :--- | :--- |
| **Hazard lane** | An immobile weapon charges, then damages every unit in a marked line, both sides. | Dawnbridge ballista |
| **Timed ground** | Tiles warn, then flood, fall, freeze, or collapse. Fliers and amphibious units ignore the kinds of ground they already ignore. | Canyon rockfall |
| **Allied unit** | Someone is already fighting on the map. They join if they are still standing when you reach them. | Bram on the Pier of Iron |
| **Shutoff** | Seize a tile, or kill one operator, and the trick stops. Killing everyone is the slow answer. | Leviathan pen winch |

### Book I — The Dawnblade Company

Four fights. Act III’s canyons stay a straight march, so the landmarks have room between them.

**Dawnbridge Barricade** (Act I). The road across the bridge is a firing lane. A ballista on the far bank shoots it every three rounds and hits both sides. The fords beside the bridge are slow water. This is the teaching version of Pao Bridge, with five heroes and a short countdown.

**Bram Holds the Pier** (Act II). Play the intro as the map. Bram is an allied unit already on the pier, losing ground. He joins the company if he is alive when Kaelen reaches him. The current Battle 7 tells this story and then fights an ordinary rout.

**The Foundry Span** (Act IV). A crane bridge is down on even rounds and up on odd rounds. The schedule is on the card. Fliers ignore it. Everyone else times the crossing. Book I’s second landmark bridge has no beam, so Dawnbridge does not fire twice in the same chapter.

**Ashfall Causeway** (Act V). A lava vent fires the length of the volcanic bridge on a long charge. The dreadguard are ordered to hold the span, which puts them in the fire. Alcoves on the basalt are safe. This is the chapter paying off the lesson from Dawnbridge.

Bench, if one of those four is wrong: Timbermill Bell (villagers running a street the crossbows own), Stormport Chain (the harbor gun, sailors standing in their own shot), Sunscorched Rockfall (a warned column of the canyon comes down), Dustwater Well (seize the shrine before mages foul it), the Pass Gun (Kael’s frost lens down the white lane), the Gate Winches (two switches, and the portcullis opens toward whoever you choose).

### Book II — The Sunken Crown

**Ironwake Broadside** (Act VI). The moored warship fires a rank down the dock on a countdown. The crooked gangplanks are the safe path. Crew still on the dock eat the broadside. `dockAndShip` is already this picture. The broadside is the missing rule.

**The Third Step** (Act VII). One canopy bridge collapses the round after the third hero crosses it. Whoever is on the far side is the squad you chose to send. Corvus’s pirates know the bridge and cross before you do. The other two spans stay up.

**Defend the Lens** (Act VIII). The monastery nave has the beam, and this time it is yours. Naya is in the safe transept, shielded by the lens, and she joins if it is still standing when you reach her. The enemy’s job is to break the weapon. One inversion of Pao Bridge before the finale.

**The Four Nodes** (Act X). Priests channel on four basins. Any node still lit at the end of round 6 adds a guard to Thalassor’s side. The party has to split. The chapter’s last landmark is a race across the room, not another lane.

Bench: the Maelstrom Step (units slide toward the eye each round), the Ziggurat Drum (the stairs shove everyone down a tier), the Tide Clock (the citadel floor becomes water on a telegraph), Avenue of the Kings (statues wake as you pass, and they stand in the ballista’s lane), the Leviathan Pens (seize the winch or another pen opens every round), the Trench Mouth (the causeway falls behind you, and the vent fires forward only).

### Book III — The Eclipse of Solaria

**Cloudstep Lens** (Act XI). An astral lens on the far island charges and fires down the marble span. Eclipse wyverns circle off the lane, where the beam cannot see them. Drakon is caged on a side island and joins if you reach him before the third shot. The beam is the clock on the recruit.

**Aurelia on the Dais** (Act XII). She is already an allied caster, firing out from a shield. Break the siege before the shield generator falls and she joins with her MP intact. Lose the generator and she is a wounded ally in the middle of the nave. The player is guarding a person, not crossing a weapon.

**The Repair Span** (Act XIII). The forge lens fires down the center bridge only. Heroes in the beam take the hit. Constructs standing in it are repaired. The side spans are the crossing. The middle span is the enemy’s hospital. This is the ancient weapon of the last chapter, and it should help the enemy on purpose.

**The Shrine Reflects** (Act XV). The throne’s last charge is the same family of weapon. The safe pockets are the shrines. A hero standing on a shrine when it fires turns that shot back down the lane into Thalassor’s guard. The player who learned to wait on Dawnbridge gets paid here. Act XIV stays a straight breach so this one has a quiet act in front of it.

Bench: the Turning Ring (cover rotates one step a round), the Hymn (the choir pushes everyone down the stairs), Wake Valen (seize the forge heart before the artificers finish carving him), the Blinking Causeway (marked tiles vanish on a published round), the Rotating Choir (the beam walks the cruciform until only one singer is left), Don’t Stack (the eclipse fires on whichever island holds the most heroes).

### How to choose

- The slate uses each of the four rules inside a chapter, and it uses the hazard lane twice at most: once to teach, once to pay off.
- Bram, Naya, Drakon, and Aurelia are the allied-unit battles on the slate. Valen is on the bench so Book III does not race to save two people in a row. They already join on a victory screen. Putting them on the map is the whole change.
- Say the rule on the pre-battle card in one line. “The ballista fires down the bridge every three rounds, and it hits everyone in the road.”
- When the landmark fight ends, stay on that map for the scene in the next section. The weapon, the ally, or the winch is still standing there.

---

## 6. After the fight, and the towns

Shining Force keeps you on the map. The boss falls, someone walks in, a chest was hiding behind the weapon, and you are allowed to wander the cleared field before the chapter moves on. Towns are the other half: rooms you can enter, people whose lines change because of the battle you just fought.

### What is already built

The towns are a real system, shipped for all three books.

- `ChroniclesTownCanvas` lets Kaelen walk a town, path to a tile, and talk to whoever is standing there. Sanctuary, the war tent, the campfire, and the gate back to the overworld are tiles on that grid.
- `worldData.ts` and `worldDataTrilogy.ts` define a hub town for every act, with NPCs, inspectable landmarks, one-time blessings, and recruit quests that can block the next battle until you go find the person.
- An NPC can already swap to a second line after a battle number. Six Book I villagers use it, one per town, at that act’s finale.
- Eight villager sprites already exist: elder, guard, merchant, sailor, priestess, blacksmith, villager, scholar.

The battle map does not have this. Winning sets the battle to victory, plays the portrait lines over the field, then opens the experience tally. The only way forward is back to camp. Nothing walks. Nothing can be spoken to. The field is a picture behind the box.

The town walker is the piece to copy. The battle grid already knows which tiles can be crossed, where the chests are, and how to draw a sprite. What it lacks is a quiet phase between the last blow and the tally.

### The field phase

Add one status, `search`, used on the three or four landmark fights in a chapter. The other battles keep the tally they have now.

When the landmark objective is met:

1. Combat stops. Enemies who should flee are gone. The ally, the weapon, or a villager stays.
2. A short scene plays on the field. Portrait lines, with the map still up, which the victory dialogue already does. The new part is a sprite who walks to a tile before the line, or a gate tile that opens.
3. Control comes back as Kaelen alone, the way he walks in town. He can talk to whoever remains, inspect the weapon, and open a chest the fight was guarding.
4. An exit tile, or a Leave command, opens the experience tally and returns to the overworld.

That is the whole feature. It does not need a new map renderer. The first three to script, because the prop is already the point of the fight:

- **Dawnbridge Barricade.** The ballista is wreckage you can walk up to. A villager comes onto the bridge and tells you Timbermill is next. The chest behind the barricade opens only now.
- **Bram Holds the Pier.** He is still standing where he fought. Walking up to him is the recruit scene. The victory screen stops being the thing that introduces him.
- **Defend the Lens.** Naya is in the transept. If the lens survived, she is there to talk to. If it fell, she is there and hurt, and the line is different.

Do this for the slate, and leave the ordinary routs alone. A search phase on all seventy-five battles would turn the quiet ending into a chore.

### Towns, made denser on the walker that exists

The hubs are one painted screen and about two people. Shining Force towns feel larger because a door leads to a second room, and the people know what happened this morning.

- [ ] **One interior per hub**, built as another grid on the same town canvas. Timbermill’s chapel, Stormport’s cabin, the Dustwater obelisk room, Snowdrift’s forge, the obsidian war tent. Step on a door, swap grids, step back out. Books II and III get the same treatment on the room that matters: the pearl monastery cell, the aerie perch, the oracle’s antechamber.
- [ ] **Give the people a line about the battle you just won.** The `afterBattle` hook is already on the NPC. Use it after each landmark, not only at the act finale. The elder in Timbermill should mention the ballista. The harbormaster should mention Bram.
- [ ] **Two or three more speakers in each hub**, reusing the eight sprites. A guard at the gate, someone by the shrine, someone who was on the battlefield and walked home. New portraits can wait. New sprites can wait until a town has a person the current eight cannot be.
- [ ] **Point the player back through town on purpose.** After a landmark, the overworld exit from the field leads to the town, and the next battle stays locked until the recruit or the one important conversation has happened. The quest blocker for Sera and Rowan already works this way. The landmark scenes should use it.

Shops, item chests, and a new town engine stay out. Blessings on an inspectable tile are the reward the game already knows how to give.

---

## First slice, if only one pass gets made

1. The standing act goal, and the ten missing Act VI–XV scenes.
2. The `search` phase on one fight: Dawnbridge. Win, stay on the bridge, walk to the ballista, hear the villager, then the tally. If that feels like Shining Force, repeat it for Bram’s pier and Naya’s lens.
3. The hazard-lane rule on that same Dawnbridge fight, then Ironwake and Cloudstep once the field phase is worth standing inside. Each one gets the countdown, the marked lane, the safe pocket, and the one-line warning on the card.
4. One interior in Timbermill, and an `afterBattle` line on its elder. The other towns follow that room.
5. The twelve small Book I maps, then the repeated Book II / III silhouettes. Build the landmark maps first, since they are the ones that need the space.
6. Props, after those maps exist. The ballista, the lens, and the winch should be readable from across the grid, because the player will walk up to them.
