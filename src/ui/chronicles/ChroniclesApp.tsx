import { useEffect, useState } from 'react';
import { CHRONICLES_BATTLES } from '@/engine/chronicles/battles';
import {
  CHRONICLES_HERO_BOOKS,
  CHRONICLES_HERO_ORDER,
  CHRONICLES_SKILLS,
  CHRONICLES_TERRAIN_INFO,
  getUnlockedSkillsForHero,
} from '@/engine/chronicles/roster';
import type { ChroniclesCoord } from '@/engine/chronicles/types';
import { useChroniclesStore } from '@/store/chroniclesStore';
import { ChroniclesCutawayModal } from '@/ui/chronicles/ChroniclesCutawayModal';
import { ChroniclesMapCanvas } from '@/ui/chronicles/ChroniclesMapCanvas';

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
    dialogueQueue,
    stagedMove,
    moveAnim,
    actionMode,
    selectedSkillId,
    cutaway,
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
    promoteHero,
    returnToCamp,
  } = useChroniclesStore();

  const [hoveredCoord, setHoveredCoord] = useState<ChroniclesCoord | null>(null);

  useEffect(() => {
    loadForProfile(profileId);
  }, [profileId, loadForProfile]);

  // ============================
  // 1. THREE-STATION CAMP HUB
  // ============================
  if (view === 'camp' || !battle) {
    const promotableHeroes = CHRONICLES_HERO_ORDER.filter((hid) => {
      const m = progress.roster[hid];
      return m.level >= 10 && !m.promoted;
    });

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
              ← Title
            </button>
            <h1>⚔ Shining Chronicles</h1>
            <span className="subtitle">
              The Dawnblade Company • {progress.clearedBattleIds.length}/{CHRONICLES_BATTLES.length}{' '}
              Battles Cleared
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className={`btn ${campTab === 'war_tent' ? 'gold' : 'ghost'}`}
              onClick={() => setCampTab('war_tent')}
            >
              ⛺ War Tent &amp; Books
            </button>
            <button
              className={`btn ${campTab === 'sanctuary' ? 'gold' : 'ghost'}`}
              onClick={() => setCampTab('sanctuary')}
            >
              ⛪ Sanctuary{promotableHeroes.length > 0 ? ` (${promotableHeroes.length}!)` : ''}
            </button>
            <button
              className={`btn ${campTab === 'campfire' ? 'gold' : 'ghost'}`}
              onClick={() => setCampTab('campfire')}
            >
              🔥 Campfire
            </button>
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
          {campTab === 'war_tent' && (
            <>
              {/* Vertical-Slice Battle Selector */}
              <section>
                <h2 style={{ marginBottom: 10, color: '#fde047' }}>
                  ⚔ Select Chronicle Battle (Vertical Slice)
                </h2>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                    gap: 14,
                  }}
                >
                  {CHRONICLES_BATTLES.map((b) => {
                    const cleared = progress.clearedBattleIds.includes(b.id);
                    return (
                      <div
                        key={b.id}
                        style={{
                          borderRadius: 12,
                          overflow: 'hidden',
                          border: cleared
                            ? '2px solid #4ade80'
                            : '1.5px solid rgba(250, 204, 21, 0.45)',
                          background: '#0f172a',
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
                          <strong style={{ fontSize: '1.05rem' }}>{b.title}</strong>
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
                              ✓ Cleared
                            </span>
                          )}
                        </div>
                        <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                          <p className="muted small" style={{ margin: 0 }}>
                            {b.subtitle} • Deploy up to {b.maxPartySize} heroes
                          </p>
                          <button
                            className="btn gold"
                            style={{ marginTop: 'auto' }}
                            onClick={() => startBattle(b.id)}
                          >
                            ⚔ Deploy Squad
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* 9-Hero Character Books */}
              <section>
                <h2 style={{ marginBottom: 10, color: '#fde047' }}>
                  📖 The Dawnblade Company — Character Books (9 Heroes)
                </h2>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
                    gap: 12,
                  }}
                >
                  {CHRONICLES_HERO_ORDER.map((hid) => {
                    const book = CHRONICLES_HERO_BOOKS[hid];
                    const m = progress.roster[hid];
                    const skills = getUnlockedSkillsForHero(hid, m.level, m.promoted);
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
                              Lv.{m.level} {m.promoted ? book.promotedClass : book.baseClass}
                            </span>
                          </div>
                          <div className="muted small" style={{ marginTop: 2 }}>
                            {book.roleSummary}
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
                            {skills.map((sid) => (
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
                                {CHRONICLES_SKILLS[sid]?.name}
                              </span>
                            ))}
                          </div>
                          <div style={{ marginTop: 6, fontSize: '0.72rem', color: '#94a3b8' }}>
                            XP: {m.xp}/100 • Joins Battle {book.joinsAtBattle}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {campTab === 'sanctuary' && (
            <section style={{ maxWidth: 760 }}>
              <h2 style={{ color: '#fde047' }}>⛪ Camp Sanctuary — Class Promotion</h2>
              <p className="muted">
                Every battle starts at 100% HP and 100% MP automatically. When any hero reaches{' '}
                <strong>Level 10</strong>, bring them here to promote to their advanced class
                (+6 HP, +4 MP, +3 ATK, +3 DEF, +2 AGI, +1 MOV, and top-tier spells!).
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
                {CHRONICLES_HERO_ORDER.map((hid) => {
                  const book = CHRONICLES_HERO_BOOKS[hid];
                  const m = progress.roster[hid];
                  const ready = m.level >= 10 && !m.promoted;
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
                            Lv.{m.level} {m.promoted ? `★ ${book.promotedClass}` : `${book.baseClass} → ${book.promotedClass}`}
                          </span>
                        </div>
                      </div>
                      {m.promoted ? (
                        <span style={{ color: '#4ade80', fontWeight: 700 }}>★ Promoted</span>
                      ) : (
                        <button
                          className={`btn ${ready ? 'gold' : 'ghost'}`}
                          disabled={!ready}
                          onClick={() => promoteHero(hid)}
                        >
                          {ready ? `✨ Promote to ${book.promotedClass}` : `Reach Lv.10 (Lv.${m.level})`}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {campTab === 'campfire' && (
            <section style={{ maxWidth: 760, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 style={{ color: '#fde047' }}>🔥 Campfire — Chronicles Rules &amp; Squad Notes</h2>
              <div className="panel" style={{ padding: 16 }}>
                <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <li>
                    <strong>Agility Turn Order:</strong> Heroes and enemies act individually from
                    highest AGI to lowest — check the top portrait strip to chain combos!
                  </li>
                  <li>
                    <strong>1 HP = 100% Full Power:</strong> Unlike Classic Mode, wounded heroes
                    never lose attack strength!
                  </li>
                  <li>
                    <strong>Proportional XP (No Last-Hit Homework):</strong> XP scales fairly with
                    the percentage of HP you deal or heal, plus a shared Victory XP pool at battle
                    end.
                  </li>
                  <li>
                    <strong>Zero Inventory Clutter:</strong> Every fight begins at 100% HP &amp; MP.
                    Use Healers, self-recover skills, and glowing <strong>Map Healing Shrines</strong>{' '}
                    (+40% HP &amp; +4 MP on wait) during battle!
                  </li>
                  <li>
                    <strong>Kaelen’s Retreat Rule:</strong> If Kaelen falls or casts{' '}
                    <em>Egress</em>, you return to Camp keeping every point of XP and Level-Up!
                  </li>
                </ul>
              </div>
            </section>
          )}
        </main>
      </div>
    );
  }

  // ============================
  // 2. TACTICAL RPG BATTLE VIEW
  // ============================
  const activeUnit = battle.units.find((u) => u.id === battle.activeUnitId && u.hp > 0) ?? null;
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
      <header className="top-bar" style={{ gap: 12, padding: '8px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn ghost" onClick={returnToCamp}>
            ← Camp
          </button>
          <div>
            <strong style={{ fontSize: '0.95rem', color: '#fde047' }}>{battle.title}</strong>
            <div className="muted small">
              Round {battle.round} •{' '}
              {activeUnit
                ? `${activeUnit.name}’s Turn (${activeUnit.faction === 'party' ? 'Party' : 'Enemy'})`
                : battle.status.toUpperCase()}
            </div>
          </div>
        </div>

        {/* AGI Turn Order Portrait Strip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflowX: 'auto' }}>
          <span className="muted small" style={{ marginRight: 4 }}>
            AGI Order:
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
        </div>
      </header>

      {/* Main Battle Stage + Right Action Sidebar */}
      <main
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: '1fr 310px',
          gap: 14,
          padding: 14,
          minHeight: 0,
        }}
      >
        <section
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#0b1222',
            borderRadius: 12,
            padding: 12,
            overflow: 'auto',
            position: 'relative',
          }}
        >
          <ChroniclesMapCanvas
            battle={battle}
            stagedMove={stagedMove}
            moveAnim={moveAnim}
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
                  ? 'Enemy Acting…'
                  : 'Battle Actions'}
            </h3>

            {activeUnit && activeUnit.faction === 'party' && battle.status === 'active' && (
              <>
                {(actionMode === 'move' || actionMode === 'menu') && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <p className="muted small" style={{ margin: '0 0 4px 0' }}>
                      {stagedMove
                        ? 'Position staged — pick an action or click another blue tile.'
                        : 'Click a blue tile to reposition, click an enemy in range, or act right here:'}
                    </p>
                    <button className="btn gold" onClick={chooseAttackMode}>
                      ⚔ Attack (Range {activeUnit.minRange}–{activeUnit.maxRange})
                    </button>
                    {activeUnit.skills.map((sid) => {
                      const sk = CHRONICLES_SKILLS[sid];
                      if (!sk) return null;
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
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <span>
                            ✨ {sk.name}
                            {sk.area !== 'single' ? ` (${sk.area === 'cross' ? '+' : '◇'})` : ''}
                          </span>
                          <small style={{ color: canAfford ? '#93c5fd' : '#64748b' }}>
                            {sk.mpCost} MP
                          </small>
                        </button>
                      );
                    })}
                    <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                      <button className="btn ghost" style={{ flex: 1 }} onClick={chooseWait}>
                        🛡 Wait
                      </button>
                      {stagedMove && (
                        <button className="btn ghost" style={{ flex: 1 }} onClick={cancelAction}>
                          ↩ Reset Move
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {actionMode === 'attack' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <p className="muted small" style={{ margin: 0 }}>
                      Click a <strong>red highlighted enemy</strong> to strike!
                    </p>
                    <button className="btn ghost" onClick={cancelAction}>
                      ↩ Back to Menu
                    </button>
                  </div>
                )}

                {actionMode === 'skill' && selectedSkillId && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <strong style={{ color: '#c084fc' }}>
                      ✨ {CHRONICLES_SKILLS[selectedSkillId]?.name}
                    </strong>
                    <p className="muted small" style={{ margin: 0 }}>
                      {CHRONICLES_SKILLS[selectedSkillId]?.description} Click a highlighted tile to
                      cast!
                    </p>
                    <button className="btn ghost" onClick={cancelAction}>
                      ↩ Back to Menu
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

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
                  <div className="muted small">
                    Lv.{inspectedUnit.level} {inspectedUnit.className}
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
            </div>
          )}

          {inspectedTile && (
            <div className="panel" style={{ padding: 10 }}>
              <strong>{CHRONICLES_TERRAIN_INFO[inspectedTile.terrain].name}</strong>
              <p className="muted small" style={{ margin: '4px 0 0 0' }}>
                {CHRONICLES_TERRAIN_INFO[inspectedTile.terrain].description}
              </p>
            </div>
          )}

          {/* Compact Battle Log */}
          <div className="panel" style={{ padding: 10, flex: 1, minHeight: 110 }}>
            <strong style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Chronicle Log</strong>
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

      {/* Story Dialogue Overlay */}
      {currentDialogue && !cutaway && (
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
              <p style={{ margin: '6px 0 0 0', lineHeight: 1.45 }}>{currentDialogue.text}</p>
              <div className="muted small" style={{ marginTop: 8, textAlign: 'right' }}>
                Click to continue ▾
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HD-2D Cutaway Combat Stage */}
      {cutaway && <ChroniclesCutawayModal cutaway={cutaway} onDismiss={dismissCutaway} />}

      {/* Victory / Retreat Summary Modal */}
      {battle.status !== 'active' && !cutaway && dialogueQueue.length === 0 && (
        <div className="modal-backdrop" style={{ zIndex: 88 }}>
          <div className="settings-modal" style={{ maxWidth: 460, textAlign: 'center' }}>
            <div className="settings-header">
              <h2>
                {battle.status === 'victory'
                  ? '🏆 Chronicle Victory!'
                  : '↩ Retreated to Camp'}
              </h2>
            </div>
            <div className="settings-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p className="muted">
                {battle.status === 'victory'
                  ? 'Every deployed hero earned +25 Shared Victory XP (and benched allies earned +15 XP)!'
                  : 'Kaelen led a tactical retreat — every point of XP and every Level-Up has been kept!'}
              </p>
              <button className="btn gold" onClick={returnToCamp}>
                ⛺ Return to Camp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
