# Dawnblade Saga — Story Overhaul

The plot is already written. Book I is a march on three Seals and High Regent Malakor. Book II opens when the Obsidian Seal turns out to have been a lock. This document says where that plot fails to stay in front of the player, and the exact beats to add. It does not replace the story.

Companion notes live in `DAWNBLADE_SUGGESTIONS.md`. This file is the one to build from.

Copy is specified in English. When a line is implemented it also needs Spanish and Portuguese. Battle lines are localized in `src/i18n/chroniclesLocale.ts`. Town lines and act scenes are localized beside the English in `prologue.ts`, `worldData.ts`, and the living-town files.

---

## How a beat gets on screen

Five places, in the order a player meets them. Build the first two before any battlefield scripting. They cover every fight. The field phase covers four fights in Book I.

| Place | What the player sees | Where it lives today | What to change |
| :--- | :--- | :--- | :--- |
| **Standing goal** | One sentence, always, on the town header and the war-tent battle card | `getTrilogyObjective` in `worldDataTrilogy.ts` says “March on Solaria to B4: Suncrest Ford!” unless a recruit quest is blocking | Add an `ACT_GOALS` table. When no quest is blocking, show that act’s sentence instead of the battle name. Quest hints stay in front of it. |
| **Act opener** | Four to six lines the first time the player enters an act | `ACT_INTERLUDES` in `prologue.ts` covers Acts II–V only, two lines each. `ChroniclesApp.tsx` asks for the current act and drops anything past Act V | Extend the table through Act XV. Widen the type so Acts 6–15 are legal. Add one sentence of stakes to the four Book I openers that already exist. |
| **Battle card** | The tactical line that is already there, plus one stakes line | `introLines` on each battle in `battles.ts`, `battlesBook2.ts`, `battlesBook3.ts` | Keep the tactical line. Insert the stakes line from the tables below. Do this for Book I first. |
| **Boss consequence** | The scene after an act boss, which must change the situation | `victoryLines` on battles 5, 10, 15, 20, and 25 | Leave 5, 10, 15, and 20. They already do this. Replace the closer of Battle 25. |
| **Field scene** | After a landmark fight, the map stays up and someone is still standing there | Not built. Victory goes straight to the tally | Do not wait on it. The sentences below ship as `victoryLines` now. When the `search` phase from the suggestions notes exists, those same lines play on the map instead of in the tally queue. |

Campfire banter stays optional and does not carry plot.

---

## The spine, so the new lines do not contradict it

**Book I.** Ironhold raids the heartland. The company takes Border Keep, then races Admiral Vespera to the Sunken Seal. She breaks the outer ward and flees. Two Seals remain: one past the Redrock supply road, one in Frostpeak. Warden Garrick loses the canyon gate and is left alive. In the snow he refuses Malakor’s order to burn Snowdrift and joins. High Artificer Kael’s foundry falls. The company breaks Malakor on the Obsidian Throne, and the Obsidian Seal shatters.

**The handoff.** Battle 25 currently ends with “peace returns.” Battle 26 already says the Seal was a lock and an empire woke under the sea. The overhaul changes only the last lines of 25, so the player hears the unease before the title card of Book II explains it.

**Book II.** Hold Stormport against the tideborn. Cross the Emerald Canopy. Take the Coral Citadel. Storm the drowned capital. Face Tide-Sovereign Thalassor.

**Book III.** Wake Sir Drakon, Oracle Aurelia, and Bastion Valen. Breach the Eclipse Citadel. The shrine at the throne turns the last shot back on Ascended Thalassor.

Recruits stay where they are. Sera is in the Sun Chapel after Battle 2. Rowan is at the eastern watchtower after Battle 4. Bram, Aldric, Lyra, and Garrick join on the battles that already name them.

---

## Book I — standing goals

Shown whenever that act is the current one and no recruit quest is blocking.

| Act | Sentence |
| :--- | :--- |
| I · Heartland | Ironhold holds Dawnbridge. Clear the heartland and take Border Keep before Captain Varek cuts Timbermill off. |
| II · Coast | Admiral Vespera is racing the company to the Sunken Seal. Reach the temple before her fleet claims it. |
| III · Canyons | The second Seal lies past the Redrock supply road. Break Warden Garrick’s gate before that army reaches Malakor. |
| IV · Alps | The last Seal is in Frostpeak, and High Artificer Kael is building the weapons to hold it. Climb to the Ice Spire. |
| V · Citadel | Malakor is on the Obsidian Throne. Cross the Ashfall Wastes and end his reign before the last Seal is turned on Solaria. |

Act openers that already play, with one line added to each:

- **Act II.** Keep Rowan and Kaelen. Add Wren: the Sunken Seal is the first of three, and losing the harbor means losing it.
- **Act III.** Keep Aldric. Replace Wren’s promotion reminder with the second Seal. Promotion is already Kaelen’s line at the end of Battle 10, and the Sanctuary is in town.
- **Act IV.** Keep Kaelen’s line about Kael’s foundry. Add Garrick: Malakor’s orders in the snow are no longer orders he will follow. This plants Battle 18.
- **Act V.** Keep Garrick and Kaelen. Add Aldric: the Obsidian Seal is the last one, and Malakor has had it since the company was formed.

---

## Book I — battle by battle

The tactical intros stay. Each row is the line to add, and who says it.

### Act I — The Solarian Heartland

Town: Timbermill, already the living village. The elder and the south-gate captain already change lines after Battles 1, 2, 4, and 5. Do not rewrite them.

| Battle | Add this stakes line | After the fight |
| :--- | :--- | :--- |
| **1 Dawnbridge** `chronicles_b1_dawnbridge` | Wren: if the bridge stays in Ironhold hands, the raid reaches the mill by nightfall. | **Landmark.** Victory lines become the field scene: the ballista is wreckage, a villager comes onto the bridge, Timbermill is next. The elder’s existing “Dawnbridge is ours” line is the town echo. Play the lines in `victoryLines` until the field phase can stage them. |
| **2 Timbermill** | Kaelen: these streets are the company’s home. A raider in the square means the families behind the chapel. | Keep the current victory. It already points at Sera in the woods. The elder already tells the player to find her in the Sun Chapel. |
| **3 Whispering Woods** | Sera, in the intro she already has: the wounded in the trees will not last until Border Keep without a healer on the road. | She joins. No extra scene. |
| **4 Suncrest Ford** | Rowan, if he is not yet in the party, or Tilly: Varek’s scouts are holding this ford to buy the keep another day. | Keep the current victory. The elder already sends the player to Rowan at the watchtower. |
| **5 Border Keep** | Leave the intro. The boss fight is the point. | **Keep the victory.** It must still say Varek is beaten, Rowan stands with the company, and the road to the coast is open. That is the Act I consequence. The captain’s existing “road to Stormport” line is the town echo. |

### Act II — The Sunken Coast

Town: Stormport, already the living harbor. The harbormaster needs two new `dialogueStages`: after Battle 6 the docks are held and Bram is on the southern pier; after Battle 10 Vespera has fled and the elder’s seal line is repeated from the harbor.

| Battle | Add this stakes line | After the fight |
| :--- | :--- | :--- |
| **6 Stormport Harbor** | Kaelen: if the fleet digs into these docks, the road to the temple is gone. | Keep the current victory. It should still point at the pier. |
| **7 Pier of Iron** | Bram, already on the field in the fiction: he cannot hold the pier through another tide. | **Landmark.** His join is the scene. Victory lines are him, still on the pier, taking the company’s banner. When the field phase exists, the player walks up to him to hear it. Until then the lines play after the tally the way they do now. |
| **8 Saltmarsh** | Sera: the causeway is the last dry path. Past it, Vespera is already in the hall. | Keep the current victory. |
| **9 Sunken Courtyard** | Aldric, or Mona if he has not spoken yet: the courtyard is the lock on the Seal hall. She is on the other side of it. | Keep the current victory. |
| **10 Hall of the Sunken Seal** | Leave both intros. Vespera and Aldric already state the stake. | **Keep both victory lines.** Aldric must still say she fled, the outer ward is shattered, and two Seals remain, one in the canyons and one in Frostpeak. That sentence is the plot of the next two acts. Do not add the Book II reveal here. |

### Act III — The Redrock Canyons

Town: Dustwater is still the painted hub. Until it is a living town, the standing goal and the Battle 15 victory carry the act. When Dustwater is converted, the caravan guide gets two stages: after Battle 11 the supply road is the way to Garrick, and after Battle 15 Garrick let the company pass and Frostpeak is next.

| Battle | Add this stakes line | After the fight |
| :--- | :--- | :--- |
| **11 Sunscorched Mesa** | Aldric: this road feeds Malakor’s army. Every wagon that gets past us reaches the second Seal. | Keep the current victory. |
| **12 Redrock Ambush** | Wren: the gorge is the ambush they planned. Breaking through is the only way the Seal does not get another week. | Keep the current victory. |
| **13 Dustwater Town** | Tilly: the oasis is the last water before the fortress. Lose the square and the march stops. | Keep the current victory. |
| **14 Ironvein Mine** | Bram: the ore in this mine is the armor on Garrick’s gate. | Keep the current victory. |
| **15 Canyon Gate** | Leave the intro. Garrick already offers an honorable duel, and Wren already says he is not Malakor. | **Keep both victory lines.** He must survive, tell them to climb Frostpeak, and promise to speak again if Malakor is burning innocents. Battle 18 depends on it. |

### Act IV — The Frostpeak Alps

Town: Snowdrift, still painted. The Battle 18 intro already is the consequence of Battle 15. When Snowdrift is a living town, the elder’s line after Battle 18 thanks Garrick by name, and the line after Battle 20 points at the Ashfall Wastes.

The foundry is the chapter’s landmark. It is a bridge puzzle in the suggestions notes. The story job is smaller than a new scene: the player must hear that Kael’s engines are fed from this floor, and that the Ice Spire goes cold if the floor is taken.

| Battle | Add this stakes line | After the fight |
| :--- | :--- | :--- |
| **16 Frostpeak Pass** | Lyra: the pass is Kael’s door. If his sentries hold it, Snowdrift burns before the company arrives. | She joins. Garrick’s promise is the reason the next village matters. |
| **17 Mirror Lake** | Percy: the lake road splits. The long way reaches Snowdrift too late. | Keep the current victory. |
| **18 Warden’s Redemption** | Leave Garrick’s intro. He already says Malakor ordered the village burned, and that he will not do it. | Keep the victory. It must still be Garrick standing with the company, not a eulogy. |
| **19 Artificer’s Foundry** | Mona already has the tactical line about the golems. Add Garrick: this floor feeds the spire. Take it and Kael’s cannons go hungry. | **Landmark.** One victory line from Garrick, on the foundry floor: the furnaces are cold, and the crane span is the company’s now. The current line that sends them to the Ice Spire stays. |
| **20 Ice Spire** | Leave both intros. Kael names Garrick a traitor, and Kaelen names the road to the citadel. | **Keep Aldric’s victory.** The war-engine is broken and the Ashfall Wastes are next. That is the Act IV consequence. |

### Act V — The Obsidian Citadel

Town: the obsidian camp, still painted. The standing goal is the act. When the camp is a living town, one siege captain after Battle 21 says the causeway is the only road, and after Battle 25 the camp is where Aldric’s unease is repeated so a player who skipped the victory box still hears it.

| Battle | Add this stakes line | After the fight |
| :--- | :--- | :--- |
| **21 Ashfall Wastes** | Wren already names the dreadguard. Add Kaelen: this waste is the last open ground. Past it, Malakor chooses the roads. | **Landmark.** The lava vent is the ancient weapon of the act. One victory line, Wren, standing on the cooled span: the vent is dead and the citadel gate is in sight. The current line that names the Shattered Causeway stays. |
| **22 Shattered Causeway** | Aldric: the causeway is the throat of the citadel. Hold it and the throne is a siege, not a march. | Keep the current victory. |
| **23 Outer Bastion** | Bram: the bastion is the shield wall in front of the cathedral. | Keep the current victory. |
| **24 Grand Cathedral** | Sera: the vicars are keeping the last Seal lit. Break the nave and it starts to flicker. | Keep the current victory. |
| **25 Obsidian Throne** | Leave both intros. Malakor and Kaelen already know this is the end of the reign. | **Replace Kaelen’s closer.** Wren still says he has fallen and the Seal is shattered. Kaelen no longer says peace has returned. Aldric says the shattering felt like a door opening, not a lock closing, and that the sea went quiet in a way he does not trust. He does not name Thalassor. Battle 26 does that. |

---

## Books II and III — the acts, not every fight

Same delivery. One standing sentence per act. One opener of four to six lines, which Acts VI–XV do not have yet. One consequence on the act boss. Stakes lines inside ordinary battles wait until Book I has been played and the sentence pattern feels right. The four landmarks in each book get a story job now, so the set-piece pass does not have to invent a reason later.

### Book II — The Sunken Crown

The opener for Act VI is the explanation Battle 26 already starts. Move that fact into the act scene, and let the battle assume the player heard it.

| Act | Standing goal | Opener must land | Boss consequence, kept or added |
| :--- | :--- | :--- | :--- |
| VI · Shattered Sea | The Obsidian Seal was a lock. Tideborn are in Stormport. Hold the harbor and learn what woke. | Aldric: the Seal was a lock. Kaelen: the harbor is already overrun. Wren: Vespera’s ship is in the roads, and she may know what they released. | **Battle 30.** She joins. The scene must say the tide has a sovereign, and the jungle coast is the road to him. |
| VII · Emerald Canopy | The beacon in the ziggurat is calling the tide inland. Cross the canopy and put it out. | Corvus is not yet a friend. A pirate line, then Kaelen: the beacon is the reason the harbors will not stay clear. | **Battle 35.** The Vine Matriarch falls and the beacon is dark. Corvus stays. The coral citadel is next. |
| VIII · Coral Citadel | Sister Naya holds the Pearl Monastery. Reach her before the citadel flood takes the reef. | Naya is named. The tide clock of the landmark is mentioned as the citadel’s weapon, not explained as a puzzle. | **Battle 40.** The Coral Warlord falls. Naya is with the company. The drowned capital is open. |
| IX · Drowned Empire | The sunken capital is Thalassor’s gatehouse. Break it before the pens empty. | Aldric: the city was drowned on purpose, to hide the crown. | **Battle 45.** The Abyssal Warden falls. The inner sanctum is open. |
| X · Abyssal Crown | Four priests are waking Thalassor. Break the nodes before the crown sits on him. | Kaelen: this is the sovereign the broken Seal released. | **Battle 50.** Thalassor is driven back, not destroyed. The sky answers. That is the door to Book III. |

Landmark story jobs, matching the slate in the suggestions notes:

- **Ironwake Broadside.** The ship fires on its own dock. The victory line is a sailor who survived the broadside and says the captain was taking orders from below the sea, not from Vespera.
- **The Third Step.** The bridge falls. Corvus, on the far side, says he crossed before the company because he knew which plank was the trap. That is his introduction if he has not joined yet.
- **Defend the Lens.** Naya’s scene has two endings. The lens stands and she joins unhurt. The lens fell and she joins wounded, and she says the citadel will flood behind them.
- **The Four Nodes.** Any node still lit at the end is named in the victory: Thalassor stood up faster because of the ones the company left. The player should hear the count.

### Book III — The Eclipse of Solaria

| Act | Standing goal | Opener must land | Boss consequence |
| :--- | :--- | :--- | :--- |
| XI · Dragon Sanctuary | Sir Drakon sleeps on a side island while an astral lens holds the span. Reach him before the third shot. | The lens is the clock. Drakon is the reason to cross. | **Battle 55.** The sky blockade breaks. Drakon is awake and flying with the company. |
| XII · Oracle | Aurelia is on the dais under a shield the eclipse is cutting through. Reach her before it fails. | She is already fighting. The company is the relief, not the rescue of a stranger. | **Battle 60.** The eclipse seal on the sanctuary breaks. The forge-bastion is the road. |
| XIII · Sun-Forge | The forge lens repairs the enemy who stand in it. Cross by the side spans and wake Valen. | Valen is the statue the enemy is carving down. The middle bridge is named as their hospital. | **Battle 65.** The outer void keep falls. All seventeen are together. The wastes are next. |
| XIV · Astral Wastes | The eclipse citadel is one causeway away. Cross it before the spans blink out. | No new ally. The opener is the quiet before the throne: Aldric names the pattern of the vanishing tiles, and Kaelen says the throne is on the far side. | **Battle 70.** The inner citadel opens. The seraph falls. |
| XV · Eclipse Sanctum | The last weapon fires the lane where the company bunches. The shrines can turn it. | Kaelen: this is the shot Dawnbridge taught them to wait for. | **Battle 75.** Ascended Thalassor falls. The reflected shot is the last image. Aldric’s line from Battle 25 pays off: the door is shut. |

Landmark story jobs:

- **Cloudstep Lens.** Drakon’s join is the field scene. The player reaches the side island before the third shot, or the victory says they cut him free after it and he is hurt.
- **Aurelia on the Dais.** Two endings, as with Naya. Shield up: she joins with her strength. Shield down: she joins, and the nave is no longer safe ground.
- **The Repair Span.** The victory names the side spans as the only road, and Valen’s carving as the countdown the next fight inherits.
- **The Shrine Reflects.** The last line of the saga is the beam turning. Do not follow it with a thank-you to the player. Wren or Kaelen says the dawn is back because the shot was given somewhere to go.

---

## What not to rewrite

- The recruit gates. Sera, Rowan, Bram, Aldric, Lyra, and Garrick already enter on a reason. The new lines point at those reasons. They do not move them.
- Boss victories at Battles 10, 15, and 20. They are the plot.
- Campfire scenes in `campfire.ts`. They stay character talk.
- Battle 26’s reveal. It stays. Battle 25 only stops promising that the war is over.
- A new villain, a new seal, or a narration scene between every fight.

---

## Build order

1. **`ACT_GOALS` and the Book I sentences above**, wired into `getTrilogyObjective` and the war-tent card. A player in the canyons should be able to say why they are marching without opening a battle.
2. **The Book I stakes lines** in `introLines`, plus the Battle 25 closer. Localize each line in `chroniclesLocale.ts`.
3. **The one added sentence on each existing Act II–V opener**, then the ten openers for Acts VI–XV. Fix the act type in `ChroniclesApp.tsx` in the same pass, or those ten scenes will be written and never play.
4. **Stormport’s two harbormaster stages.** Dustwater, Snowdrift, and the obsidian camp get their two lines when those towns become living towns. Do not block the battle text on that art.
5. **Field staging** for Dawnbridge, the Pier of Iron, the foundry, and the Ashfall vent, using the victory lines from this document as the script. That pass waits on the `search` phase. The lines do not.
