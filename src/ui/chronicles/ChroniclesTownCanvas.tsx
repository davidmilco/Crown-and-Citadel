import { useEffect, useRef, useState } from 'react';
import { CHRONICLES_HERO_BOOKS, getHeroPromotionTier } from '@/engine/chronicles/roster';
import { DUSTWATER_LIVING_TOWN } from '@/engine/chronicles/dustwaterLivingTown';
import { OBSIDIAN_CAMP_LIVING_TOWN } from '@/engine/chronicles/obsidianCampLivingTown';
import { SNOWDRIFT_LIVING_TOWN } from '@/engine/chronicles/snowdriftLivingTown';
import { STORMPORT_LIVING_TOWN } from '@/engine/chronicles/stormportLivingTown';
import { LIVING_TILE_TOWNS } from '@/engine/chronicles/timbermillLivingTown';
import { ChroniclesLivingTownCanvas } from '@/ui/chronicles/ChroniclesLivingTownCanvas';
import { AVAILABLE_CHRONICLES_SPRITES } from '@/ui/chronicles/chroniclesSprites';

const ALL_LIVING_TOWNS = {
  ...LIVING_TILE_TOWNS,
  stormport: STORMPORT_LIVING_TOWN,
  dustwater: DUSTWATER_LIVING_TOWN,
  snowdrift: SNOWDRIFT_LIVING_TOWN,
  obsidian_camp: OBSIDIAN_CAMP_LIVING_TOWN,
};
import type {
  ChroniclesAct,
  ChroniclesCoord,
  ChroniclesHeroId,
  ChroniclesProgress,
} from '@/engine/chronicles/types';
import {
  findGridWalkPath,
  isTownTileWalkable,
  pickLoc,
  type TownInspectableDef,
  type TownNpcDef,
} from '@/engine/chronicles/worldData';
import {
  getActiveTrilogyQuestInTown,
  getHighestTrilogyClearedNumber,
  getTrilogyObjective,
  type TrilogyRecruitQuestDef,
  type TrilogyTownDef,
} from '@/engine/chronicles/worldDataTrilogy';
import { useI18n, type LanguageId } from '@/i18n';
import { ChroniclesTouchPad } from '@/ui/chronicles/ChroniclesTouchPad';

interface ChroniclesTownCanvasProps {
  act: ChroniclesAct;
  recruitedHeroes: ChroniclesHeroId[];
  promotableCount: number;
  prologueStage?: 'none' | 'peaceful' | 'alarm';
  prologueHint?: string;
  onReachEastGate?: () => void;
  onOpenWarTent: () => void;
  onOpenSanctuary: () => void;
  onOpenCampfire: () => void;
  onTalkToHero: (heroId: ChroniclesHeroId) => void;
  /** v12.5 Full Trilogy Painted Town Exploration props (Books I, II & III!) */
  book1Town?: TrilogyTownDef;
  progress?: ChroniclesProgress;
  kaelenSpriteKey?: string;
  onExitToOverworld?: () => void;
  onTriggerRecruitQuest?: (quest: TrilogyRecruitQuestDef) => void;
  onTalkToTownNpc?: (npc: TownNpcDef, dialogue: string) => void;
  onInspectLandmark?: (item: TownInspectableDef) => void;
}

const LEGACY_COLS = 12;
const LEGACY_ROWS = 8;
const LEGACY_CELL = 56;

const PAINTED_W = 1024;
const PAINTED_H = 576;

// Legacy 12x8 Cozy Solarian Forward Camp Plaza (used for Books II & III until v12.5)
const LEGACY_TOWN_GRID = [
  'TT##====##TT',
  'T..=....=..T',
  '..S=..F.=..T',
  '====....===W',
  '....====....',
  'T..=....=..T',
  'TT.=....=.TT',
  'TTT======TTT',
];

const LEGACY_COMPANION_SPOTS: Array<{ x: number; y: number }> = [
  { x: 4, y: 2 },
  { x: 7, y: 2 },
  { x: 3, y: 4 },
  { x: 8, y: 4 },
  { x: 4, y: 5 },
  { x: 7, y: 5 },
  { x: 2, y: 5 },
  { x: 9, y: 5 },
  { x: 5, y: 6 },
  { x: 6, y: 6 },
  { x: 2, y: 1 },
  { x: 9, y: 1 },
  { x: 5, y: 1 },
  { x: 7, y: 1 },
  { x: 4, y: 6 },
  { x: 7, y: 6 },
];

const imgCache = new Map<string, HTMLImageElement | 'failed'>();
function loadCachedImg(url: string): HTMLImageElement | null {
  const cached = imgCache.get(url);
  if (cached === 'failed') return null;
  if (cached) return cached.complete && cached.naturalWidth > 0 ? cached : null;
  const img = new Image();
  img.src = url;
  img.onerror = () => imgCache.set(url, 'failed');
  imgCache.set(url, img);
  return null;
}

const TOWN_NAMES: Record<LanguageId, Record<number, string>> = {
  en: {
    1: 'Timbermill Square (Act I)',
    2: 'Stormport Harbor Camp (Act II)',
    3: 'Dustwater Oasis (Act III)',
    4: 'Snowdrift Village (Act IV)',
    5: 'Obsidian Forward Camp (Act V)',
    6: 'Dawnblade Galleon Wharf (Book II • Act VI)',
    7: 'Emerald Canopy Camp (Book II • Act VII)',
    8: 'Coral Reef Outpost (Book II • Act VIII)',
    9: 'Drowned Empire Staging (Book II • Act IX)',
    10: 'Abyssal Threshold Camp (Book II • Act X)',
    11: 'Dragon Aerie Overlook (Book III • Act XI)',
    12: 'Sanctuary of the First Dawn (Book III • Act XII)',
    13: 'Sun-Forge Bastion Camp (Book III • Act XIII)',
    14: 'Astral Wastes Outpost (Book III • Act XIV)',
    15: 'Eclipse Citadel Threshold (Book III • Act XV)',
  },
  es: {
    1: 'Plaza de Timbermill (Acto I)',
    2: 'Campamento del Puerto Tormenta (Acto II)',
    3: 'Oasis de Dustwater (Acto III)',
    4: 'Aldea Snowdrift (Acto IV)',
    5: 'Campamento Obsidiana (Acto V)',
    6: 'Muelle del Galeón (Libro II • Acto VI)',
    7: 'Campamento Selva Esmeralda (Libro II • Acto VII)',
    8: 'Puesto Arrecife de Coral (Libro II • Acto VIII)',
    9: 'Base Imperio Hundido (Libro II • Acto IX)',
    10: 'Umbral Abisal (Libro II • Acto X)',
    11: 'Mirador del Dragón (Libro III • Acto XI)',
    12: 'Santuario del Primer Alba (Libro III • Acto XII)',
    13: 'Bastión Forja Solar (Libro III • Acto XIII)',
    14: 'Puesto Tierras Astrales (Libro III • Acto XIV)',
    15: 'Umbral Ciudadela Eclipse (Libro III • Acto XV)',
  },
  pt: {
    1: 'Praça de Timbermill (Ato I)',
    2: 'Acampamento de Porto Tempestade (Ato II)',
    3: 'Oásis Dustwater (Ato III)',
    4: 'Vila Snowdrift (Ato IV)',
    5: 'Acampamento Obsidiana (Ato V)',
    6: 'Cais do Galeão (Livro II • Ato VI)',
    7: 'Acampamento Selva Esmeralda (Livro II • Ato VII)',
    8: 'Posto Recife de Coral (Livro II • Ato VIII)',
    9: 'Base Império Submerso (Livro II • Ato IX)',
    10: 'Limiar Abissal (Livro II • Ato X)',
    11: 'Mirante do Dragão (Livro III • Ato XI)',
    12: 'Santuário da Primeira Aurora (Livro III • Ato XII)',
    13: 'Bastião Forja Solar (Livro III • Ato XIII)',
    14: 'Posto Terras Astrais (Livro III • Ato XIV)',
    15: 'Limiar Cidadela Eclipse (Livro III • Ato XV)',
  },
};

const TOWN_GO_LABEL: Record<LanguageId, string> = {
  en: '⚔ MARCH!',
  es: '⚔ ¡MARCHA!',
  pt: '⚔ MARCHAR!',
};

function drawNamePill(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  bg = 'rgba(15, 23, 42, 0.82)',
  fg = '#f8fafc',
  border?: string
) {
  ctx.font = 'bold 10.5px sans-serif';
  const tw = ctx.measureText(text).width + 10;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(cx - tw / 2, cy - 8, tw, 15, 4);
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy);
}

export function ChroniclesTownCanvas(props: ChroniclesTownCanvasProps) {
  const living = props.book1Town
    ? ALL_LIVING_TOWNS[props.book1Town.id as keyof typeof ALL_LIVING_TOWNS]
    : undefined;
  if (living && props.book1Town) {
    return (
      <ChroniclesLivingTownCanvas
        key={living.townId}
        livingTown={living}
        townMeta={props.book1Town}
        recruitedHeroes={props.recruitedHeroes}
        promotableCount={props.promotableCount}
        progress={props.progress}
        kaelenSpriteKey={props.kaelenSpriteKey}
        prologueStage={props.prologueStage}
        prologueHint={props.prologueHint}
        onReachEastGate={props.onReachEastGate}
        onOpenWarTent={props.onOpenWarTent}
        onOpenSanctuary={props.onOpenSanctuary}
        onOpenCampfire={props.onOpenCampfire}
        onTalkToHero={props.onTalkToHero}
        onExitToOverworld={props.onExitToOverworld}
        onTriggerRecruitQuest={props.onTriggerRecruitQuest}
        onTalkToTownNpc={props.onTalkToTownNpc}
        onInspectLandmark={props.onInspectLandmark}
      />
    );
  }
  return <ChroniclesPaintedTownCanvas {...props} />;
}

function ChroniclesPaintedTownCanvas({
  act,
  recruitedHeroes,
  promotableCount,
  prologueStage = 'none',
  prologueHint,
  onReachEastGate,
  onOpenWarTent,
  onOpenSanctuary,
  onOpenCampfire,
  onTalkToHero,
  book1Town,
  progress,
  kaelenSpriteKey = 'kaelen',
  onExitToOverworld,
  onTriggerRecruitQuest,
  onTalkToTownNpc,
  onInspectLandmark,
}: ChroniclesTownCanvasProps) {
  const { t, lang } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isPaintedTown = Boolean(book1Town?.backdropUrl);
  const grid = book1Town ? book1Town.grid : LEGACY_TOWN_GRID;
  const cols = grid[0].length;
  const rows = grid.length;
  const viewW = isPaintedTown ? PAINTED_W : LEGACY_COLS * LEGACY_CELL;
  const viewH = isPaintedTown ? PAINTED_H : LEGACY_ROWS * LEGACY_CELL;
  const cellW = viewW / cols;
  const cellH = viewH / rows;

  const spawn = book1Town ? book1Town.spawn : { x: 5, y: 3 };
  const playerPosRef = useRef<ChroniclesCoord>(spawn);
  const drawPosRef = useRef<{ x: number; y: number }>({ x: spawn.x, y: spawn.y });
  const [facingLeft, setFacingLeft] = useState(false);
  const walkQueueRef = useRef<ChroniclesCoord[]>([]);

  // Reset player position when switching towns
  useEffect(() => {
    const nextSpawn = book1Town ? book1Town.spawn : { x: 5, y: 3 };
    playerPosRef.current = nextSpawn;
    drawPosRef.current = { x: nextSpawn.x, y: nextSpawn.y };
    walkQueueRef.current = [];
  }, [book1Town?.id]);

  const activeQuest =
    book1Town && progress ? getActiveTrilogyQuestInTown(book1Town.id, progress) : null;
  const highestCleared = progress ? getHighestTrilogyClearedNumber(progress) : 0;
  const claimedBlessings = progress?.claimedBlessings ?? [];

  const companionSpots = book1Town ? book1Town.companionSpots : LEGACY_COMPANION_SPOTS;
  const companions = recruitedHeroes
    .filter((id) => id !== 'kaelen')
    .slice(0, companionSpots.length)
    .map((heroId, idx) => ({
      heroId,
      x: companionSpots[idx].x,
      y: companionSpots[idx].y,
    }));

  const isTileBlockedByEntity = (x: number, y: number): boolean => {
    if (companions.some((c) => c.x === x && c.y === y)) return true;
    if (activeQuest && activeQuest.x === x && activeQuest.y === y) return true;
    if (book1Town?.npcs.some((n) => n.x === x && n.y === y)) return true;
    if (book1Town?.inspectables.some((i) => i.x === x && i.y === y)) return true;
    return false;
  };

  const isPassable = (x: number, y: number): boolean => {
    if (!isTownTileWalkable(grid, x, y)) return false;
    const ch = grid[y][x];
    if (ch === 'S' || ch === 'W' || ch === 'F') return false;
    if (isTileBlockedByEntity(x, y)) return false;
    return true;
  };

  const triggerTileInteraction = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= cols || y >= rows) return false;
    const ch = grid[y][x];

    if (ch === 'E') {
      if (prologueStage === 'alarm' && onReachEastGate) {
        onReachEastGate();
        return true;
      }
      if (onExitToOverworld) {
        onExitToOverworld();
        return true;
      }
    }

    if (activeQuest && activeQuest.x === x && activeQuest.y === y && onTriggerRecruitQuest) {
      onTriggerRecruitQuest(activeQuest);
      return true;
    }

    if (book1Town && onTalkToTownNpc) {
      const npc = book1Town.npcs.find((n) => n.x === x && n.y === y);
      if (npc) {
        let text = pickLoc(npc.dialogue, lang);
        if (npc.questHintId && activeQuest?.id === npc.questHintId && npc.questHintDialogue) {
          text = pickLoc(npc.questHintDialogue, lang);
        } else if (npc.afterBattle && highestCleared >= npc.afterBattle && npc.afterDialogue) {
          text = pickLoc(npc.afterDialogue, lang);
        }
        onTalkToTownNpc(npc, text);
        return true;
      }
    }

    if (book1Town && onInspectLandmark) {
      const item = book1Town.inspectables.find((i) => i.x === x && i.y === y);
      if (item) {
        onInspectLandmark(item);
        return true;
      }
    }

    if (ch === 'S') {
      onOpenSanctuary();
      return true;
    }
    if (ch === 'W') {
      if (prologueStage === 'alarm' && onReachEastGate) {
        onReachEastGate();
      } else {
        onOpenWarTent();
      }
      return true;
    }
    if (ch === 'F') {
      onOpenCampfire();
      return true;
    }

    const npcHero = companions.find((c) => c.x === x && c.y === y);
    if (npcHero) {
      onTalkToHero(npcHero.heroId);
      return true;
    }
    return false;
  };

  const stepTown = (dx: number, dy: number) => {
    walkQueueRef.current = [];
    if (dx < 0) setFacingLeft(true);
    if (dx > 0) setFacingLeft(false);

    const nx = playerPosRef.current.x + dx;
    const ny = playerPosRef.current.y + dy;
    if (triggerTileInteraction(nx, ny)) return;
    if (isPassable(nx, ny)) {
      playerPosRef.current = { x: nx, y: ny };
    }
  };

  // Keyboard WASD / Arrows
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      let dx = 0;
      let dy = 0;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') dy = -1;
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') dy = 1;
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') dx = -1;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') dx = 1;
      else return;

      e.preventDefault();
      stepTown(dx, dy);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Step-by-step click-to-walk queue
  useEffect(() => {
    const id = window.setInterval(() => {
      if (walkQueueRef.current.length === 0) return;
      const next = walkQueueRef.current.shift()!;
      if (next.x < playerPosRef.current.x) setFacingLeft(true);
      else if (next.x > playerPosRef.current.x) setFacingLeft(false);

      if (triggerTileInteraction(next.x, next.y)) {
        walkQueueRef.current = [];
        return;
      }
      if (isPassable(next.x, next.y)) {
        playerPosRef.current = next;
      } else {
        walkQueueRef.current = [];
      }
    }, 95);
    return () => window.clearInterval(id);
  });

  // 60fps Renderer (Painted 16:9 Town for Book I • Legacy Camp Plaza for Books II–III)
  useEffect(() => {
    let raf = 0;
    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (canvas.width !== viewW || canvas.height !== viewH) {
        canvas.width = viewW;
        canvas.height = viewH;
      }

      // Smoothly interpolate solo Kaelen
      drawPosRef.current.x += (playerPosRef.current.x - drawPosRef.current.x) * 0.3;
      drawPosRef.current.y += (playerPosRef.current.y - drawPosRef.current.y) * 0.3;

      ctx.clearRect(0, 0, viewW, viewH);

      const pulse = 0.5 + 0.5 * Math.sin(now / 260);

      if (isPaintedTown && book1Town) {
        // 1. Full 16:9 Painted JRPG Town Backdrop!
        const bgImg = loadCachedImg(book1Town.backdropUrl);
        if (bgImg) {
          ctx.drawImage(bgImg, 0, 0, viewW, viewH);
        } else {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, viewW, viewH);
        }

        // Subtle glowing interactive markers over Sanctuary (S), War Tent (W), Campfire (F), Exit Gates (E)
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const ch = grid[y][x];
            if (ch !== 'S' && ch !== 'W' && ch !== 'F' && ch !== 'E') continue;
            const cx = x * cellW + cellW / 2;
            const cy = y * cellH + cellH / 2;

            if (ch === 'S') {
              ctx.strokeStyle = `rgba(250, 204, 21, ${0.4 + pulse * 0.45})`;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.ellipse(cx, cy + 6, 20, 9, 0, 0, Math.PI * 2);
              ctx.stroke();
              drawNamePill(
                ctx,
                promotableCount > 0 ? '⛪ Sanctuary !' : '⛪ Sanctuary',
                cx,
                cy - 18,
                promotableCount > 0 ? 'rgba(120, 53, 15, 0.92)' : 'rgba(15, 23, 42, 0.85)',
                '#fef08a',
                promotableCount > 0 ? '#facc15' : undefined
              );
            } else if (ch === 'W') {
              drawNamePill(
                ctx,
                pickLoc({ en: '⛺ War Tent', es: '⛺ Tienda', pt: '⛺ Tenda' }, lang),
                cx,
                cy - 22,
                'rgba(30, 58, 138, 0.9)',
                '#e0f2fe',
                '#60a5fa'
              );
            } else if (ch === 'F') {
              ctx.fillStyle = `rgba(251, 146, 60, ${0.14 + pulse * 0.14})`;
              ctx.beginPath();
              ctx.arc(cx, cy, 22, 0, Math.PI * 2);
              ctx.fill();
            } else if (ch === 'E') {
              ctx.strokeStyle = `rgba(56, 189, 248, ${0.5 + pulse * 0.45})`;
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.roundRect(cx - 26, cy - 11, 52, 22, 6);
              ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
              ctx.fill();
              ctx.stroke();
              ctx.font = 'bold 10px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillStyle = '#bae6fd';
              ctx.fillText(
                prologueStage === 'alarm' ? TOWN_GO_LABEL[lang] : '🧭 WORLD',
                cx,
                cy + 0.5
              );
            }
          }
        }
      } else {
        // Legacy 12x8 Tile Camp Plaza (Books II & III until v12.5)
        const biomeDir = act === 4 ? 'alpine/' : '';
        const plainsImg = loadCachedImg(`./chronicles/tiles/${biomeDir}plains.png`) ?? loadCachedImg('./chronicles/tiles/plains.png');
        const roadImg = loadCachedImg(`./chronicles/tiles/${biomeDir}road.png`) ?? loadCachedImg('./chronicles/tiles/road.png');
        const woodsImg = loadCachedImg(`./chronicles/tiles/${biomeDir}woods.png`) ?? loadCachedImg('./chronicles/tiles/woods.png');
        const shrineImg = loadCachedImg('./chronicles/tiles/shrine.png');
        const cottageImg = loadCachedImg('./chronicles/tiles/town/cottage.png');
        const tentImg = loadCachedImg('./chronicles/tiles/town/tent.png');

        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const ch = grid[y][x];
            const px = x * cellW;
            const py = y * cellH;
            const baseImg = ch === '=' || ch === 'F' ? roadImg : plainsImg;
            if (baseImg) ctx.drawImage(baseImg, px, py, cellW, cellH);
            if (ch === 'T' && woodsImg) ctx.drawImage(woodsImg, px, py, cellW, cellH);
            else if (ch === '#' && cottageImg) ctx.drawImage(cottageImg, px, py, cellW, cellH);
            else if (ch === 'S' && shrineImg) ctx.drawImage(shrineImg, px, py, cellW, cellH);
            else if (ch === 'W' && tentImg) ctx.drawImage(tentImg, px, py, cellW, cellH);
          }
        }
      }

      // Planned click-to-walk subtle footsteps
      if (walkQueueRef.current.length > 0) {
        for (let i = 0; i < walkQueueRef.current.length; i++) {
          const step = walkQueueRef.current[i];
          ctx.fillStyle =
            i === walkQueueRef.current.length - 1
              ? 'rgba(250, 204, 21, 0.9)'
              : 'rgba(254, 240, 138, 0.55)';
          ctx.beginPath();
          ctx.arc(
            step.x * cellW + cellW / 2,
            step.y * cellH + cellH / 2 + 6,
            i === walkQueueRef.current.length - 1 ? 5 : 3,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      // Inspectable Landmarks & Hidden Shrine Blessings
      if (book1Town) {
        for (const item of book1Town.inspectables) {
          const cx = item.x * cellW + cellW / 2;
          const cy = item.y * cellH + cellH / 2;
          const isClaimed = item.blessing && claimedBlessings.includes(item.blessing.id);
          if (item.blessing && !isClaimed) {
            ctx.fillStyle = `rgba(250, 204, 21, ${0.28 + pulse * 0.35})`;
            ctx.beginPath();
            ctx.arc(cx, cy, 15 + pulse * 3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.font = '18px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isClaimed ? '✓' : item.icon, cx, cy);
        }

        // Real 2.5-Head Chibi Townsfolk NPCs!
        for (const npc of book1Town.npcs) {
          const cx = npc.x * cellW + cellW / 2;
          const footY = npc.y * cellH + cellH - 4;
          const hasHint = Boolean(npc.questHintId && activeQuest?.id === npc.questHintId);
          const bob = Math.sin(now / 310 + npc.x) * 1.2;

          ctx.fillStyle = 'rgba(0,0,0,0.42)';
          ctx.beginPath();
          ctx.ellipse(cx, footY, 15, 5, 0, 0, Math.PI * 2);
          ctx.fill();

          const npcImg = loadCachedImg(`./chronicles/sprites/${npc.spriteKey}.png`);
          if (npcImg) {
            const sz = 52;
            ctx.drawImage(npcImg, cx - sz / 2, footY - sz + 4 + bob, sz, sz);
          }

          drawNamePill(
            ctx,
            pickLoc(npc.name, lang).split(' ').pop() ?? '',
            cx,
            footY + 7,
            hasHint ? 'rgba(120, 53, 15, 0.92)' : 'rgba(15, 23, 42, 0.8)',
            hasHint ? '#fef08a' : '#e2e8f0',
            hasHint ? '#facc15' : undefined
          );

          if (hasHint) {
            const qBob = Math.sin(now / 180) * 2.5;
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(cx + 14, footY - 40 + qBob, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('?', cx + 14, footY - 39 + qBob);
          }
        }
      }

      // Active Recruit Quest Hero (pulsing golden '!')
      if (activeQuest) {
        const cx = activeQuest.x * cellW + cellW / 2;
        const footY = activeQuest.y * cellH + cellH - 4;
        const bob = Math.sin(now / 210) * 2;

        ctx.strokeStyle = `rgba(250, 204, 21, ${0.5 + pulse * 0.5})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, footY, 19, 7, 0, 0, Math.PI * 2);
        ctx.stroke();

        const qMember = progress?.roster[activeQuest.heroId];
        const qTier = qMember
          ? getHeroPromotionTier(qMember)
          : (CHRONICLES_HERO_BOOKS[activeQuest.heroId].joinPromotionTier ?? 0);
        let qSpriteKey: string = activeQuest.heroId;
        for (let t = qTier; t >= 1; t--) {
          if (AVAILABLE_CHRONICLES_SPRITES.has(`${activeQuest.heroId}_t${t}`)) {
            qSpriteKey = `${activeQuest.heroId}_t${t}`;
            break;
          }
        }
        const hImg =
          loadCachedImg(`./chronicles/sprites/${qSpriteKey}.png`) ??
          loadCachedImg(`./chronicles/sprites/${activeQuest.heroId}.png`);
        if (hImg) {
          const sz = 56;
          ctx.drawImage(hImg, cx - sz / 2, footY - sz + 4 + bob, sz, sz);
        }

        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(cx, footY - 52 + bob, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', cx, footY - 51 + bob);

        drawNamePill(
          ctx,
          CHRONICLES_HERO_BOOKS[activeQuest.heroId].name.split(' ')[0],
          cx,
          footY + 7,
          'rgba(120, 53, 15, 0.94)',
          '#fef08a',
          '#facc15'
        );
      }

      // Recruited Party Companions
      for (const npc of companions) {
        const cx = npc.x * cellW + cellW / 2;
        const footY = npc.y * cellH + cellH - 4;
        const member = progress?.roster[npc.heroId];
        const tier = member ? getHeroPromotionTier(member) : 0;
        let companionSpriteKey: string = npc.heroId;
        for (let t = tier; t >= 1; t--) {
          if (AVAILABLE_CHRONICLES_SPRITES.has(`${npc.heroId}_t${t}`)) {
            companionSpriteKey = `${npc.heroId}_t${t}`;
            break;
          }
        }
        const sprite =
          loadCachedImg(`./chronicles/sprites/${companionSpriteKey}.png`) ??
          loadCachedImg(`./chronicles/sprites/${npc.heroId}.png`);
        const bob = Math.sin(now / 320 + npc.x * 1.4 + npc.y) * 1.4;
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath();
        ctx.ellipse(cx, footY, 15, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        if (sprite) {
          const sz = 54;
          ctx.drawImage(sprite, cx - sz / 2, footY - sz + 4 + bob, sz, sz);
        }
        drawNamePill(
          ctx,
          CHRONICLES_HERO_BOOKS[npc.heroId].name.split(' ')[0],
          cx,
          footY + 7
        );
      }

      // Solo Kaelen (smooth interpolated position + gold halo)
      const kaelenImg =
        loadCachedImg(`./chronicles/sprites/${kaelenSpriteKey}.png`) ??
        loadCachedImg('./chronicles/sprites/kaelen.png');
      const kx = drawPosRef.current.x * cellW + cellW / 2;
      const ky = drawPosRef.current.y * cellH + cellH - 4;
      const glow = 0.65 + Math.sin(now / 180) * 0.35;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(kx, ky, 16, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(250, 204, 21, ${glow})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(kx, ky, 18, 6.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (kaelenImg) {
        const sz = 58;
        const kbob = Math.sin(now / 220) * 1.6;
        ctx.save();
        ctx.translate(kx, ky + kbob);
        if (facingLeft) ctx.scale(-1, 1);
        ctx.drawImage(kaelenImg, -sz / 2, -sz + 4, sz, sz);
        ctx.restore();
      }

      // Prologue Alarm Overlay
      if (prologueStage === 'alarm') {
        for (let i = 0; i < 8; i++) {
          const drift = (now / 32 + i * 58) % 210;
          const sx = viewW - 18 - drift * 0.9;
          const sy = 40 + ((i * 53) % (viewH - 80)) - Math.sin(now / 600 + i) * 10;
          const r = 18 + (drift / 210) * 26;
          ctx.fillStyle = `rgba(15, 23, 42, ${Math.max(0.05, 0.45 - (drift / 210) * 0.38)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [
    act,
    book1Town,
    companions,
    facingLeft,
    promotableCount,
    prologueStage,
    lang,
    activeQuest,
    claimedBlessings,
    kaelenSpriteKey,
  ]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((((e.clientX - rect.left) * canvas.width) / rect.width) / cellW);
    const y = Math.floor((((e.clientY - rect.top) * canvas.height) / rect.height) / cellH);
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;

    const dist = Math.abs(x - playerPosRef.current.x) + Math.abs(y - playerPosRef.current.y);
    if (dist <= 1) {
      if (x < playerPosRef.current.x) setFacingLeft(true);
      if (x > playerPosRef.current.x) setFacingLeft(false);
      if (triggerTileInteraction(x, y)) return;
      if (isPassable(x, y)) {
        playerPosRef.current = { x, y };
      }
      return;
    }

    const path = findGridWalkPath(
      cols,
      rows,
      playerPosRef.current,
      { x, y },
      (tx, ty) =>
        tx === x && ty === y
          ? isTownTileWalkable(grid, tx, ty) ||
            grid[ty][tx] === 'S' ||
            grid[ty][tx] === 'W' ||
            grid[ty][tx] === 'F'
          : isPassable(tx, ty)
    );
    if (path.length > 0) {
      walkQueueRef.current = path;
    }
  };

  const objective =
    book1Town && progress ? getTrilogyObjective(book1Town.book, progress, lang) : null;
  const stageWidth = isPaintedTown
    ? 'min(980px, calc((100vh - 235px) * 16 / 9), 100%)'
    : `min(${viewW}px, 100%)`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: '100%' }}>
      {objective && objective.text && (
        <div
          style={{
            width: stageWidth,
            padding: '8px 14px',
            borderRadius: 10,
            border: objective.isQuest
              ? '1.5px solid rgba(250, 204, 21, 0.8)'
              : '1px solid rgba(56, 189, 248, 0.45)',
            background: objective.isQuest
              ? 'rgba(120, 53, 15, 0.65)'
              : 'rgba(15, 23, 42, 0.88)',
            color: objective.isQuest ? '#fef3c7' : '#e2e8f0',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            fontSize: '0.84rem',
          }}
        >
          <span style={{ fontWeight: 700 }}>
            {objective.isQuest ? '❗ ' : '🧭 '}
            {objective.text}
          </span>
          {onExitToOverworld && prologueStage === 'none' && (
            <button
              type="button"
              className="btn gold"
              style={{ padding: '4px 10px', fontSize: '0.76rem' }}
              onClick={onExitToOverworld}
            >
              🗺 {pickLoc({ en: 'Solaria Overworld', es: 'Mapa de Solaria', pt: 'Mapa de Solaria' }, lang)}
            </button>
          )}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: stageWidth,
          gap: 8,
        }}
      >
        <strong style={{ color: prologueStage === 'alarm' ? '#f87171' : '#fde047', fontSize: '1rem' }}>
          {prologueStage === 'alarm' ? '🚨 ' : '🏘 '}
          {book1Town ? pickLoc(book1Town.name, lang) : TOWN_NAMES[lang][act] ?? TOWN_NAMES[lang][1]}
        </strong>
        <span className="muted small">{prologueHint ?? t('chronicles.townWalkHint')}</span>
      </div>

      <div className="chronicles-painted-stage" style={{ width: stageWidth }}>
        <canvas
          ref={canvasRef}
          onClick={handleClick}
          style={{
            width: '100%',
            height: 'auto',
            borderRadius: 14,
            border: '2px solid rgba(250, 204, 21, 0.55)',
            boxShadow: '0 18px 46px rgba(0,0,0,0.65)',
            cursor: 'pointer',
            display: 'block',
            touchAction: 'manipulation',
          }}
        />
        <ChroniclesTouchPad
          onStep={stepTown}
          interactLabel={t('chronicles.padTalk')}
          upLabel={t('chronicles.padUp')}
          downLabel={t('chronicles.padDown')}
          leftLabel={t('chronicles.padLeft')}
          rightLabel={t('chronicles.padRight')}
        />
      </div>
    </div>
  );
}
