# Chronicles Play Tester

Run it from the project folder:

```
npm run chronicles:playtest
npm run chronicles:playtest -- --from 1 --to 25 --seeds 50
npm run chronicles:playtest -- --from 8 --to 10 --seeds 20 --policy ladder
npm run chronicles:calibrate
```

`--from` and `--to` are battle numbers (1–75). `--seeds` defaults to 20. `--setup` is `curve` (recommended level), `carried` (XP kept from battle 1), or `behind` (two levels under). `--policy` is `direct`, `company`, `both`, one skill name (`careless`, `shaky`, `steady`, `sharp`, `optimal`), or `ladder` for all five.

`npm run chronicles:calibrate` plays a wide field of styles that always take their best move, keeps the best weights, then plays small variations of that champion for a few generations. It prints a score distribution and writes `playtest-results/skillLadder.json`. The five rungs in that file are the champion five times, with a rising chance of playing a worse legal move. `--policy ladder` uses those rungs. Defaults are battles 1, 4, 7, and 9, 36 styles, 3 generations, 4 probes. Battle 10 stays out: a person can win it by waiting, and the bot still walks in. Pass `--battles 1,4,7,9,15 --population 100 --generations 4` for a wider search.

The default playtest command plays battles 1–5, on curve, 20 seeds, Direct and Company. A full Book I pass at 50 seeds takes about a minute. The ladder is five times that.

A headless company that plays the Dawnblade saga many times and writes down what a person would only notice after a full clear: a fight that is a wall, a fight that is a stroll, a hero who stops mattering, a spell nobody casts, a map where someone stands still until the round limit.

This is a measurement tool. It does not change stats, skills, or maps. It prints findings. A person decides what to retune.

The classic war-room mode already has a cousin of this in `tests/sageBench.test.ts`. That bench drives a different engine. This plan is only for Shining Chronicles (`src/engine/chronicles/`).

## Why this can exist

A battle does not need React or the canvas.

- `createChroniclesBattleState(def, progress, seed)` builds the map, deploys the lineup, and fills HP and MP.
- `executeChroniclesAction(state, progress, action)` resolves a move, an attack, or a skill, then advances the agility queue. Damage rolls come from `state.rngState`, so the same seed plays the same fight.
- `chooseChroniclesEnemyAction(state)` is already the enemy brain: zone aggro, bosses holding their dais, ranged kiting, flankers hunting the back line.

The party has no matching brain. The UI asks the player. The tester supplies one.

One trap to respect: `executeChroniclesAction` places the actor on `moveTo` without checking the path. A sloppy policy would teleport. Every action the tester emits must use a destination from `computeChroniclesReachable`, and a target inside that skill or attack range from there. The same check is a finding when the enemy brain itself offers a tile outside its reach.

## What one run is

One run is one policy, one roster, one battle, one seed.

1. Build progress (levels, promotions, who is unlocked, the active lineup).
2. Create the battle with the seed.
3. While the battle is `active` and the round is under the cap (40):
   - If the actor is an enemy, ask `chooseChroniclesEnemyAction`.
   - If the actor is a hero, ask the party policy.
   - Reject an illegal destination, count it, and wait in place instead of teleporting.
   - Execute the action.
4. Stop on `victory`, `retreat` (Kaelen fell, or Egress), or the round cap.

Fifty seeds is the default. Seeds are `1000 + n` so a weird fight can be replayed by number.

Three roster setups answer different questions:

| Setup | How the roster is built | What it answers |
| :--- | :--- | :--- |
| **On curve** | Every deployed hero is set to that battle’s `recommendedLevel`, and promoted when the level says so | Is this map fair for someone who has been keeping up? |
| **Carried** | Start at Battle 1 and keep the XP the company actually earned | Does the campaign’s own leveling make later fights collapse or spike? |
| **A step behind** | On curve, then two levels lower, never below 1 | Is there a floor, or does one bad stretch end the run? |

On-curve is the first setup. Carried is the one that replaces “play the whole game.” A step behind waits until the first two are trustworthy.

## The three questions

### Are the enemies too hard or too easy?

For each battle, across 50 seeds, record win rate, retreat rate, timeout rate, and rounds (median, low tenth, high tenth). Also record party HP left on a win, and enemy HP left when the company retreats.

Read them as a pair, not as a single win rate:

- Wins almost every seed, and the median fight is over in a handful of rounds, and the party is nearly full: the map is a stroll.
- Wins rarely at the recommended level: the map is a wall.
- Wins often, but the high tenth of rounds is much longer than the median, or a few seeds retreat: the fight is swingy. Crits, doubles, or who gets focused are deciding it.
- The round cap hits with both sides alive: someone is not closing. That is a pathing or aggro problem before it is a damage problem.

Boss fights (10, 15, 20, 25, and the later-book bosses) are allowed to be longer and less certain. A routine map in the middle of an act is not.

### Do the characters stay useful?

Each time a hero is deployed, add up damage dealt, healing done, and buffs landed. Divide by that hero’s turns. A hero who is on the field and contributes almost nothing across 50 seeds is fading, even if their win rate is fine because everyone else carried.

Also count:

- Turns spent waiting while an enemy was in range. A ranged hero who never shoots is a pathing or range bug. A tank who waits in a doorway may be correct.
- Turns the hero was benched because the lineup cap (11 from Battle 26) left them out.
- Damage taken. A hero who is useful only as a punching bag still shows up here, so “low damage” alone does not mean “cut them.”

Recruit-battle heroes are scored from the battle they join, not before.

### Is a good plan rewarded without becoming the only plan?

Two party policies play the same seeds.

**Direct.** Attack the best basic-attack target in reach. Use a damaging skill only when it hits harder than the basic attack. Do not heal, buff, or slow. This is a competent brawler, not a fool who walks away from the enemy.

**Company.** The same scoring idea as the enemy brain, turned around: prefer a kill, prefer catching several enemies in one spell, step wounded heroes onto a shrine, spend a heal when an ally would otherwise drop, cast a buff when the next hitter is about to swing. Still take the attack when nothing else is better.

Passing in place is one of the scored actions. When a fight is already coming and a boss is still holding the dais, a step that would wake that boss or the squad standing with them scores below waiting. Once that fight is over, the company walks up.

The same brain also runs as five skill rungs. They share one set of weights. `optimal` always plays the best scored action. `sharp`, `steady`, `shaky`, and `careless` draw from a longer and longer prefix of the ranked list, so careless can stand still on a turn it should have attacked. `npm run chronicles:calibrate` searches for those shared weights on fights a company can win, then `--policy ladder` replays the five accuracies.

Then, once the party is larger than the deploy cap, a **lineup sweep** on a sample of battles (one mid-act fight and the act boss per book): Kaelen stays, the hero debuting on that battle stays, and the remaining seats rotate through the bench. Same seeds, same Company policy.

How to read the gap:

- Direct and Company both win easily: the map does not ask for a plan. Fine for Battle 1. A bad sign on a boss.
- Company wins far more often than Direct: good play is doing real work. If the gap is enormous, check whether Company is using one spell that trivializes the map.
- Only one lineup wins, and the others retreat: the bench is not a choice. The cap is choosing for the player.
- Several lineups win, and their round counts are close: the roster has room. That is the target.

“Optimal” here means the Company policy, not a solved game tree. The tester cannot prove a human found the one best turn. It can prove that caring about heals, shrines, and who you brought changed the outcome.

## What gets written down per action

The report is useless if it only stores win or loss. Each resolved action appends a small record:

- battle id, seed, round, actor
- action type, skill id if any
- damage dealt, healing done, enemies hit, ally saved from a lethal
- whether the destination was inside the reachable set
- whether the actor waited with a legal attack available

Skills get a second ledger: times the skill was affordable, times it was cast, damage or healing it produced. A skill that is affordable across 50 fights and cast zero times is the “stops being relevant” finding. A skill that is cast often and changes almost no HP is the weak one. A skill that is cast rarely and wins the fight when it is cast is a finisher, and should not be flagged just for a low count.

## Findings, not patches

After a batch, print a short list. Suggested lines, all of them tunable once the first real report exists:

| Signal | Suggested reading |
| :--- | :--- |
| On-curve win rate under about 40% | Too hard for the recommended level |
| On-curve win rate over about 95%, median rounds very low, party nearly unhurt, and Direct agrees | Too easy |
| Round cap on more than a couple of seeds | Stuck pathing, aggro that never engages, or a survive/seize rule the policy does not understand |
| Enemy action outside its reachable set | AI bug, even if the fight still ended |
| Deployed hero under a few percent of the company’s damage, healing, and buffs for a whole act | Fading |
| Skill affordable and never cast for an act | Dead button |
| Company win rate more than about 40 points above Direct | Plan matters a lot; look for a single dominant spell |
| Company and Direct within about 5 points, both high, after Act I | Plan stopped mattering |
| Best legal lineup more than about 40 points above the worst | The bench is not really a choice |

Numbers move after the first report. The first job is to see the shape, then tighten the cutoffs so they match what a play-through feels like.

## What it will not catch

- Towns, the prologue, dialogue, and whether a story line makes sense.
- A single unlucky crit that felt bad once. Fifty seeds are about the pattern.
- Whether a winning line is fun. A fight can be fair and still dull. Round count and “party finished at full HP” are the dullness clues, not a fun score.
- UI bugs, a portrait that fails to load, a button that does not fire.
- The true best human turn. Company is a strong heuristic. If Company cannot win a fight a person wins easily, the finding is “the heuristic is blind,” and that fight needs a note before the map is condemned.

## How it should be built

Keep it off the store and off the canvas. New files:

- `src/engine/chronicles/playtest/policy.ts` — Direct and Company. Both return a legal `ChroniclesAction`.
- `src/engine/chronicles/playtest/roster.ts` — on-curve levels, carried progress, lineup variants.
- `src/engine/chronicles/playtest/simulate.ts` — the round loop, the legality check, the action log.
- `src/engine/chronicles/playtest/report.ts` — aggregate 50 seeds into the findings list.
- `tests/chroniclesPlaytest.test.ts` — a tiny smoke: Battle 1, a handful of seeds, finishes under the cap, every move was legal.
- `package.json` script `chronicles:playtest` — the long run. It should accept a battle range, a seed count, and a setup (`curve`, `carried`, `behind`).

The full march is 75 battles times 50 seeds times two policies. That is a manual command, not something every commit runs. The smoke test stays small: Battle 1, one mid-book fight, and one boss, a few seeds each, both policies finish, no illegal moves.

### Order of work

1. **One battle, Direct only, 20 seeds.** Print win rate, rounds, and any illegal move or round-cap. This proves the loop. Battle 1 and Battle 10 are the first pair: a small rout and a boss.
2. **Action ledger.** Damage, healing, skill casts, waits-with-an-attack-available. This is the usefulness report.
3. **Company policy.** Same seeds as Direct. Print the gap.
4. **On-curve sweep of Book I (25 battles, 50 seeds, both policies).** First real findings list. Fix only crashes and illegal moves before trusting the balance notes.
5. **Carried campaign.** One policy plays Battles 1–75 in order, XP kept, lineup filled up to the cap with whoever has been contributing. Ten runs before fifty. This is the “I do not want to clear the game to see a spike” button.
6. **Lineup sweep** on the sample fights where the bench is larger than the cap.
7. **A step behind,** only after curve and carried agree on which fights are actually hard.

Do not start by simulating all 75 battles. A bug in the party brain would print 75 confident, wrong tables.

## First report to expect

Book I, on curve, 50 seeds, Direct and Company. One row per battle:

`battle, win% direct, win% company, median rounds, heroes down, top contributor, quiet hero, unused skill, flags`

A carried run adds the level the company actually arrived with, so a wall that only exists on-curve (because the real campaign overlevels) reads differently from a wall that survives both setups.
