import { create } from 'zustand';
import { setBgmTrack, type BgmTrack } from '@/audio/bgm';
import {
  playAttackSfx,
  playCritSfx,
  playDefeatFanfare,
  playHealSfx,
  playHeroPowerSfx,
  playKoSfx,
  playMoveSfx,
  playSelectSfx,
  playVictoryFanfare,
} from '@/audio/sfx';
import { CHRONICLES_BATTLES, getChroniclesBattleById } from '@/engine/chronicles/battles';
import { ALL_TRILOGY_BATTLE_NODES } from '@/engine/chronicles/worldDataTrilogy';
import {
  chooseChroniclesEnemyAction,
  chroniclesManhattan,
  computeChroniclesReachable,
  createChroniclesBattleState,
  executeChroniclesAction,
  findChroniclesPath,
  getAreaCoords,
} from '@/engine/chronicles/engine';
import {
  canPromoteChroniclesHero,
  CHRONICLES_HERO_ORDER,
  CHRONICLES_SKILLS,
  createInitialChroniclesProgress,
  ensureChroniclesProgressRoster,
  promoteChroniclesHero,
} from '@/engine/chronicles/roster';
import type {
  ChroniclesAct,
  ChroniclesBattleDef,
  ChroniclesBattleState,
  ChroniclesCoord,
  ChroniclesCutawayEvent,
  ChroniclesHeroId,
  ChroniclesLevelUpEvent,
  ChroniclesProgress,
} from '@/engine/chronicles/types';

function storageKey(profileId: string): string {
  return `cc_chronicles_v1:${profileId}`;
}

function loadChroniclesProgress(profileId: string): ChroniclesProgress {
  if (typeof window === 'undefined') return createInitialChroniclesProgress();
  try {
    const raw = window.localStorage.getItem(storageKey(profileId));
    if (!raw) return createInitialChroniclesProgress();
    const parsed = JSON.parse(raw) as Partial<ChroniclesProgress>;
    const fallback = createInitialChroniclesProgress();
    const mergedRoster = { ...fallback.roster, ...(parsed.roster ?? {}) };
    // Ensure existing saves benefit from Rowan's v10.5 precision sniper stat floor
    if (mergedRoster.rowan) {
      mergedRoster.rowan = {
        ...mergedRoster.rowan,
        maxMp: Math.max(mergedRoster.rowan.maxMp, 10 + Math.max(0, mergedRoster.rowan.level - 1)),
        atk: Math.max(mergedRoster.rowan.atk, 14 + Math.round(Math.max(0, mergedRoster.rowan.level - 1) * 1.4)),
        agi: Math.max(mergedRoster.rowan.agi, 13 + Math.round(Math.max(0, mergedRoster.rowan.level - 1) * 1.2)),
      };
    }
    // Ensure existing saves benefit from Wren's v11.5 A-rank ATK growth floor
    if (mergedRoster.wren) {
      const wrenTier = mergedRoster.wren.promotionTier ?? (mergedRoster.wren.promoted ? 1 : 0);
      const tierBonus = (wrenTier >= 1 ? 3 : 0) + (wrenTier >= 2 ? 4 : 0) + (wrenTier >= 3 ? 5 : 0);
      mergedRoster.wren = {
        ...mergedRoster.wren,
        atk: Math.max(
          mergedRoster.wren.atk,
          12 + Math.round(Math.max(0, mergedRoster.wren.level - 1) * 1.65) + tierBonus
        ),
      };
    }
    const loaded: ChroniclesProgress = {
      roster: mergedRoster,
      clearedBattleIds: Array.isArray(parsed.clearedBattleIds) ? parsed.clearedBattleIds : [],
      battlesPlayed: typeof parsed.battlesPlayed === 'number' ? parsed.battlesPlayed : 0,
      prologueSeen: Boolean(parsed.prologueSeen),
      seenActInterludes: Array.isArray(parsed.seenActInterludes) ? parsed.seenActInterludes : [],
      activeLineup: Array.isArray(parsed.activeLineup) ? parsed.activeLineup : undefined,
      completedQuests: Array.isArray(parsed.completedQuests) ? parsed.completedQuests : [],
      claimedBlessings: Array.isArray(parsed.claimedBlessings) ? parsed.claimedBlessings : [],
      currentTownId: typeof parsed.currentTownId === 'string' ? parsed.currentTownId : undefined,
      overworldPos:
        parsed.overworldPos &&
        typeof parsed.overworldPos.x === 'number' &&
        typeof parsed.overworldPos.y === 'number'
          ? parsed.overworldPos
          : undefined,
    };
    const upgraded = ensureChroniclesProgressRoster(loaded);
    if (upgraded !== loaded) {
      saveChroniclesProgress(profileId, upgraded);
    }
    return upgraded;
  } catch {
    return createInitialChroniclesProgress();
  }
}

function saveChroniclesProgress(profileId: string, progress: ChroniclesProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey(profileId), JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export interface ChroniclesMoveAnim {
  unitId: string;
  path: ChroniclesCoord[];
  startedAt: number;
  msPerStep: number;
}

export interface ChroniclesEnemyTelegraph {
  actorId: string;
  actorName: string;
  origin: ChroniclesCoord;
  targetCoord: ChroniclesCoord;
  areaCoords: ChroniclesCoord[];
  label: string;
  element: 'physical' | 'fire' | 'ice' | 'lightning' | 'holy' | 'wind';
  isSkill: boolean;
  startedAt: number;
}

export interface ChroniclesStore {
  profileId: string;
  view: 'camp' | 'battle';
  campTab: 'town' | 'overworld' | 'war_tent' | 'sanctuary' | 'campfire';
  progress: ChroniclesProgress;
  battle: ChroniclesBattleState | null;
  activeBattleDef: ChroniclesBattleDef | null;
  dialogueQueue: Array<{ speaker: string; portraitUrl: string; text: string }>;
  stagedMove: ChroniclesCoord | null;
  moveAnim: ChroniclesMoveAnim | null;
  enemyTelegraph: ChroniclesEnemyTelegraph | null;
  actionMode: 'move' | 'menu' | 'attack' | 'skill';
  selectedSkillId: string | null;
  cutaway: ChroniclesCutawayEvent | null;
  levelUpQueue: ChroniclesLevelUpEvent[];
  victoryLevelUpQueue: ChroniclesLevelUpEvent[];
  pendingReturnToCamp: boolean;
  enemyBusy: boolean;

  loadForProfile: (profileId: string) => void;
  setCampTab: (tab: 'town' | 'overworld' | 'war_tent' | 'sanctuary' | 'campfire') => void;
  startBattle: (battleId: string) => void;
  dismissDialogue: () => void;
  clickTile: (coord: ChroniclesCoord) => void;
  chooseWait: () => void;
  chooseAttackMode: () => void;
  chooseSkillMode: (skillId: string) => void;
  cancelAction: () => void;
  dismissCutaway: () => void;
  dismissLevelUp: () => void;
  proceedFromVictoryModal: () => void;
  promoteHero: (heroId: ChroniclesHeroId) => void;
  toggleLineupHero: (heroId: ChroniclesHeroId) => void;
  devWinBattle: () => void;
  markPrologueSeen: () => void;
  markActInterludeSeen: (act: number) => void;
  completeRecruitQuest: (questId: string) => void;
  claimTownBlessing: (
    blessingId: string,
    stat: 'maxHp' | 'atk' | 'def' | 'agi' | 'maxMp',
    amount: number
  ) => boolean;
  setExplorationLocation: (townId: string | undefined, overworldPos?: ChroniclesCoord) => void;
  returnToCamp: () => void;
  resetChronicles: () => void;
}

function bgmForChroniclesAct(act: ChroniclesAct): BgmTrack {
  if (act === 2 || act === 6 || act === 8) return 'battle_archipelago';
  if (act === 3 || act === 7) return 'battle_cinder';
  if (act === 4 || act === 11 || act === 12) return 'battle_alpine';
  if (act === 5 || act === 9 || act === 10 || act >= 13) return 'battle_obsidian';
  return 'battle_solaria';
}

function playCutawayAudio(
  cutaway: ChroniclesCutawayEvent | null,
  nextStatus: ChroniclesBattleState['status']
): void {
  if (cutaway) {
    const isHealOrBuff =
      cutaway.element === 'holy' ||
      (cutaway.hits.length > 0 && cutaway.hits.every((h) => h.damage === 0));
    if (isHealOrBuff) {
      playHealSfx();
    } else if (
      cutaway.element === 'fire' ||
      cutaway.element === 'ice' ||
      cutaway.element === 'lightning'
    ) {
      playAttackSfx('battle_mage');
    } else if (cutaway.element === 'wind') {
      playAttackSfx('gryphon_riders');
    } else {
      playAttackSfx('swordsmen');
    }
    if (cutaway.hits.some((h) => h.isCrit)) {
      playCritSfx();
    }
    if (cutaway.hits.some((h) => h.ko) || cutaway.counterHit?.ko) {
      playKoSfx(0.16);
    }
    if (cutaway.levelUps.length > 0) {
      playHeroPowerSfx(true);
    }
  }
  if (nextStatus === 'victory') {
    playVictoryFanfare();
  } else if (nextStatus === 'retreat') {
    playDefeatFanfare();
  }
}

export const useChroniclesStore = create<ChroniclesStore>((set, get) => {
  function maybeScheduleEnemyTurn() {
    const st = get();
    if (
      !st.battle ||
      st.battle.status !== 'active' ||
      st.cutaway !== null ||
      st.levelUpQueue.length > 0 ||
      st.dialogueQueue.length > 0 ||
      st.enemyBusy
    ) {
      return;
    }
    const active = st.battle.units.find((u) => u.id === st.battle!.activeUnitId);
    if (!active || active.faction !== 'enemy') {
      if (st.enemyBusy) set({ enemyBusy: false });
      return;
    }

    set({ enemyBusy: true });
    window.setTimeout(() => {
      const cur = get();
      if (!cur.battle || cur.battle.status !== 'active' || cur.cutaway !== null) {
        set({ enemyBusy: false });
        return;
      }
      const actor = cur.battle.units.find((u) => u.id === cur.battle!.activeUnitId);
      if (!actor || actor.faction !== 'enemy') {
        set({ enemyBusy: false });
        return;
      }

      const enemyAction = chooseChroniclesEnemyAction(cur.battle);
      const path = findChroniclesPath(cur.battle, actor, enemyAction.moveTo);
      const msPerStep = 95;
      const moveMs = path.length > 1 ? (path.length - 1) * msPerStep + 140 : 120;

      if (path.length > 1) {
        playMoveSfx(actor.flying ? 'air' : actor.mov >= 6 ? 'horse' : 'foot', path.length - 1);
        set({
          moveAnim: {
            unitId: actor.id,
            path,
            startedAt: performance.now(),
            msPerStep,
          },
        });
      }

      const finalizeEnemyAction = () => {
        const latest = get();
        if (!latest.battle || latest.battle.status !== 'active') {
          set({ enemyBusy: false, moveAnim: null, enemyTelegraph: null });
          return;
        }
        const { state: nextBattle, progress: nextProgress } = executeChroniclesAction(
          latest.battle,
          latest.progress,
          enemyAction
        );
        saveChroniclesProgress(latest.profileId, nextProgress);
        playCutawayAudio(nextBattle.lastCutaway, nextBattle.status);

        const victoryLines =
          nextBattle.status === 'victory' && latest.activeBattleDef
            ? [...latest.activeBattleDef.victoryLines]
            : [];

        set({
          battle: nextBattle,
          progress: nextProgress,
          cutaway: nextBattle.lastCutaway,
          levelUpQueue: [...latest.levelUpQueue, ...(nextBattle.recentLevelUps ?? [])],
          victoryLevelUpQueue: [...latest.victoryLevelUpQueue, ...(nextBattle.victoryLevelUps ?? [])],
          dialogueQueue: victoryLines,
          enemyBusy: false,
          stagedMove: null,
          moveAnim: null,
          enemyTelegraph: null,
          actionMode: 'move',
          selectedSkillId: null,
        });

        if (
          !nextBattle.lastCutaway &&
          (nextBattle.recentLevelUps ?? []).length === 0 &&
          nextBattle.status === 'active'
        ) {
          maybeScheduleEnemyTurn();
        }
      };

      window.setTimeout(() => {
        const latest = get();
        if (!latest.battle || latest.battle.status !== 'active') {
          set({ enemyBusy: false, moveAnim: null, enemyTelegraph: null });
          return;
        }

        // Shining Force-style enemy cast / ranged attack reticle telegraph before impact!
        let telegraph: ChroniclesEnemyTelegraph | null = null;
        if (enemyAction.type === 'SKILL') {
          const sk = CHRONICLES_SKILLS[enemyAction.skillId];
          if (sk) {
            const areaCoords = getAreaCoords(
              latest.battle,
              enemyAction.targetCoord,
              sk.area,
              enemyAction.moveTo
            );
            telegraph = {
              actorId: actor.id,
              actorName: actor.name,
              origin: enemyAction.moveTo,
              targetCoord: enemyAction.targetCoord,
              areaCoords,
              label: sk.name,
              element: sk.element,
              isSkill: true,
              startedAt: performance.now(),
            };
          }
        } else if (enemyAction.type === 'ATTACK') {
          const targetUnit = latest.battle.units.find(
            (u) => u.id === enemyAction.targetId && u.hp > 0
          );
          if (targetUnit && chroniclesManhattan(enemyAction.moveTo, targetUnit) >= 2) {
            telegraph = {
              actorId: actor.id,
              actorName: actor.name,
              origin: enemyAction.moveTo,
              targetCoord: { x: targetUnit.x, y: targetUnit.y },
              areaCoords: [{ x: targetUnit.x, y: targetUnit.y }],
              label: actor.enemyArchetype === 'archer' ? 'Aimed Shot' : 'Ranged Attack',
              element: 'physical',
              isSkill: false,
              startedAt: performance.now(),
            };
          }
        }

        if (telegraph) {
          playSelectSfx();
          set({ moveAnim: null, enemyTelegraph: telegraph });
          window.setTimeout(finalizeEnemyAction, 760);
        } else {
          finalizeEnemyAction();
        }
      }, moveMs);
    }, 340);
  }

  return {
    profileId: 'wren',
    view: 'camp',
    campTab: 'town',
    progress: createInitialChroniclesProgress(),
    battle: null,
    activeBattleDef: null,
    dialogueQueue: [],
    stagedMove: null,
    moveAnim: null,
    enemyTelegraph: null,
    actionMode: 'move',
    selectedSkillId: null,
    cutaway: null,
    levelUpQueue: [],
    victoryLevelUpQueue: [],
    pendingReturnToCamp: false,
    enemyBusy: false,

    loadForProfile: (profileId) => {
      const progress = loadChroniclesProgress(profileId);
      setBgmTrack('realm_map');
      set({
        profileId,
        progress,
        view: 'camp',
        battle: null,
        activeBattleDef: null,
        dialogueQueue: [],
        stagedMove: null,
        moveAnim: null,
        enemyTelegraph: null,
        actionMode: 'move',
        selectedSkillId: null,
        cutaway: null,
        levelUpQueue: [],
        victoryLevelUpQueue: [],
        pendingReturnToCamp: false,
        enemyBusy: false,
      });
    },

    setCampTab: (campTab) => set({ campTab }),

    startBattle: (battleId) => {
      const def = getChroniclesBattleById(battleId) ?? CHRONICLES_BATTLES[0];
      const st = get();
      const upgraded = ensureChroniclesProgressRoster(st.progress);
      if (upgraded !== st.progress) {
        saveChroniclesProgress(st.profileId, upgraded);
      }
      const battle = createChroniclesBattleState(def, upgraded, Date.now() & 0x7fffffff);
      setBgmTrack(bgmForChroniclesAct(def.act));
      playSelectSfx();
      set({
        progress: upgraded,
        view: 'battle',
        battle,
        activeBattleDef: def,
        dialogueQueue: [...def.introLines],
        stagedMove: null,
        moveAnim: null,
        enemyTelegraph: null,
        actionMode: 'move',
        selectedSkillId: null,
        cutaway: null,
        levelUpQueue: [],
        victoryLevelUpQueue: [],
        pendingReturnToCamp: false,
        enemyBusy: false,
      });
    },

    dismissDialogue: () => {
      set((s) => ({ dialogueQueue: s.dialogueQueue.slice(1) }));
      if (get().dialogueQueue.length === 0) {
        maybeScheduleEnemyTurn();
      }
    },

    clickTile: (coord) => {
      const st = get();
      if (
        !st.battle ||
        st.battle.status !== 'active' ||
        st.enemyBusy ||
        st.cutaway ||
        st.levelUpQueue.length > 0 ||
        st.dialogueQueue.length > 0
      ) {
        return;
      }
      const actor = st.battle.units.find((u) => u.id === st.battle!.activeUnitId);
      if (!actor || actor.faction !== 'party') return;

      if (st.actionMode === 'move' || st.actionMode === 'menu') {
        const reachable = computeChroniclesReachable(st.battle, actor);
        const canReach = reachable.some((c) => c.x === coord.x && c.y === coord.y);
        if (canReach) {
          const fromPos = st.stagedMove ?? { x: actor.x, y: actor.y };
          const tempActor = { ...actor, x: fromPos.x, y: fromPos.y };
          const path = findChroniclesPath(st.battle, tempActor, coord);
          if (path.length > 1) {
            playMoveSfx(
              actor.flying ? 'air' : actor.mov >= 6 ? 'horse' : 'foot',
              path.length - 1
            );
          } else {
            playSelectSfx();
          }
          set({
            stagedMove: coord,
            moveAnim:
              path.length > 1
                ? { unitId: actor.id, path, startedAt: performance.now(), msPerStep: 70 }
                : null,
            actionMode: 'move',
            selectedSkillId: null,
          });
          return;
        }
        // Convenience: clicking an enemy already in weapon range from current/staged tile attacks immediately!
        const originNow = st.stagedMove ?? { x: actor.x, y: actor.y };
        const directTarget = st.battle.units.find(
          (u) => u.hp > 0 && u.faction === 'enemy' && u.x === coord.x && u.y === coord.y
        );
        if (directTarget) {
          const dist = chroniclesManhattan(originNow, directTarget);
          if (dist >= actor.minRange && dist <= actor.maxRange) {
            const { state: nextBattle, progress: nextProgress } = executeChroniclesAction(
              st.battle,
              st.progress,
              { type: 'ATTACK', moveTo: originNow, targetId: directTarget.id }
            );
            saveChroniclesProgress(st.profileId, nextProgress);
            playCutawayAudio(nextBattle.lastCutaway, nextBattle.status);
            const victoryLines =
              nextBattle.status === 'victory' && st.activeBattleDef
                ? [...st.activeBattleDef.victoryLines]
                : [];
            set({
              battle: nextBattle,
              progress: nextProgress,
              stagedMove: null,
              moveAnim: null,
              actionMode: 'move',
              selectedSkillId: null,
              cutaway: nextBattle.lastCutaway,
              levelUpQueue: [...st.levelUpQueue, ...(nextBattle.recentLevelUps ?? [])],
              victoryLevelUpQueue: [...st.victoryLevelUpQueue, ...(nextBattle.victoryLevelUps ?? [])],
              dialogueQueue: victoryLines,
            });
            if (
              !nextBattle.lastCutaway &&
              (nextBattle.recentLevelUps ?? []).length === 0 &&
              nextBattle.status === 'active'
            ) {
              maybeScheduleEnemyTurn();
            }
          }
        }
        return;
      }

      const origin = st.stagedMove ?? { x: actor.x, y: actor.y };

      if (st.actionMode === 'attack') {
        const target = st.battle.units.find(
          (u) => u.hp > 0 && u.faction === 'enemy' && u.x === coord.x && u.y === coord.y
        );
        if (!target) return;
        const dist = chroniclesManhattan(origin, target);
        if (dist < actor.minRange || dist > actor.maxRange) return;

        const { state: nextBattle, progress: nextProgress } = executeChroniclesAction(
          st.battle,
          st.progress,
          { type: 'ATTACK', moveTo: origin, targetId: target.id }
        );
        saveChroniclesProgress(st.profileId, nextProgress);
        playCutawayAudio(nextBattle.lastCutaway, nextBattle.status);
        const victoryLines =
          nextBattle.status === 'victory' && st.activeBattleDef
            ? [...st.activeBattleDef.victoryLines]
            : [];
        set({
          battle: nextBattle,
          progress: nextProgress,
          stagedMove: null,
          moveAnim: null,
          actionMode: 'move',
          selectedSkillId: null,
          cutaway: nextBattle.lastCutaway,
          levelUpQueue: [...st.levelUpQueue, ...(nextBattle.recentLevelUps ?? [])],
          victoryLevelUpQueue: [...st.victoryLevelUpQueue, ...(nextBattle.victoryLevelUps ?? [])],
          dialogueQueue: victoryLines,
        });
        if (
          !nextBattle.lastCutaway &&
          (nextBattle.recentLevelUps ?? []).length === 0 &&
          nextBattle.status === 'active'
        ) {
          maybeScheduleEnemyTurn();
        }
        return;
      }

      if (st.actionMode === 'skill' && st.selectedSkillId) {
        const skill = CHRONICLES_SKILLS[st.selectedSkillId];
        if (!skill || actor.mp < skill.mpCost) return;
        let targetCoord = coord;
        if (skill.area === 'ring8') {
          if (Math.abs(coord.x - origin.x) > 1 || Math.abs(coord.y - origin.y) > 1) return;
          targetCoord = origin;
        } else {
          const dist = chroniclesManhattan(origin, coord);
          if (dist < skill.minRange || dist > skill.maxRange) return;
          // Classic Shining Force rule: offensive spells must center on an enemy unit (no empty-air reach stretching!)
          if (skill.targetKind === 'enemy') {
            const hasEnemy = st.battle.units.some(
              (u) => u.hp > 0 && u.faction === 'enemy' && u.x === coord.x && u.y === coord.y
            );
            if (!hasEnemy) return;
          }
        }

        const { state: nextBattle, progress: nextProgress } = executeChroniclesAction(
          st.battle,
          st.progress,
          { type: 'SKILL', moveTo: origin, skillId: skill.id, targetCoord }
        );
        saveChroniclesProgress(st.profileId, nextProgress);
        playCutawayAudio(nextBattle.lastCutaway, nextBattle.status);
        const victoryLines =
          nextBattle.status === 'victory' && st.activeBattleDef
            ? [...st.activeBattleDef.victoryLines]
            : [];
        set({
          battle: nextBattle,
          progress: nextProgress,
          stagedMove: null,
          moveAnim: null,
          actionMode: 'move',
          selectedSkillId: null,
          cutaway: nextBattle.lastCutaway,
          levelUpQueue: [...st.levelUpQueue, ...(nextBattle.recentLevelUps ?? [])],
          victoryLevelUpQueue: [...st.victoryLevelUpQueue, ...(nextBattle.victoryLevelUps ?? [])],
          dialogueQueue: victoryLines,
        });
        if (
          !nextBattle.lastCutaway &&
          (nextBattle.recentLevelUps ?? []).length === 0 &&
          nextBattle.status === 'active'
        ) {
          maybeScheduleEnemyTurn();
        }
      }
    },

    chooseWait: () => {
      const st = get();
      if (!st.battle || st.battle.status !== 'active') return;
      const actor = st.battle.units.find((u) => u.id === st.battle!.activeUnitId);
      if (!actor || actor.faction !== 'party') return;
      const origin = st.stagedMove ?? { x: actor.x, y: actor.y };

      const { state: nextBattle, progress: nextProgress } = executeChroniclesAction(
        st.battle,
        st.progress,
        { type: 'WAIT', moveTo: origin }
      );
      saveChroniclesProgress(st.profileId, nextProgress);
      playSelectSfx();
      const victoryLines =
        nextBattle.status === 'victory' && st.activeBattleDef
          ? [...st.activeBattleDef.victoryLines]
          : [];
      set({
        battle: nextBattle,
        progress: nextProgress,
        stagedMove: null,
        moveAnim: null,
        actionMode: 'move',
        selectedSkillId: null,
        levelUpQueue: [...st.levelUpQueue, ...(nextBattle.recentLevelUps ?? [])],
        victoryLevelUpQueue: [...st.victoryLevelUpQueue, ...(nextBattle.victoryLevelUps ?? [])],
        dialogueQueue: victoryLines,
      });
      if ((nextBattle.recentLevelUps ?? []).length === 0 && nextBattle.status === 'active') {
        maybeScheduleEnemyTurn();
      }
    },

    chooseAttackMode: () => set({ actionMode: 'attack', selectedSkillId: null }),

    chooseSkillMode: (skillId) => {
      const st = get();
      const skill = CHRONICLES_SKILLS[skillId];
      if (!skill || !st.battle) return;
      const actor = st.battle.units.find((u) => u.id === st.battle!.activeUnitId);
      if (!actor || actor.mp < skill.mpCost) return;

      // Instant self-cast skills (Egress, Second Wind) execute immediately!
      if (skill.targetKind === 'self') {
        const origin = st.stagedMove ?? { x: actor.x, y: actor.y };
        const { state: nextBattle, progress: nextProgress } = executeChroniclesAction(
          st.battle,
          st.progress,
          { type: 'SKILL', moveTo: origin, skillId, targetCoord: origin }
        );
        saveChroniclesProgress(st.profileId, nextProgress);
        playCutawayAudio(nextBattle.lastCutaway, nextBattle.status);
        set({
          battle: nextBattle,
          progress: nextProgress,
          stagedMove: null,
          moveAnim: null,
          actionMode: 'move',
          selectedSkillId: null,
          cutaway: nextBattle.lastCutaway,
          levelUpQueue: [...st.levelUpQueue, ...(nextBattle.recentLevelUps ?? [])],
        });
        if (
          !nextBattle.lastCutaway &&
          (nextBattle.recentLevelUps ?? []).length === 0 &&
          nextBattle.status === 'active'
        ) {
          maybeScheduleEnemyTurn();
        }
        return;
      }

      set({ actionMode: 'skill', selectedSkillId: skillId });
    },

    cancelAction: () => {
      const st = get();
      if (st.actionMode === 'attack' || st.actionMode === 'skill') {
        set({ actionMode: 'move', selectedSkillId: null });
      } else {
        set({ stagedMove: null, moveAnim: null, actionMode: 'move', selectedSkillId: null });
      }
    },

    dismissCutaway: () => {
      if (!get().cutaway) return;
      set({ cutaway: null, moveAnim: null });
      if (get().levelUpQueue.length === 0) {
        maybeScheduleEnemyTurn();
      }
    },

    dismissLevelUp: () => {
      set((s) => ({ levelUpQueue: s.levelUpQueue.slice(1) }));
      const st = get();
      if (st.levelUpQueue.length === 0) {
        if (st.pendingReturnToCamp) {
          st.returnToCamp();
        } else if (!st.cutaway) {
          maybeScheduleEnemyTurn();
        }
      }
    },

    proceedFromVictoryModal: () => {
      const st = get();
      if (st.victoryLevelUpQueue.length > 0) {
        set({
          levelUpQueue: [...st.victoryLevelUpQueue],
          victoryLevelUpQueue: [],
          pendingReturnToCamp: true,
        });
      } else {
        st.returnToCamp();
      }
    },

    promoteHero: (heroId) => {
      const st = get();
      const member = st.progress.roster[heroId];
      if (!member || !canPromoteChroniclesHero(member)) return;
      const nextProgress: ChroniclesProgress = {
        ...st.progress,
        roster: {
          ...st.progress.roster,
          [heroId]: promoteChroniclesHero(member),
        },
      };
      saveChroniclesProgress(st.profileId, nextProgress);
      playHeroPowerSfx(true);
      set({ progress: nextProgress });
    },

    toggleLineupHero: (heroId) => {
      if (heroId === 'kaelen') return; // Leader is always deployed
      const st = get();
      const base = st.progress.activeLineup ?? CHRONICLES_HERO_ORDER.slice(0, 11);
      let next: ChroniclesHeroId[];
      if (base.includes(heroId)) {
        next = base.filter((id) => id !== heroId);
      } else {
        if (base.length >= 11) {
          // Replace the last non-Kaelen slot so toggling stays effortless
          next = [...base.slice(0, 10), heroId];
        } else {
          next = [...base, heroId];
        }
      }
      if (!next.includes('kaelen')) next = ['kaelen', ...next.slice(0, 10)];
      const nextProgress: ChroniclesProgress = { ...st.progress, activeLineup: next };
      saveChroniclesProgress(st.profileId, nextProgress);
      playSelectSfx();
      set({ progress: nextProgress });
    },

    devWinBattle: () => {
      const st = get();
      if (!st.battle || st.battle.status !== 'active') return;
      const nextBattle: ChroniclesBattleState = {
        ...st.battle,
        status: 'victory',
        activeUnitId: null,
        turnQueue: [],
        log: [...st.battle.log, '🛠 [Dev Mode] Instant Victory triggered!'],
      };
      const nextProgress: ChroniclesProgress = {
        ...st.progress,
        clearedBattleIds: st.progress.clearedBattleIds.includes(st.battle.battleId)
          ? st.progress.clearedBattleIds
          : [...st.progress.clearedBattleIds, st.battle.battleId],
      };
      saveChroniclesProgress(st.profileId, nextProgress);
      playVictoryFanfare();
      set({
        battle: nextBattle,
        progress: nextProgress,
        cutaway: null,
        enemyBusy: false,
        dialogueQueue: st.activeBattleDef ? [...st.activeBattleDef.victoryLines] : [],
      });
    },

    markPrologueSeen: () => {
      const st = get();
      if (st.progress.prologueSeen) return;
      const nextProgress: ChroniclesProgress = { ...st.progress, prologueSeen: true };
      saveChroniclesProgress(st.profileId, nextProgress);
      set({ progress: nextProgress });
    },

    markActInterludeSeen: (act) => {
      const st = get();
      const seen = st.progress.seenActInterludes ?? [];
      if (seen.includes(act)) return;
      const nextProgress: ChroniclesProgress = {
        ...st.progress,
        seenActInterludes: [...seen, act],
      };
      saveChroniclesProgress(st.profileId, nextProgress);
      set({ progress: nextProgress });
    },

    completeRecruitQuest: (questId) => {
      const st = get();
      const done = st.progress.completedQuests ?? [];
      if (done.includes(questId)) return;
      const nextProgress: ChroniclesProgress = {
        ...st.progress,
        completedQuests: [...done, questId],
      };
      saveChroniclesProgress(st.profileId, nextProgress);
      playHeroPowerSfx();
      set({ progress: nextProgress });
    },

    claimTownBlessing: (blessingId, stat, amount) => {
      const st = get();
      const claimed = st.progress.claimedBlessings ?? [];
      if (claimed.includes(blessingId)) return false;
      const kaelen = st.progress.roster.kaelen;
      if (!kaelen) return false;
      const updatedKaelen = {
        ...kaelen,
        [stat]: kaelen[stat] + amount,
      };
      const nextProgress: ChroniclesProgress = {
        ...st.progress,
        claimedBlessings: [...claimed, blessingId],
        roster: {
          ...st.progress.roster,
          kaelen: updatedKaelen,
        },
      };
      saveChroniclesProgress(st.profileId, nextProgress);
      playHealSfx();
      set({ progress: nextProgress });
      return true;
    },

    setExplorationLocation: (townId, overworldPos) => {
      const st = get();
      const nextProgress: ChroniclesProgress = {
        ...st.progress,
        currentTownId: townId ?? st.progress.currentTownId,
        overworldPos: overworldPos ?? st.progress.overworldPos,
      };
      saveChroniclesProgress(st.profileId, nextProgress);
      set({ progress: nextProgress });
    },

    returnToCamp: () => {
      const st = get();
      const wasVictory = st.battle?.status === 'victory';
      let nextProgress = st.progress;
      if (wasVictory && st.activeBattleDef) {
        const node = ALL_TRILOGY_BATTLE_NODES.find((n) => n.battleId === st.activeBattleDef!.id);
        if (node) {
          nextProgress = {
            ...st.progress,
            overworldPos: { x: node.x, y: node.y },
          };
          saveChroniclesProgress(st.profileId, nextProgress);
        }
      }
      setBgmTrack('realm_map');
      set({
        view: 'camp',
        campTab: wasVictory ? 'overworld' : 'town',
        progress: nextProgress,
        battle: null,
        activeBattleDef: null,
        dialogueQueue: [],
        stagedMove: null,
        actionMode: 'move',
        selectedSkillId: null,
        cutaway: null,
        levelUpQueue: [],
        victoryLevelUpQueue: [],
        pendingReturnToCamp: false,
        enemyBusy: false,
      });
    },

    resetChronicles: () => {
      const fresh = createInitialChroniclesProgress();
      saveChroniclesProgress(get().profileId, fresh);
      set({
        progress: fresh,
        view: 'camp',
        battle: null,
        activeBattleDef: null,
      });
    },
  };
});
