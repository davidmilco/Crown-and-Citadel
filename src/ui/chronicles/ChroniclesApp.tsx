import { useEffect, useRef, useState } from 'react';
import { isBgmEnabled, setBgmEnabled } from '@/audio/bgm';
import { CHRONICLES_ACTS, CHRONICLES_BATTLES, CHRONICLES_BOOKS } from '@/engine/chronicles/battles';
import { CHRONICLES_CAMPFIRE_SCENES } from '@/engine/chronicles/campfire';
import {
  chroniclesManhattan,
  computeChroniclesForecast,
  getUnitElementalAffinity,
} from '@/engine/chronicles/engine';
import {
  getActGoal,
  getActInterludeLines,
  getHeroTownDialogue,
  getPrologueAlarmLines,
  getPrologueOpeningLines,
  getPrologueSisterChat,
} from '@/engine/chronicles/prologue';
import { playTurnStartSfx } from '@/audio/sfx';
import {
  canPromoteChroniclesHero,
  CHRONICLES_HERO_BOOKS,
  CHRONICLES_HERO_ORDER,
  CHRONICLES_SKILLS,
  CHRONICLES_TERRAIN_INFO,
  getHeroClassName,
  getHeroPromotionTier,
  getNextPromotionRequirement,
  getUnlockedSkillsForHero,
} from '@/engine/chronicles/roster';
import type { ChroniclesAct, ChroniclesBook, ChroniclesCoord } from '@/engine/chronicles/types';
import { useI18n } from '@/i18n';
import {
  getLocalizedChroniclesAct,
  getLocalizedChroniclesBattle,
  getLocalizedChroniclesCampfire,
  getLocalizedChroniclesDialogueText,
  getLocalizedChroniclesHeroMeta,
  getLocalizedChroniclesSkill,
  getLocalizedChroniclesTerrain,
} from '@/i18n/chroniclesLocale';
import { useChroniclesStore } from '@/store/chroniclesStore';
import { pickLoc } from '@/engine/chronicles/worldData';
import {
  ALL_TRILOGY_RECRUIT_QUESTS,
  ALL_TRILOGY_TOWNS,
  getBlockingTrilogyQuestForBattle,
  getTownForTrilogyAct,
  isTrilogyQuestComplete,
  type TrilogyTownId,
} from '@/engine/chronicles/worldDataTrilogy';
import { ChroniclesCutawayModal } from '@/ui/chronicles/ChroniclesCutawayModal';
import { ChroniclesLevelUpModal } from '@/ui/chronicles/ChroniclesLevelUpModal';
import { ChroniclesMapCanvas } from '@/ui/chronicles/ChroniclesMapCanvas';
import { ChroniclesOverworldCanvas } from '@/ui/chronicles/ChroniclesOverworldCanvas';
import { ChroniclesTownCanvas } from '@/ui/chronicles/ChroniclesTownCanvas';
import { ChroniclesVictoryModal } from '@/ui/chronicles/ChroniclesVictoryModal';
import { SettingsModal } from '@/ui/SettingsModal';

interface ChroniclesAppProps {
  profileId: string;
  onExitToTitle: () => void;
}

export function ChroniclesApp({ profileId, onExitToTitle }: ChroniclesAppProps) {
  const {
    view,
    campTab,
    progress,
    battle,
    activeBattleDef,
    dialogueQueue,
    stagedMove,
    moveAnim,
    enemyTelegraph,
    actionMode,
    selectedSkillId,
    cutaway,
    levelUpQueue,
    victoryLevelUpQueue,
    enemyBusy,
    loadForProfile,
    setCampTab,
    startBattle,
    dismissDialogue,
    clickTile,
    chooseWait,
    chooseAttackMode,
    chooseSkillMode,
    cancelAction,
    dismissCutaway,
    dismissLevelUp,
    proceedFromVictoryModal,
    promoteHero,
    toggleLineupHero,
    devWinBattle,
    markPrologueSeen,
    markActInterludeSeen,
    completeRecruitQuest,
    claimTownBlessing,
    setExplorationLocation,
    returnToCamp,
  } = useChroniclesStore();

  const { t, lang: locale } = useI18n();
  const [selectedBook, setSelectedBook] = useState<ChroniclesBook>(1);
  const [selectedAct, setSelectedAct] = useState<ChroniclesAct>(1);
  const [hoveredCoord, setHoveredCoord] = useState<ChroniclesCoord | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [devMode, setDevMode] = useState(false);
  const [bgmOn, setBgmOn] = useState(() => isBgmEnabled());
  const stageScrollRef = useRef<HTMLElement | null>(null);
  const [campfireQueue, setCampfireQueue] = useState<
    Array<{ speaker: string; portraitUrl: string; text: string }>
  >([]);
  const [prologueStage, setPrologueStage] = useState<'none' | 'peaceful' | 'alarm'>('none');
  const [prologueTalked, setPrologueTalked] = useState<string[]>([]);
  const [pendingAlarmAfterChat, setPendingAlarmAfterChat] = useState(false);

  const toggleBgm = () => {
    const next = !bgmOn;
    setBgmEnabled(next);
    setBgmOn(next);
  };

  useEffect(() => {
    loadForProfile(profileId);
  }, [profileId, loadForProfile]);

  // Toggle Chronicles Dev Mode with Ctrl+Shift+D (unlocks all 25 maps + instant-win button!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setDevMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Trigger interactive Prologue on first-ever visit (0 cleared battles, Timbermill, !prologueSeen, !devMode)
  const isInTimbermill = !progress.currentTownId || progress.currentTownId === 'timbermill';
  useEffect(() => {
    if (
      view === 'camp' &&
      !devMode &&
      isInTimbermill &&
      progress.clearedBattleIds.length === 0 &&
      !progress.prologueSeen &&
      prologueStage === 'none'
    ) {
      setPrologueStage('peaceful');
      setPrologueTalked([]);
      setCampTab('town');
      setCampfireQueue(getPrologueOpeningLines(locale));
    }
  }, [view, devMode, isInTimbermill, progress.clearedBattleIds.length, progress.prologueSeen, prologueStage, locale, setCampTab]);

  // Clear Prologue state immediately when enabling Dev Mode or leaving Timbermill for another town / Overworld
  useEffect(() => {
    if (prologueStage !== 'none' && (devMode || !isInTimbermill || campTab === 'overworld')) {
      setPrologueStage('none');
      setPendingAlarmAfterChat(false);
      if (!devMode) markPrologueSeen();
    }
  }, [devMode, isInTimbermill, campTab, prologueStage, markPrologueSeen]);

  // Trigger Act II-V Story Interlude once when the player unlocks a new Act
  useEffect(() => {
    if (view !== 'camp' || prologueStage !== 'none' || campfireQueue.length > 0) return;
    const highestAct = (CHRONICLES_BATTLES.find(
      (b, idx) =>
        idx > 0 &&
        progress.clearedBattleIds.includes(CHRONICLES_BATTLES[idx - 1].id) &&
        !progress.clearedBattleIds.includes(b.id)
    )?.act ?? 1) as 1 | 2 | 3 | 4 | 5;
    const seen = progress.seenActInterludes ?? [];
    if (highestAct > 1 && !seen.includes(highestAct)) {
      const lines = getActInterludeLines(highestAct, locale);
      if (lines.length > 0) {
        markActInterludeSeen(highestAct);
        setSelectedAct(highestAct);
        setCampfireQueue(lines);
      }
    }
  }, [view, progress.clearedBattleIds, progress.seenActInterludes, prologueStage, campfireQueue.length, locale, markActInterludeSeen]);

  const triggerPrologueAlarm = () => {
    playTurnStartSfx(false);
    markPrologueSeen();
    setPrologueStage('alarm');
    setCampfireQueue(getPrologueAlarmLines(locale));
  };

  const launchPrologueBattle1 = () => {
    markPrologueSeen();
    setPrologueStage('none');
    startBattle(CHRONICLES_BATTLES[0].id);
  };

  // Spoiler-free roster: only show heroes the player has actually recruited so far
  const highestUnlockedBattle = Math.max(
    1,
    ...CHRONICLES_BATTLES.map((b, idx) =>
      idx === 0 || progress.clearedBattleIds.includes(CHRONICLES_BATTLES[idx - 1].id)
        ? b.number
        : 0
    )
  );
  const recruitedHeroes = CHRONICLES_HERO_ORDER.filter((hid) => {
    if (devMode) return true;
    const quest = ALL_TRILOGY_RECRUIT_QUESTS.find((q) => q.heroId === hid);
    if (quest) return isTrilogyQuestComplete(quest, progress);
    return CHRONICLES_HERO_BOOKS[hid].joinsAtBattle <= highestUnlockedBattle;
  });

  const kaelenTier = getHeroPromotionTier(progress.roster.kaelen);
  const kaelenSpriteKey = kaelenTier >= 3 ? 'kaelen_t3' : kaelenTier === 2 ? 'kaelen_t2' : kaelenTier === 1 ? 'kaelen_t1' : 'kaelen';
  const currentActiveAct = CHRONICLES_BATTLES.find((b) => b.number === highestUnlockedBattle)?.act ?? 1;
  const activeTownId: TrilogyTownId =
    progress.currentTownId && progress.currentTownId in ALL_TRILOGY_TOWNS
      ? (progress.currentTownId as TrilogyTownId)
      : getTownForTrilogyAct(currentActiveAct).id;
  const activeTrilogyTown = ALL_TRILOGY_TOWNS[activeTownId];
  const [overworldBook, setOverworldBook] = useState<ChroniclesBook>(activeTrilogyTown.book);

  // Keep Overworld continent synced to the book of the battle just played when returning from battle
  useEffect(() => {
    if (activeBattleDef) {
      const bBook: ChroniclesBook =
        activeBattleDef.number >= 51 ? 3 : activeBattleDef.number >= 26 ? 2 : 1;
      setOverworldBook(bBook);
    }
  }, [activeBattleDef]);

  // Smoothly auto-center the scrollable map viewport on the active unit each turn (Shining Force camera!)
  const liveActiveUnit =
    battle?.units.find((u) => u.id === battle.activeUnitId && u.hp > 0) ?? null;
  useEffect(() => {
    const el = stageScrollRef.current;
    if (!el || !liveActiveUnit) return;
    const cell = 54;
    const targetLeft = Math.max(0, liveActiveUnit.x * cell + cell / 2 - el.clientWidth / 2);
    const targetTop = Math.max(0, liveActiveUnit.y * cell + cell / 2 - el.clientHeight / 2);
    el.scrollTo({ left: targetLeft, top: targetTop, behavior: 'smooth' });
  }, [liveActiveUnit?.id, liveActiveUnit?.x, liveActiveUnit?.y]);

  // ============================
  // 1. THREE-STATION CAMP HUB
  // ============================
  if (view === 'camp' || !battle) {
    const promotableHeroes = recruitedHeroes.filter((hid) =>
      canPromoteChroniclesHero(progress.roster[hid])
    );
    const activeLineup = progress.activeLineup ?? CHRONICLES_HERO_ORDER.slice(0, 11);

    return (
      <div
        className="realm-shell"
        style={{
          minHeight: '100vh',
          background:
            'radial-gradient(circle at 20% 10%, rgba(30, 58, 138, 0.45), #0b1120 65%)',
          color: '#f8fafc',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <header className="top-bar">
          <div className="brand">
            <button className="btn ghost" onClick={onExitToTitle}>
              ← {t('realm.backToTitle')}
            </button>
            <h1>⚔ {t('chronicles.title')}</h1>
            <span className="subtitle">
              {t('chronicles.subtitle', {
                cleared: progress.clearedBattleIds.length,
                total: CHRONICLES_BATTLES.length,
              })}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={`btn ${campTab !== 'overworld' ? 'gold' : 'ghost'}`}
              onClick={() => setCampTab('town')}
            >
              🏘 {t('chronicles.townTab')}
              {promotableHeroes.length > 0 ? ` (${promotableHeroes.length}!)` : ''}
            </button>
            <button
              className={`btn ${campTab === 'overworld' ? 'gold' : 'ghost'}`}
              onClick={() => setCampTab('overworld')}
            >
              🗺 {pickLoc({ en: 'Overworld', es: 'Mapa Mundial', pt: 'Mapa Mundi' }, locale)}
            </button>
            <button
              className="btn ghost"
              onClick={() => setSettingsOpen(true)}
              title="Settings"
              aria-label="Settings"
            >
              ⚙
            </button>
            {devMode && (
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  background: 'rgba(234, 179, 8, 0.22)',
                  border: '1px solid #facc15',
                  color: '#fde047',
                  fontSize: '0.76rem',
                  fontWeight: 800,
                }}
              >
                🛠 DEV (All 75 Open)
              </span>
            )}
          </div>
        </header>

        <main
          style={{
            flex: 1,
            padding: '20px 28px',
            maxWidth: 1280,
            width: '100%',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            overflowY: 'auto',
          }}
        >
          {campTab !== 'overworld' && (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
              <ChroniclesTownCanvas
                act={currentActiveAct}
                recruitedHeroes={recruitedHeroes}
                promotableCount={promotableHeroes.length}
                prologueStage={prologueStage}
                prologueHint={
                  activeTownId === 'timbermill' && prologueStage === 'peaceful'
                    ? t('chronicles.prologuePeacefulHint')
                    : activeTownId === 'timbermill' && prologueStage === 'alarm'
                      ? t('chronicles.prologueAlarmHint')
                      : undefined
                }
                book1Town={activeTrilogyTown}
                progress={progress}
                kaelenSpriteKey={kaelenSpriteKey}
                onExitToOverworld={() => {
                  setExplorationLocation(activeTrilogyTown.id, activeTrilogyTown.overworldPos);
                  setOverworldBook(activeTrilogyTown.book);
                  setCampTab('overworld');
                }}
                onTriggerRecruitQuest={(quest) => {
                  completeRecruitQuest(quest.id);
                  setCampfireQueue(
                    quest.lines.map((l) => ({
                      speaker: l.speaker,
                      portraitUrl: l.portraitUrl,
                      text: pickLoc(l.text, locale),
                    }))
                  );
                }}
                onTalkToTownNpc={(npc, dialogue) => {
                  setCampfireQueue([
                    {
                      speaker: pickLoc(npc.name, locale),
                      portraitUrl: npc.portraitUrl,
                      text: dialogue,
                    },
                  ]);
                }}
                onInspectLandmark={(item) => {
                  const lines: Array<{ speaker: string; portraitUrl: string; text: string }> = [
                    {
                      speaker: pickLoc(item.title, locale),
                      portraitUrl: './portraits/kaelen.jpg',
                      text: pickLoc(item.text, locale),
                    },
                  ];
                  if (item.blessing) {
                    const claimedNow = claimTownBlessing(
                      item.blessing.id,
                      item.blessing.stat,
                      item.blessing.amount
                    );
                    if (claimedNow) {
                      lines.push({
                        speaker: 'Kaelen',
                        portraitUrl: './portraits/kaelen.jpg',
                        text: pickLoc(item.blessing.banner, locale),
                      });
                    }
                  }
                  setCampfireQueue(lines);
                }}
                onReachEastGate={() => {
                  if (prologueStage === 'peaceful') {
                    triggerPrologueAlarm();
                  } else if (prologueStage === 'alarm') {
                    launchPrologueBattle1();
                  }
                }}
                onOpenWarTent={() => setCampTab('war_tent')}
                onOpenSanctuary={() => setCampTab('sanctuary')}
                onOpenCampfire={() => setCampTab('campfire')}
                onTalkToHero={(hid) => {
                  if (prologueStage === 'peaceful' && activeTownId === 'timbermill' && !devMode) {
                    const chat = getPrologueSisterChat(hid, locale);
                    if (chat) {
                      const nextTalked = prologueTalked.includes(hid)
                        ? prologueTalked
                        : [...prologueTalked, hid];
                      setPrologueTalked(nextTalked);
                      setCampfireQueue([chat]);
                      if (nextTalked.length >= 2) {
                        setPendingAlarmAfterChat(true);
                      }
                      return;
                    }
                  }
                  const book = CHRONICLES_HERO_BOOKS[hid];
                  const currentAct = (CHRONICLES_BATTLES.find(
                    (b) => b.number === highestUnlockedBattle
                  )?.act ?? 1) as 1 | 2 | 3 | 4 | 5;
                  const townLine = getHeroTownDialogue(hid, currentAct, locale);
                  if (townLine) {
                    setCampfireQueue([townLine]);
                  } else {
                    const heroMeta = getLocalizedChroniclesHeroMeta(hid, book, locale);
                    setCampfireQueue([
                      {
                        speaker: book.name,
                        portraitUrl: book.portraitUrl,
                        text: heroMeta.roleSummary,
                      },
                    ]);
                  }
                }}
              />
              {prologueStage === 'alarm' && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button className="btn gold" onClick={launchPrologueBattle1}>
                    ⚔ {t('chronicles.marchToDawnbridge')}
                  </button>
                </div>
              )}
            </section>
          )}

          {campTab === 'overworld' && (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
              <ChroniclesOverworldCanvas
                activeBook={overworldBook}
                onSelectBook={(bk) => setOverworldBook(bk)}
                progress={progress}
                devMode={devMode}
                kaelenSpriteKey={kaelenSpriteKey}
                onEnterTown={(townId) => {
                  setExplorationLocation(townId, ALL_TRILOGY_TOWNS[townId].overworldPos);
                  setOverworldBook(ALL_TRILOGY_TOWNS[townId].book);
                  setCampTab('town');
                }}
                onTriggerBattle={(battleId) => startBattle(battleId)}
                onOpenWarTent={() => setCampTab('war_tent')}
                onSaveOverworldPos={(pos) => setExplorationLocation(undefined, pos)}
              />
            </section>
          )}

          {campTab === 'war_tent' && (
            <div
              className="modal-backdrop"
              style={{ zIndex: 82, padding: 16 }}
              onClick={(e) => {
                if (e.target === e.currentTarget) setCampTab('town');
              }}
            >
              <div
                style={{
                  width: 'min(1040px, 95vw)',
                  maxHeight: '88dvh',
                  overflowY: 'auto',
                  background: 'linear-gradient(165deg, #111827 0%, #070c18 100%)',
                  border: '2px solid rgba(250, 204, 21, 0.5)',
                  borderRadius: 16,
                  padding: '18px 20px',
                  boxShadow: '0 24px 64px rgba(0, 0, 0, 0.85)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <h2 style={{ color: '#fde047', margin: 0 }}>⛺ {t('chronicles.warTentTab')}</h2>
                  <button className="btn ghost" onClick={() => setCampTab('town')}>
                    ✕ {pickLoc({ en: 'Return to Town', es: 'Volver al Pueblo', pt: 'Voltar à Vila' }, locale)}
                  </button>
                </div>
              {/* Active 11-Hero Battle Squad Bar (appears once >11 heroes are recruited or in Dev Mode) */}
              {recruitedHeroes.length > 11 && (
                <section
                  style={{
                    background: 'rgba(15, 23, 42, 0.85)',
                    border: '1.5px solid rgba(250, 204, 21, 0.45)',
                    borderRadius: 12,
                    padding: '12px 14px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      marginBottom: 10,
                    }}
                  >
                    <strong style={{ color: '#fde047', fontSize: '0.95rem' }}>
                      🛡{' '}
                      {locale === 'es'
                        ? `Escuadrón Activo (${activeLineup.length} / 11)`
                        : locale === 'pt'
                          ? `Esquadrão Ativo (${activeLineup.length} / 11)`
                          : `Active Battle Squad (${activeLineup.length} / 11)`}
                    </strong>
                    <span className="muted small">
                      {locale === 'es'
                        ? 'Haz clic en cualquier héroe para activar o enviar a la banca • ★ Kaelen siempre lidera'
                        : locale === 'pt'
                          ? 'Clique em qualquer herói para ativar ou pôr no banco • ★ Kaelen sempre lidera'
                          : 'Click any hero to swap Active / Bench • ★ Kaelen always leads'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {recruitedHeroes.map((hid) => {
                      const b = CHRONICLES_HERO_BOOKS[hid];
                      const m = progress.roster[hid];
                      const isActive = b.isLeader || activeLineup.includes(hid);
                      return (
                        <button
                          key={hid}
                          onClick={() => !b.isLeader && toggleLineupHero(hid)}
                          disabled={Boolean(b.isLeader)}
                          title={`${b.name} (Lv.${m.level}) — ${isActive ? 'Active' : 'Bench'}`}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '4px 9px 4px 5px',
                            borderRadius: 999,
                            border: isActive
                              ? '1.5px solid #facc15'
                              : '1px solid rgba(148, 163, 184, 0.3)',
                            background: isActive
                              ? 'rgba(250, 204, 21, 0.16)'
                              : 'rgba(15, 23, 42, 0.7)',
                            color: isActive ? '#fef08a' : '#94a3b8',
                            opacity: isActive ? 1 : 0.65,
                            cursor: b.isLeader ? 'default' : 'pointer',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                          }}
                        >
                          <img
                            src={b.portraitUrl}
                            alt={b.name}
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              objectFit: 'cover',
                              border: `1.5px solid ${b.accentColor}`,
                            }}
                          />
                          <span>
                            {b.isLeader ? '★ ' : isActive ? '✓ ' : ''}
                            {b.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 5-Act / 25-Battle Chronicle Selector */}
              <section>
                {/* Book I / II / III Trilogy Selector */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                  {CHRONICLES_BOOKS.map((bm) => {
                    const bookBattles = CHRONICLES_BATTLES.filter((b) => (b.book ?? 1) === bm.book);
                    const bookCleared = bookBattles.filter((b) =>
                      progress.clearedBattleIds.includes(b.id)
                    ).length;
                    const bookUnlocked =
                      devMode ||
                      !bm.unlockAfterBattleId ||
                      progress.clearedBattleIds.includes(bm.unlockAfterBattleId);
                    return (
                      <button
                        key={bm.book}
                        className={`btn ${selectedBook === bm.book ? 'gold' : 'ghost'}`}
                        disabled={!bookUnlocked}
                        style={{
                          padding: '8px 14px',
                          fontSize: '0.88rem',
                          opacity: bookUnlocked ? 1 : 0.55,
                        }}
                        onClick={() => {
                          setSelectedBook(bm.book);
                          const firstAct = CHRONICLES_ACTS.find((a) => a.book === bm.book)?.act ?? 1;
                          setSelectedAct(firstAct);
                        }}
                      >
                        {bookUnlocked ? '📖 ' : '🔒 '}
                        {bm.roman}: {bm.title} ({bookCleared}/{bookBattles.length})
                      </button>
                    );
                  })}
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    marginBottom: 12,
                  }}
                >
                  <h2 style={{ margin: 0, color: '#fde047' }}>
                    ⚔ {t('chronicles.selectBattle', { count: CHRONICLES_BATTLES.length })}
                  </h2>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {CHRONICLES_ACTS.filter((a) => a.book === selectedBook).map((rawActMeta) => {
                      const actMeta = getLocalizedChroniclesAct(rawActMeta, locale);
                      const actBattles = CHRONICLES_BATTLES.filter((b) => b.act === actMeta.act);
                      const actCleared = actBattles.filter((b) =>
                        progress.clearedBattleIds.includes(b.id)
                      ).length;
                      return (
                        <button
                          key={actMeta.act}
                          className={`btn ${selectedAct === actMeta.act ? 'gold' : 'ghost'}`}
                          style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                          onClick={() => setSelectedAct(actMeta.act)}
                        >
                          {actMeta.roman} ({actCleared}/{actBattles.length})
                        </button>
                      );
                    })}
                  </div>
                </div>
                {(() => {
                  const actInfo = getLocalizedChroniclesAct(
                    CHRONICLES_ACTS.find((a) => a.act === selectedAct)!,
                    locale
                  );
                  const actBattles = CHRONICLES_BATTLES.filter((b) => b.act === selectedAct);
                  return (
                    <>
                      <p className="muted small" style={{ margin: '0 0 8px 0' }}>
                        <strong style={{ color: '#e2e8f0' }}>
                          {actInfo.roman}: {actInfo.title}
                        </strong>{' '}
                        — {actInfo.subtitle}
                      </p>
                      {getActGoal(selectedAct, locale) && (
                        <p
                          style={{
                            margin: '0 0 12px 0',
                            padding: '8px 12px',
                            borderRadius: 8,
                            border: '1px solid rgba(250, 204, 21, 0.45)',
                            background: 'rgba(120, 53, 15, 0.45)',
                            color: '#fef3c7',
                            fontSize: '0.88rem',
                          }}
                        >
                          {getActGoal(selectedAct, locale)}
                        </p>
                      )}
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                          gap: 14,
                        }}
                      >
                        {actBattles.map((rawB) => {
                          const b = getLocalizedChroniclesBattle(rawB, locale);
                          const globalIdx = CHRONICLES_BATTLES.findIndex((x) => x.id === b.id);
                          const cleared = progress.clearedBattleIds.includes(b.id);
                          const unlocked =
                            devMode ||
                            globalIdx === 0 ||
                            progress.clearedBattleIds.includes(
                              CHRONICLES_BATTLES[globalIdx - 1].id
                            );
                          return (
                            <div
                              key={b.id}
                              style={{
                                borderRadius: 12,
                                overflow: 'hidden',
                                border: cleared
                                  ? '2px solid #4ade80'
                                  : unlocked
                                    ? '1.5px solid rgba(250, 204, 21, 0.45)'
                                    : '1px solid rgba(148, 163, 184, 0.25)',
                                background: '#0f172a',
                                opacity: unlocked ? 1 : 0.65,
                                display: 'flex',
                                flexDirection: 'column',
                              }}
                            >
                              <div
                                style={{
                                  height: 112,
                                  backgroundImage: `linear-gradient(to top, #0f172a, rgba(15,23,42,0.2)), url('${b.backdropUrl}')`,
                                  backgroundSize: 'cover',
                                  backgroundPosition: 'center',
                                  padding: 12,
                                  display: 'flex',
                                  alignItems: 'flex-end',
                                  justifyContent: 'space-between',
                                }}
                              >
                                <strong style={{ fontSize: '1.02rem' }}>{b.title}</strong>
                                {cleared && (
                                  <span
                                    style={{
                                      background: '#166534',
                                      color: '#bbf7d0',
                                      padding: '2px 8px',
                                      borderRadius: 999,
                                      fontSize: '0.75rem',
                                      fontWeight: 700,
                                    }}
                                  >
                                    ✓ {t('chronicles.clearedBadge')}
                                  </span>
                                )}
                              </div>
                              <div
                                style={{
                                  padding: 14,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 8,
                                  flex: 1,
                                }}
                              >
                                <p className="muted small" style={{ margin: 0 }}>
                                  {t('chronicles.deployUpTo', {
                                    subtitle: b.subtitle,
                                    max: b.maxPartySize,
                                  })}
                                </p>
                                <div
                                  style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 6,
                                    fontSize: '0.72rem',
                                    color: '#cbd5e1',
                                  }}
                                >
                                  <span
                                    style={{
                                      padding: '2px 7px',
                                      borderRadius: 6,
                                      background: 'rgba(148,163,184,0.16)',
                                    }}
                                  >
                                    {b.objective === 'boss'
                                      ? `👑 ${t('chronicles.objBoss')}`
                                      : b.objective === 'survive'
                                        ? `🛡 ${t('chronicles.objSurvive', { n: b.surviveRounds ?? 5 })}`
                                        : b.objective === 'seize'
                                          ? `⚑ ${t('chronicles.objSeize')}`
                                          : `⚔ ${t('chronicles.objRout')}`}
                                  </span>
                                  <span
                                    style={{
                                      padding: '2px 7px',
                                      borderRadius: 6,
                                      background: 'rgba(250,204,21,0.14)',
                                      color: '#fde68a',
                                    }}
                                  >
                                    {t('chronicles.recLevel', {
                                      rec: b.recommendedLevel,
                                      cap: b.softCapLevel >= 90 ? '∞' : b.softCapLevel,
                                    })}
                                  </span>
                                </div>
                                {(() => {
                                  const blockingQuest = !devMode
                                    ? getBlockingTrilogyQuestForBattle(b.number, progress)
                                    : null;
                                  if (unlocked && blockingQuest) {
                                    const targetTown = ALL_TRILOGY_TOWNS[blockingQuest.townId];
                                    const heroName = CHRONICLES_HERO_BOOKS[blockingQuest.heroId].name;
                                    return (
                                      <button
                                        className="btn gold"
                                        style={{ marginTop: 'auto' }}
                                        onClick={() => {
                                          setExplorationLocation(
                                            blockingQuest.townId,
                                            targetTown.overworldPos
                                          );
                                          setOverworldBook(targetTown.book);
                                          setCampTab('town');
                                        }}
                                      >
                                        ❗{' '}
                                        {pickLoc(
                                          {
                                            en: `Find ${heroName} in ${targetTown.name.en}`,
                                            es: `Busca a ${heroName} en ${targetTown.name.es}`,
                                            pt: `Encontre ${heroName} em ${targetTown.name.pt}`,
                                          },
                                          locale
                                        )}
                                      </button>
                                    );
                                  }
                                  return (
                                    <button
                                      className={`btn ${unlocked ? 'gold' : 'ghost'}`}
                                      style={{ marginTop: 'auto' }}
                                      disabled={!unlocked}
                                      onClick={() => startBattle(b.id)}
                                    >
                                      {unlocked
                                        ? `⚔ ${t('chronicles.deploySquad')}`
                                        : `🔒 ${t('chronicles.lockedBattle', { n: b.number - 1 })}`}
                                    </button>
                                  );
                                })()}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </section>

              {/* Recruited Hero Character Books (Spoiler-Free) */}
              <section>
                <h2 style={{ marginBottom: 10, color: '#fde047' }}>
                  📖 {t('chronicles.rosterTitle', { count: recruitedHeroes.length })}
                </h2>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
                    gap: 12,
                  }}
                >
                  {recruitedHeroes.map((hid) => {
                    const book = CHRONICLES_HERO_BOOKS[hid];
                    const heroMeta = getLocalizedChroniclesHeroMeta(hid, book, locale);
                    const m = progress.roster[hid];
                    const tier = getHeroPromotionTier(m);
                    const skills = getUnlockedSkillsForHero(hid, m.level, m.promoted, tier);
                    const isDeployed = book.isLeader || activeLineup.includes(hid);
                    return (
                      <div
                        key={hid}
                        style={{
                          background: '#0f172a',
                          border: book.isLeader
                            ? '2px solid #facc15'
                            : '1px solid rgba(148,163,184,0.25)',
                          borderRadius: 12,
                          padding: 12,
                          display: 'flex',
                          gap: 12,
                        }}
                      >
                        <img
                          src={book.portraitUrl}
                          alt={book.name}
                          style={{
                            width: 72,
                            height: 72,
                            objectFit: 'cover',
                            borderRadius: 10,
                            border: `2px solid ${book.accentColor}`,
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong>
                              {book.isLeader ? '★ ' : ''}
                              {book.name}
                            </strong>
                            <span style={{ fontSize: '0.78rem', color: '#fde047', fontWeight: 700 }}>
                              Lv.{m.level} {tier >= 2 ? getHeroClassName(book, m) : m.promoted ? heroMeta.promotedClass : heroMeta.baseClass}
                            </span>
                          </div>
                          <div className="muted small" style={{ marginTop: 2 }}>
                            {heroMeta.roleSummary}
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: 8,
                              fontSize: '0.76rem',
                              marginTop: 6,
                              color: '#cbd5e1',
                            }}
                          >
                            <span>HP {m.maxHp}</span>
                            <span>MP {m.maxMp}</span>
                            <span>ATK {m.atk}</span>
                            <span>DEF {m.def}</span>
                            <span>AGI {m.agi}</span>
                            <span>MOV {m.mov}</span>
                          </div>
                          <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {skills.map((sid) => {
                              const sk = CHRONICLES_SKILLS[sid];
                              const locSk = sk ? getLocalizedChroniclesSkill(sk, locale) : null;
                              return (
                                <span
                                  key={sid}
                                  style={{
                                    fontSize: '0.72rem',
                                    padding: '2px 7px',
                                    borderRadius: 6,
                                    background: 'rgba(59, 130, 246, 0.18)',
                                    border: '1px solid rgba(96, 165, 250, 0.4)',
                                    color: '#bfdbfe',
                                  }}
                                >
                                  {locSk?.name}
                                </span>
                              );
                            })}
                          </div>
                          <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                            <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                              {t('chronicles.joinsBattle', { xp: m.xp, n: book.joinsAtBattle })}
                            </span>
                            {recruitedHeroes.length > 11 && !book.isLeader && (
                              <button
                                className={`btn ${isDeployed ? 'gold' : 'ghost'}`}
                                style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                                onClick={() => toggleLineupHero(hid)}
                              >
                                {isDeployed ? '⚔ Active' : 'Bench'}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
              </div>
            </div>
          )}

          {campTab === 'sanctuary' && (
            <div
              className="modal-backdrop"
              style={{ zIndex: 82, padding: 16 }}
              onClick={(e) => {
                if (e.target === e.currentTarget) setCampTab('town');
              }}
            >
              <section
                style={{
                  width: 'min(780px, 94vw)',
                  maxHeight: '86dvh',
                  overflowY: 'auto',
                  background: 'linear-gradient(165deg, #111827 0%, #070c18 100%)',
                  border: '2px solid rgba(250, 204, 21, 0.5)',
                  borderRadius: 16,
                  padding: '18px 20px',
                  boxShadow: '0 24px 64px rgba(0, 0, 0, 0.85)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <h2 style={{ color: '#fde047', margin: 0 }}>⛪ {t('chronicles.sanctuaryTitle')}</h2>
                  <button className="btn ghost" onClick={() => setCampTab('town')}>
                    ✕ {pickLoc({ en: 'Return to Town', es: 'Volver al Pueblo', pt: 'Voltar à Vila' }, locale)}
                  </button>
                </div>
                <p className="muted">{t('chronicles.sanctuaryDesc')}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
                {recruitedHeroes.map((hid) => {
                  const book = CHRONICLES_HERO_BOOKS[hid];
                  const heroMeta = getLocalizedChroniclesHeroMeta(hid, book, locale);
                  const m = progress.roster[hid];
                  const req = getNextPromotionRequirement(m);
                  const ready = canPromoteChroniclesHero(m);
                  const curClass = getHeroClassName(book, m);
                  const nextClass =
                    req?.nextTier === 1
                      ? heroMeta.promotedClass
                      : req?.nextTier === 2
                        ? (book.ascendedClass ?? heroMeta.promotedClass)
                        : (book.paragonClass ?? book.ascendedClass ?? heroMeta.promotedClass);
                  return (
                    <div
                      key={hid}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        background: '#0f172a',
                        borderRadius: 10,
                        border: ready ? '1.5px solid #facc15' : '1px solid rgba(148,163,184,0.2)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img
                          src={book.portraitUrl}
                          alt={book.name}
                          style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }}
                        />
                        <div>
                          <strong>{book.name}</strong>{' '}
                          <span className="muted small">
                            Lv.{m.level}{' '}
                            {req ? `${curClass} → ${nextClass}` : `★★★ ${curClass}`}
                          </span>
                        </div>
                      </div>
                      {!req ? (
                        <span style={{ color: '#4ade80', fontWeight: 700 }}>
                          ★★★ Paragon Max
                        </span>
                      ) : (
                        <button
                          className={`btn ${ready ? 'gold' : 'ghost'}`}
                          disabled={!ready}
                          onClick={() => promoteHero(hid)}
                        >
                          {ready
                            ? `✨ ${req.label} → ${nextClass}`
                            : `Lv.${m.level} / ${req.requiredLevel}`}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              </section>
            </div>
          )}

          {campTab === 'campfire' && (
            <div
              className="modal-backdrop"
              style={{ zIndex: 82, padding: 16 }}
              onClick={(e) => {
                if (e.target === e.currentTarget) setCampTab('town');
              }}
            >
              <section
                style={{
                  width: 'min(840px, 94vw)',
                  maxHeight: '86dvh',
                  overflowY: 'auto',
                  background: 'linear-gradient(165deg, #111827 0%, #070c18 100%)',
                  border: '2px solid rgba(250, 204, 21, 0.5)',
                  borderRadius: 16,
                  padding: '18px 20px',
                  boxShadow: '0 24px 64px rgba(0, 0, 0, 0.85)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                    <h2 style={{ color: '#fde047', margin: 0 }}>
                      🔥 {t('chronicles.campfireBanterTitle')}
                    </h2>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className="btn ghost"
                        onClick={() => {
                          setPrologueStage('peaceful');
                          setPrologueTalked([]);
                          setPendingAlarmAfterChat(false);
                          setCampTab('town');
                          setCampfireQueue(getPrologueOpeningLines(locale));
                        }}
                      >
                        ▶ {t('chronicles.replayPrologue')}
                      </button>
                      <button className="btn ghost" onClick={() => setCampTab('town')}>
                        ✕ {pickLoc({ en: 'Return to Town', es: 'Volver al Pueblo', pt: 'Voltar à Vila' }, locale)}
                      </button>
                    </div>
                  </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                    gap: 10,
                  }}
                >
                  {CHRONICLES_CAMPFIRE_SCENES.map((rawScene) => {
                    const scene = getLocalizedChroniclesCampfire(rawScene, locale);
                    const unlocked = progress.clearedBattleIds.length >= scene.unlockAfterBattle;
                    return (
                      <div
                        key={scene.id}
                        className="panel"
                        style={{
                          padding: 12,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                          opacity: unlocked ? 1 : 0.6,
                        }}
                      >
                        <strong style={{ color: unlocked ? '#fde047' : '#94a3b8' }}>
                          {unlocked ? scene.title : '🔒 ???'}
                        </strong>
                        {unlocked && (
                          <div style={{ display: 'flex', gap: 6 }}>
                            {scene.lines.slice(0, 2).map((ln, idx) => (
                              <img
                                key={idx}
                                src={ln.portraitUrl}
                                alt={ln.speaker}
                                style={{
                                  width: 34,
                                  height: 34,
                                  borderRadius: 6,
                                  objectFit: 'cover',
                                  border: '1px solid rgba(250, 204, 21, 0.4)',
                                }}
                              />
                            ))}
                          </div>
                        )}
                        <button
                          className={`btn ${unlocked ? 'gold' : 'ghost'}`}
                          disabled={!unlocked}
                          onClick={() => setCampfireQueue([...scene.lines])}
                        >
                          {unlocked
                            ? `💬 ${t('chronicles.watchScene')}`
                            : `🔒 ${t('chronicles.lockedScene', { n: scene.unlockAfterBattle })}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 style={{ color: '#fde047', marginBottom: 10 }}>
                  📜 {t('chronicles.campfireRulesTitle')}
                </h2>
                <div className="panel" style={{ padding: 16 }}>
                  <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <li>
                      <strong>{t('chronicles.rule1Title')}</strong> {t('chronicles.rule1Body')}
                    </li>
                    <li>
                      <strong>{t('chronicles.rule2Title')}</strong> {t('chronicles.rule2Body')}
                    </li>
                    <li>
                      <strong>{t('chronicles.rule3Title')}</strong> {t('chronicles.rule3Body')}
                    </li>
                    <li>
                      <strong>{t('chronicles.rule4Title')}</strong> {t('chronicles.rule4Body')}
                    </li>
                    <li>
                      <strong>{t('chronicles.rule5Title')}</strong> {t('chronicles.rule5Body')}
                    </li>
                  </ul>
                </div>
              </div>
              </section>
            </div>
          )}
        </main>

        {/* Campfire Banter / Prologue Dialogue Overlay */}
        {campfireQueue[0] && (
          <div
            className="modal-backdrop"
            style={{ zIndex: 90, alignItems: 'flex-end', paddingBottom: 36 }}
            onClick={() => {
              const remaining = campfireQueue.slice(1);
              setCampfireQueue(remaining);
              if (remaining.length === 0 && pendingAlarmAfterChat) {
                setPendingAlarmAfterChat(false);
                triggerPrologueAlarm();
              }
            }}
          >
            <div
              style={{
                width: 'min(760px, 92vw)',
                background: '#0f172a',
                border: '2px solid #facc15',
                borderRadius: 14,
                padding: 16,
                display: 'flex',
                gap: 16,
                alignItems: 'center',
                cursor: 'pointer',
              }}
            >
              <img
                src={campfireQueue[0].portraitUrl}
                alt={campfireQueue[0].speaker}
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: 10,
                  objectFit: 'cover',
                  border: '2px solid #fde047',
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1 }}>
                <strong style={{ color: '#fde047', fontSize: '1rem' }}>
                  {campfireQueue[0].speaker}
                </strong>
                <p style={{ margin: '6px 0 0 0', lineHeight: 1.45 }}>{campfireQueue[0].text}</p>
                <div className="muted small" style={{ marginTop: 8, textAlign: 'right' }}>
                  {t('chronicles.clickContinue')}
                </div>
              </div>
            </div>
          </div>
        )}
        {confirmLeaveOpen && (
        <div className="modal-backdrop" style={{ zIndex: 96 }}>
          <div className="modal-card" style={{ maxWidth: 420 }}>
            <div className="modal-body" style={{ textAlign: 'center', padding: 24 }}>
              <h2 style={{ margin: '0 0 8px 0', color: '#fde047' }}>
                ⛺{' '}
                {locale === 'es'
                  ? '¿Regresar al Campamento?'
                  : locale === 'pt'
                    ? 'Retornar ao Acampamento?'
                    : 'Return to Camp?'}
              </h2>
              <p className="muted" style={{ margin: '0 0 18px 0' }}>
                {locale === 'es'
                  ? 'Saldrás de la batalla actual. ¡No te preocupes — conservarás el 100% de toda la EXP y subidas de nivel ganadas en este combate!'
                  : locale === 'pt'
                    ? 'Você sairá da batalha atual. Não se preocupe — você manterá 100% de toda a XP e níveis ganhos neste combate!'
                    : 'Leave the current battle and return to Camp? Don’t worry — you keep 100% of all XP and Level-Ups earned so far!'}
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn ghost" onClick={() => setConfirmLeaveOpen(false)}>
                  {locale === 'es'
                    ? 'Seguir en Batalla'
                    : locale === 'pt'
                      ? 'Ficar na Batalha'
                      : 'Stay in Battle'}
                </button>
                <button
                  className="btn gold"
                  onClick={() => {
                    setConfirmLeaveOpen(false);
                    returnToCamp();
                  }}
                >
                  ⛺ {t('chronicles.returnToCamp')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {settingsOpen && (
          <SettingsModal
            bgmOn={bgmOn}
            onToggleBgm={toggleBgm}
            onClose={() => setSettingsOpen(false)}
          />
        )}
      </div>
    );
  }

  // ============================
  // 2. TACTICAL RPG BATTLE VIEW
  // ============================
  const activeUnit = liveActiveUnit;
  const inspectedUnit = hoveredCoord
    ? battle.units.find((u) => u.hp > 0 && u.x === hoveredCoord.x && u.y === hoveredCoord.y)
    : activeUnit;
  const inspectedTile = hoveredCoord
    ? battle.tiles[hoveredCoord.y]?.[hoveredCoord.x]
    : activeUnit
      ? battle.tiles[activeUnit.y]?.[activeUnit.x]
      : null;

  const queueUnits = battle.turnQueue
    .slice(0, 8)
    .map((id) => battle.units.find((u) => u.id === id && u.hp > 0))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));

  const currentDialogue = dialogueQueue[0] ?? null;

  // Live pre-attack Combat Forecast when hovering an enemy in weapon or offensive-skill range
  const forecastOrigin =
    activeUnit && activeUnit.faction === 'party'
      ? (stagedMove ?? { x: activeUnit.x, y: activeUnit.y })
      : null;
  const hoveredEnemy =
    hoveredCoord && activeUnit && activeUnit.faction === 'party'
      ? battle.units.find(
          (u) => u.hp > 0 && u.faction === 'enemy' && u.x === hoveredCoord.x && u.y === hoveredCoord.y
        ) ?? null
      : null;
  const liveForecast = (() => {
    if (!activeUnit || !forecastOrigin || !hoveredEnemy) return null;
    const dist = chroniclesManhattan(forecastOrigin, hoveredEnemy);
    if (actionMode === 'skill' && selectedSkillId) {
      const sk = CHRONICLES_SKILLS[selectedSkillId];
      if (!sk || sk.targetKind !== 'enemy' || dist < sk.minRange || dist > sk.maxRange) return null;
      return {
        label: sk.name,
        target: hoveredEnemy,
        data: computeChroniclesForecast(battle, activeUnit, forecastOrigin, hoveredEnemy, selectedSkillId),
      };
    }
    if (dist < activeUnit.minRange || dist > activeUnit.maxRange) return null;
    return {
      label: t('common.attack'),
      target: hoveredEnemy,
      data: computeChroniclesForecast(battle, activeUnit, forecastOrigin, hoveredEnemy, null),
    };
  })();

  return (
    <div
      className="app-shell"
      style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: '#070c18',
        color: '#f8fafc',
        overflow: 'hidden',
      }}
    >
      {/* Top Bar + Live AGI Initiative Strip */}
      <header className="top-bar chronicles-top-bar" style={{ gap: 12, padding: '8px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            className="btn ghost"
            onClick={() => {
              if (battle.status === 'active') {
                setConfirmLeaveOpen(true);
              } else {
                returnToCamp();
              }
            }}
          >
            ← {t('chronicles.campBtn')}
          </button>
          <div>
            <strong style={{ fontSize: '0.95rem', color: '#fde047' }}>
              {activeBattleDef
                ? getLocalizedChroniclesBattle(activeBattleDef, locale).title
                : battle.title}
            </strong>
            <div className="muted small">
              {t('chronicles.roundLabel', { round: battle.round })} •{' '}
              {activeUnit
                ? `${activeUnit.name} (${activeUnit.faction === 'party' ? t('battle.yourTurn') : t('battle.enemyTurn')})`
                : battle.status.toUpperCase()}
            </div>
          </div>
        </div>

        {/* AGI Turn Order Portrait Strip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflowX: 'auto' }}>
          <span className="muted small" style={{ marginRight: 4 }}>
            {t('chronicles.agiOrder')}
          </span>
          {queueUnits.map((u, idx) => (
            <div
              key={u.id}
              title={`${u.name} (AGI ${u.agi}, HP ${u.hp}/${u.maxHp})`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '2px 7px 2px 3px',
                borderRadius: 999,
                background: idx === 0 ? 'rgba(250, 204, 21, 0.22)' : 'rgba(15, 23, 42, 0.85)',
                border:
                  idx === 0
                    ? '1.5px solid #facc15'
                    : u.faction === 'party'
                      ? '1px solid rgba(96, 165, 250, 0.5)'
                      : '1px solid rgba(248, 113, 113, 0.5)',
                flexShrink: 0,
              }}
            >
              <img
                src={u.portraitUrl}
                alt={u.name}
                style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }}
              />
              <span style={{ fontSize: '0.74rem', fontWeight: idx === 0 ? 800 : 600 }}>
                {u.name.split(' ')[0]}
              </span>
            </div>
          ))}
          {devMode && battle.status === 'active' && (
            <button
              className="btn gold"
              onClick={devWinBattle}
              title="Dev Mode: Trigger Instant Victory"
              style={{ marginLeft: 4, flexShrink: 0, padding: '4px 10px', fontSize: '0.76rem' }}
            >
              🛠 Dev Win
            </button>
          )}
          <button
            className="btn ghost"
            onClick={() => setSettingsOpen(true)}
            title="Settings"
            aria-label="Settings"
            style={{ marginLeft: 4, flexShrink: 0 }}
          >
            ⚙
          </button>
        </div>
      </header>

      {/* Main Battle Stage + Right Action Sidebar (stacks cleanly on mobile!) */}
      <main className="chronicles-battle-main">
        <section
          ref={stageScrollRef}
          className="chronicles-battle-stage"
          style={{
            display: 'flex',
            alignItems: 'safe center',
            justifyContent: 'safe center',
            background: '#0b1222',
            borderRadius: 12,
            padding: 14,
            overflow: 'auto',
            position: 'relative',
          }}
        >
          <ChroniclesMapCanvas
            battle={battle}
            stagedMove={stagedMove}
            moveAnim={moveAnim}
            enemyTelegraph={enemyTelegraph}
            actionMode={actionMode}
            selectedSkillId={selectedSkillId}
            hoveredCoord={hoveredCoord}
            onHoverCoord={setHoveredCoord}
            onClickTile={clickTile}
          />
        </section>

        {/* Right Tactical Sidebar */}
        <aside
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            overflowY: 'auto',
            paddingRight: 2,
          }}
        >
          {/* Classic Shining Force Action Menu */}
          <div className="panel" style={{ padding: 12 }}>
            <h3 style={{ margin: '0 0 8px 0', color: '#fde047', fontSize: '0.95rem' }}>
              {activeUnit && activeUnit.faction === 'party'
                ? `${activeUnit.name} (Lv.${activeUnit.level})`
                : enemyBusy
                  ? t('chronicles.enemyActing')
                  : t('chronicles.battleActions')}
            </h3>

            {activeUnit && activeUnit.faction === 'party' && battle.status === 'active' && (
              <>
                {(actionMode === 'move' || actionMode === 'menu') && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <p className="muted small" style={{ margin: 0 }}>
                      {stagedMove ? t('chronicles.stagedHint') : t('chronicles.readyHint')}
                    </p>

                    {/* Pinned Top Command Bar (Attack | Wait | Reset — ALWAYS in the exact same position!) */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr auto',
                        gap: 6,
                      }}
                    >
                      <button
                        className="btn gold"
                        style={{ padding: '8px 6px', fontSize: '0.84rem' }}
                        onClick={chooseAttackMode}
                        title={t('chronicles.attackRange', {
                          min: activeUnit.minRange,
                          max: activeUnit.maxRange,
                        })}
                      >
                        ⚔ {t('common.attack')} ({activeUnit.minRange}–{activeUnit.maxRange})
                      </button>
                      <button
                        className="btn ghost"
                        style={{ padding: '8px 6px', fontSize: '0.84rem' }}
                        onClick={chooseWait}
                      >
                        🛡 {t('chronicles.waitBtn')}
                      </button>
                      <button
                        className="btn ghost"
                        style={{
                          padding: '8px 10px',
                          fontSize: '0.84rem',
                          opacity: stagedMove ? 1 : 0.38,
                        }}
                        disabled={!stagedMove}
                        onClick={cancelAction}
                        title={t('chronicles.resetMove')}
                        aria-label={t('chronicles.resetMove')}
                      >
                        ↩
                      </button>
                    </div>

                    {/* Compact 2-Column Skills / Spells Tray */}
                    {activeUnit.skills.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '0.73rem',
                            color: '#94a3b8',
                            fontWeight: 700,
                            paddingTop: 2,
                            borderTop: '1px solid rgba(148, 163, 184, 0.18)',
                          }}
                        >
                          <span>✨ Skills</span>
                          <span style={{ color: '#93c5fd' }}>
                            MP {activeUnit.mp}/{activeUnit.maxMp}
                          </span>
                        </div>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                            gap: 5,
                          }}
                        >
                          {activeUnit.skills.map((sid) => {
                            const rawSk = CHRONICLES_SKILLS[sid];
                            if (!rawSk) return null;
                            const sk = getLocalizedChroniclesSkill(rawSk, locale);
                            const canAfford = activeUnit.mp >= sk.mpCost;
                            return (
                              <button
                                key={sid}
                                className="btn ghost"
                                disabled={!canAfford}
                                onClick={() => chooseSkillMode(sid)}
                                title={sk.description}
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'flex-start',
                                  gap: 2,
                                  padding: '6px 8px',
                                  fontSize: '0.76rem',
                                  textAlign: 'left',
                                }}
                              >
                                <span
                                  style={{
                                    fontWeight: 700,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    width: '100%',
                                  }}
                                >
                                  {sk.name}
                                  {sk.area !== 'single' ? (sk.area === 'cross' ? ' +' : ' ◇') : ''}
                                </span>
                                <small style={{ color: canAfford ? '#93c5fd' : '#64748b' }}>
                                  {sk.mpCost} MP
                                </small>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {actionMode === 'attack' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <p className="muted small" style={{ margin: 0 }}>
                      {t('chronicles.attackPickHint')}
                    </p>
                    <button className="btn ghost" onClick={cancelAction}>
                      ↩ {t('chronicles.backToMenu')}
                    </button>
                  </div>
                )}

                {actionMode === 'skill' && selectedSkillId && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(() => {
                      const rawSk = CHRONICLES_SKILLS[selectedSkillId];
                      const sk = rawSk ? getLocalizedChroniclesSkill(rawSk, locale) : null;
                      return (
                        <>
                          <strong style={{ color: '#c084fc' }}>✨ {sk?.name}</strong>
                          <p className="muted small" style={{ margin: 0 }}>
                            {sk?.description} {t('chronicles.skillPickHint')}
                          </p>
                        </>
                      );
                    })()}
                    <button className="btn ghost" onClick={cancelAction}>
                      ↩ {t('chronicles.backToMenu')}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Live Pre-Attack Combat Forecast */}
          {liveForecast && (
            <div
              className="panel"
              style={{
                padding: 12,
                border: '1.5px solid rgba(250, 204, 21, 0.7)',
                background: 'rgba(30, 41, 59, 0.92)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ color: '#fde047', fontSize: '0.86rem' }}>
                  ⚔ {t('chronicles.forecastTitle')} ({liveForecast.label})
                </strong>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  {liveForecast.data.elementalTag === 'weak' && (
                    <span
                      style={{
                        background: '#ca8a04',
                        color: '#fefce8',
                        padding: '1px 7px',
                        borderRadius: 999,
                        fontSize: '0.68rem',
                        fontWeight: 800,
                      }}
                    >
                      ▲ WEAK 1.35×
                    </span>
                  )}
                  {liveForecast.data.elementalTag === 'resist' && (
                    <span
                      style={{
                        background: '#334155',
                        color: '#cbd5e1',
                        padding: '1px 7px',
                        borderRadius: 999,
                        fontSize: '0.68rem',
                        fontWeight: 800,
                      }}
                    >
                      ▼ RESIST 0.75×
                    </span>
                  )}
                  {liveForecast.data.likelyKo && (
                    <span
                      style={{
                        background: '#dc2626',
                        color: '#fff',
                        padding: '1px 7px',
                        borderRadius: 999,
                        fontSize: '0.7rem',
                        fontWeight: 800,
                      }}
                    >
                      {t('chronicles.forecastLethal')}
                    </span>
                  )}
                </div>
              </div>
              <div style={{ fontSize: '0.8rem', marginTop: 6, color: '#e2e8f0' }}>
                {liveForecast.target.name}:{' '}
                <strong>
                  {liveForecast.target.hp} →{' '}
                  {Math.max(0, liveForecast.target.hp - liveForecast.data.expectedDamage)} HP
                </strong>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                  fontSize: '0.75rem',
                  marginTop: 4,
                  color: '#cbd5e1',
                }}
              >
                <span>
                  {t('chronicles.forecastDamage')}: <strong>{liveForecast.data.expectedDamage}</strong>
                </span>
                <span>CRIT {liveForecast.data.critPct}%</span>
                {liveForecast.data.doublePct > 0 && <span>2× {liveForecast.data.doublePct}%</span>}
                {liveForecast.data.counterPct > 0 && (
                  <span style={{ color: '#fca5a5' }}>
                    {t('chronicles.forecastCounter')} {liveForecast.data.counterPct}%
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Unit & Terrain Inspector */}
          {inspectedUnit && (
            <div className="panel" style={{ padding: 12 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <img
                  src={inspectedUnit.portraitUrl}
                  alt={inspectedUnit.name}
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 8,
                    objectFit: 'cover',
                    border: `2px solid ${inspectedUnit.accentColor}`,
                  }}
                />
                <div>
                  <strong>{inspectedUnit.name}</strong>
                  <div className="muted small" style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
                    <span>
                      Lv.{inspectedUnit.level} {inspectedUnit.className}
                    </span>
                    {inspectedUnit.flying && (
                      <span
                        style={{
                          background: 'rgba(56, 189, 248, 0.2)',
                          color: '#bae6fd',
                          border: '1px solid rgba(56, 189, 248, 0.45)',
                          borderRadius: 999,
                          padding: '0px 6px',
                          fontSize: '0.66rem',
                          fontWeight: 700,
                        }}
                      >
                        🪽 Flying
                      </span>
                    )}
                    {inspectedUnit.amphibious && (
                      <span
                        style={{
                          background: 'rgba(20, 184, 166, 0.22)',
                          color: '#99f6e4',
                          border: '1px solid rgba(45, 212, 191, 0.45)',
                          borderRadius: 999,
                          padding: '0px 6px',
                          fontSize: '0.66rem',
                          fontWeight: 700,
                        }}
                      >
                        🌊 Amphibious
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#4ade80' }}>
                    HP {inspectedUnit.hp}/{inspectedUnit.maxHp} • MP {inspectedUnit.mp}/
                    {inspectedUnit.maxMp}
                  </div>
                </div>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 4,
                  marginTop: 8,
                  fontSize: '0.76rem',
                  color: '#cbd5e1',
                }}
              >
                <span>ATK {inspectedUnit.atk}</span>
                <span>DEF {inspectedUnit.def}</span>
                <span>AGI {inspectedUnit.agi}</span>
                <span>MOV {inspectedUnit.mov}</span>
              </div>
              {inspectedUnit.faction === 'party' && (
                <div className="muted small" style={{ marginTop: 4 }}>
                  XP: {inspectedUnit.xp}/100
                </div>
              )}
              {(() => {
                const aff = getUnitElementalAffinity(inspectedUnit);
                if (aff.weak.length === 0 && aff.resist.length === 0) return null;
                const elemBadge = (el: string) =>
                  el === 'fire'
                    ? '🔥Fire'
                    : el === 'ice'
                      ? '❄️Ice'
                      : el === 'lightning'
                        ? '⚡Bolt'
                        : el === 'wind'
                          ? '🌪Wind'
                          : el === 'holy'
                            ? '✦Holy'
                            : el;
                return (
                  <div
                    style={{
                      marginTop: 6,
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 6,
                      fontSize: '0.72rem',
                    }}
                  >
                    {aff.weak.length > 0 && (
                      <span style={{ color: '#fde047', fontWeight: 700 }}>
                        Weak: {aff.weak.map(elemBadge).join(' ')}
                      </span>
                    )}
                    {aff.resist.length > 0 && (
                      <span style={{ color: '#93c5fd', fontWeight: 600 }}>
                        Resist: {aff.resist.map(elemBadge).join(' ')}
                      </span>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {inspectedTile && (
            <div className="panel" style={{ padding: 10 }}>
              {(() => {
                const locTerrain = getLocalizedChroniclesTerrain(
                  inspectedTile.terrain,
                  CHRONICLES_TERRAIN_INFO[inspectedTile.terrain],
                  locale
                );
                return (
                  <>
                    <strong>{locTerrain.name}</strong>
                    <p className="muted small" style={{ margin: '4px 0 0 0' }}>
                      {locTerrain.description}
                    </p>
                  </>
                );
              })()}
            </div>
          )}

          {/* Compact Battle Log */}
          <div className="panel" style={{ padding: 10, flex: 1, minHeight: 110 }}>
            <strong style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
              {t('chronicles.logTitle')}
            </strong>
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: '6px 0 0 0',
                fontSize: '0.76rem',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                color: '#cbd5e1',
              }}
            >
              {[...battle.log].reverse().slice(0, 7).map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
        </aside>
      </main>

      {/* Story Dialogue Overlay (waits for Cutaway & Level-Up celebrations to finish!) */}
      {currentDialogue && !cutaway && levelUpQueue.length === 0 && (
        <div
          className="modal-backdrop"
          style={{ zIndex: 85, alignItems: 'flex-end', paddingBottom: 36 }}
          onClick={dismissDialogue}
        >
          <div
            style={{
              width: 'min(760px, 92vw)',
              background: '#0f172a',
              border: '2px solid #facc15',
              borderRadius: 14,
              padding: 16,
              display: 'flex',
              gap: 16,
              alignItems: 'center',
              cursor: 'pointer',
            }}
          >
            <img
              src={currentDialogue.portraitUrl}
              alt={currentDialogue.speaker}
              style={{
                width: 84,
                height: 84,
                borderRadius: 10,
                objectFit: 'cover',
                border: '2px solid #fde047',
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1 }}>
              <strong style={{ color: '#fde047', fontSize: '1rem' }}>
                {currentDialogue.speaker}
              </strong>
              <p style={{ margin: '6px 0 0 0', lineHeight: 1.45 }}>
                {getLocalizedChroniclesDialogueText(activeBattleDef, currentDialogue.text, locale)}
              </p>
              <div className="muted small" style={{ marginTop: 8, textAlign: 'right' }}>
                {t('chronicles.clickContinue')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HD-2D Cutaway Combat Stage */}
      {cutaway && <ChroniclesCutawayModal cutaway={cutaway} onDismiss={dismissCutaway} />}

      {/* Dedicated Golden Level-Up Celebration Modal (requires explicit acknowledgement!) */}
      {!cutaway && levelUpQueue[0] && (
        <ChroniclesLevelUpModal
          event={levelUpQueue[0]}
          member={progress.roster[levelUpQueue[0].heroId]}
          remainingCount={levelUpQueue.length}
          onAcknowledge={dismissLevelUp}
        />
      )}

      {/* Animated Victory XP Tally Screen */}
      {battle.status === 'victory' &&
        !cutaway &&
        levelUpQueue.length === 0 &&
        dialogueQueue.length === 0 && (
          <ChroniclesVictoryModal
            battle={battle}
            roster={progress.roster}
            hasVictoryLevelUps={victoryLevelUpQueue.length > 0}
            onProceed={proceedFromVictoryModal}
          />
        )}

      {/* Retreat Summary Modal */}
      {battle.status === 'retreat' &&
        !cutaway &&
        levelUpQueue.length === 0 &&
        dialogueQueue.length === 0 && (
        <div className="modal-backdrop" style={{ zIndex: 88 }}>
          <div className="settings-modal" style={{ maxWidth: 460, textAlign: 'center' }}>
            <div className="settings-header">
              <h2>↩ {t('chronicles.retreatTitle')}</h2>
            </div>
            <div className="settings-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p className="muted">{t('chronicles.retreatDesc')}</p>
              <button className="btn gold" onClick={returnToCamp}>
                ⛺ {t('chronicles.returnToCamp')}
              </button>
            </div>
          </div>
        </div>
      )}
      {confirmLeaveOpen && (
        <div className="modal-backdrop" style={{ zIndex: 96 }}>
          <div className="modal-card" style={{ maxWidth: 420 }}>
            <div className="modal-body" style={{ textAlign: 'center', padding: 24 }}>
              <h2 style={{ margin: '0 0 8px 0', color: '#fde047' }}>
                ⛺{' '}
                {locale === 'es'
                  ? '¿Regresar al Campamento?'
                  : locale === 'pt'
                    ? 'Retornar ao Acampamento?'
                    : 'Return to Camp?'}
              </h2>
              <p className="muted" style={{ margin: '0 0 18px 0' }}>
                {locale === 'es'
                  ? 'Saldrás de la batalla actual. ¡No te preocupes — conservarás el 100% de toda la EXP y subidas de nivel ganadas en este combate!'
                  : locale === 'pt'
                    ? 'Você sairá da batalha atual. Não se preocupe — você manterá 100% de toda a XP e níveis ganhos neste combate!'
                    : 'Leave the current battle and return to Camp? Don’t worry — you keep 100% of all XP and Level-Ups earned so far!'}
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn ghost" onClick={() => setConfirmLeaveOpen(false)}>
                  {locale === 'es'
                    ? 'Seguir en Batalla'
                    : locale === 'pt'
                      ? 'Ficar na Batalha'
                      : 'Stay in Battle'}
                </button>
                <button
                  className="btn gold"
                  onClick={() => {
                    setConfirmLeaveOpen(false);
                    returnToCamp();
                  }}
                >
                  ⛺ {t('chronicles.returnToCamp')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {settingsOpen && (
        <SettingsModal
          bgmOn={bgmOn}
          onToggleBgm={toggleBgm}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
