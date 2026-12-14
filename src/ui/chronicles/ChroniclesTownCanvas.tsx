import { useEffect, useRef, useState } from 'react';
import { CHRONICLES_HERO_BOOKS } from '@/engine/chronicles/roster';
import type { ChroniclesAct, ChroniclesHeroId } from '@/engine/chronicles/types';
import { useI18n, type LanguageId } from '@/i18n';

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
}

const COLS = 12;
const ROWS = 8;
const CELL = 56;

// 12x8 Cozy Solarian Town / Forward Camp Plaza
// 'T' woods | '#' cottage/wall | '=' cobble road | '.' meadow | 'S' sanctuary shrine | 'W' war tent/gate | 'F' campfire
const TOWN_GRID = [
  'TT##====##TT',
  'T..=....=..T',
  '..S=..F.=..T',
  '====....===W',
  '....====....',
  'T..=....=..T',
  'TT.=....=.TT',
  'TTT======TTT',
];

const COMPANION_SPOTS: Array<{ x: number; y: number }> = [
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
  // Book II & Book III Companions (6 additional unique plaza spots!)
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
    5: 'Campamento Avanzado Obsidiana (Acto V)',
    6: 'Muelle del Galeón Alba (Libro II • Acto VI)',
    7: 'Campamento Selva Esmeralda (Libro II • Acto VII)',
    8: 'Puesto del Arrecife Coral (Libro II • Acto VIII)',
    9: 'Avanzada del Imperio Sumergido (Libro II • Acto IX)',
    10: 'Umbral Abisal (Libro II • Acto X)',
    11: 'Mirador del Nido Dragón (Libro III • Acto XI)',
    12: 'Santuario del Primer Alba (Libro III • Acto XII)',
    13: 'Campamento Forja Solar (Libro III • Acto XIII)',
    14: 'Puesto Yermos Astrales (Libro III • Acto XIV)',
    15: 'Umbral de la Ciudadela Eclipse (Libro III • Acto XV)',
  },
  pt: {
    1: 'Praça de Timbermill (Ato I)',
    2: 'Acampamento do Porto Tormenta (Ato II)',
    3: 'Oásis de Dustwater (Ato III)',
    4: 'Vila Snowdrift (Ato IV)',
    5: 'Acampamento Avançado Obsidiana (Ato V)',
    6: 'Cais do Galeão Alvorada (Livro II • Ato VI)',
    7: 'Acampamento Selva Esmeralda (Livro II • Ato VII)',
    8: 'Posto do Recife Coral (Livro II • Ato VIII)',
    9: 'Base do Império Submerso (Livro II • Ato IX)',
    10: 'Limiar Abissal (Livro II • Ato X)',
    11: 'Mirante do Ninho Dragão (Livro III • Ato XI)',
    12: 'Santuário da Primeira Aurora (Livro III • Ato XII)',
    13: 'Acampamento Forja Solar (Livro III • Ato XIII)',
    14: 'Posto Ermos Astrais (Livro III • Ato XIV)',
    15: 'Limiar da Cidadela Eclipse (Livro III • Ato XV)',
  },
};

const TOWN_HINTS: Record<LanguageId, string> = {
  en: 'WASD / Arrows or tap any tile • Tap heroes to chat • ⛪ Sanctuary • ⚔ Gate to Battle',
  es: 'WASD / Flechas o toca una casilla • Toca héroes para hablar • ⛪ Santuario • ⚔ Puerta a Batalla',
  pt: 'WASD / Setas ou toque em um bloco • Toque heróis para conversar • ⛪ Santuário • ⚔ Portão da Batalha',
};

const TOWN_GO_LABEL: Record<LanguageId, string> = {
  en: '⚔ GO!',
  es: '⚔ ¡IR!',
  pt: '⚔ IR!',
};

export function ChroniclesTownCanvas({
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
}: ChroniclesTownCanvasProps) {
  const { lang } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playerPos, setPlayerPos] = useState({ x: 5, y: 4 });
  const [facingLeft, setFacingLeft] = useState(false);

  const companions = recruitedHeroes
    .filter((id) => id !== 'kaelen')
    .map((heroId, idx) => ({
      heroId,
      ...(COMPANION_SPOTS[idx] ?? { x: 4, y: 6 }),
    }));

  const isPassable = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return false;
    const ch = TOWN_GRID[y][x];
    if (ch === 'T' || ch === '#') return false;
    return true;
  };

  const triggerTileInteraction = (x: number, y: number): boolean => {
    const ch = TOWN_GRID[y]?.[x];
    if (ch === 'W') {
      if (prologueStage !== 'none' && onReachEastGate) {
        onReachEastGate();
      } else {
        onOpenWarTent();
      }
      return true;
    }
    if (prologueStage === 'peaceful' && x >= 9 && onReachEastGate) {
      onReachEastGate();
      return true;
    }
    if (ch === 'S') {
      onOpenSanctuary();
      return true;
    }
    if (ch === 'F') {
      onOpenCampfire();
      return true;
    }
    const npc = companions.find((c) => c.x === x && c.y === y);
    if (npc) {
      onTalkToHero(npc.heroId);
      return true;
    }
    return false;
  };

  // WASD / Arrow-key walking
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      let dx = 0;
      let dy = 0;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') dy = -1;
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') dy = 1;
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') dx = -1;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') dx = 1;
      else return;

      e.preventDefault();
      if (dx < 0) setFacingLeft(true);
      if (dx > 0) setFacingLeft(false);

      setPlayerPos((prev) => {
        const nx = prev.x + dx;
        const ny = prev.y + dy;
        if (triggerTileInteraction(nx, ny)) return prev;
        if (isPassable(nx, ny)) return { x: nx, y: ny };
        return prev;
      });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // 60fps Pixel-Art Town Renderer
  useEffect(() => {
    let raf = 0;
    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = COLS * CELL;
      const h = ROWS * CELL;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const biomeDir = act === 4 ? 'alpine/' : '';
      const plainsImg = loadCachedImg(`./chronicles/tiles/${biomeDir}plains.png`) ?? loadCachedImg('./chronicles/tiles/plains.png');
      const roadImg = loadCachedImg(`./chronicles/tiles/${biomeDir}road.png`) ?? loadCachedImg('./chronicles/tiles/road.png');
      const woodsImg = loadCachedImg(`./chronicles/tiles/${biomeDir}woods.png`) ?? loadCachedImg('./chronicles/tiles/woods.png');
      const shrineImg = loadCachedImg('./chronicles/tiles/shrine.png');
      const wallImg = loadCachedImg('./chronicles/tiles/wall.png');
      const cottageImg = loadCachedImg('./chronicles/tiles/town/cottage.png');
      const tentImg = loadCachedImg('./chronicles/tiles/town/tent.png');

      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const ch = TOWN_GRID[y][x];
          const px = x * CELL;
          const py = y * CELL;

          const baseImg = ch === '=' || ch === 'F' ? roadImg : plainsImg;
          if (baseImg) {
            ctx.drawImage(baseImg, px, py, CELL, CELL);
          } else {
            ctx.fillStyle = ch === '=' ? '#a89270' : '#4d7c0f';
            ctx.fillRect(px, py, CELL, CELL);
          }

          if (ch === 'T' && woodsImg) {
            ctx.drawImage(woodsImg, px, py, CELL, CELL);
          } else if (ch === '#') {
            if (cottageImg) {
              ctx.drawImage(cottageImg, px, py, CELL, CELL);
            } else if (wallImg) {
              ctx.drawImage(wallImg, px, py, CELL, CELL);
              // Cozy slate roof accent
              ctx.fillStyle = 'rgba(30, 58, 138, 0.55)';
              ctx.fillRect(px + 3, py + 3, CELL - 6, 18);
            }
          } else if (ch === 'S') {
            if (shrineImg) ctx.drawImage(shrineImg, px, py, CELL, CELL);
            const pulse = 0.25 + Math.sin(now / 260) * 0.14;
            ctx.fillStyle = `rgba(250, 204, 21, ${pulse})`;
            ctx.beginPath();
            ctx.arc(px + CELL / 2, py + CELL / 2, 20, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#fef08a';
            ctx.fillText(promotableCount > 0 ? '⛪ !' : '⛪', px + CELL / 2, py + 12);
          } else if (ch === 'W') {
            if (tentImg) {
              ctx.drawImage(tentImg, px, py, CELL, CELL);
            } else {
              ctx.fillStyle = 'rgba(29, 78, 216, 0.85)';
              ctx.beginPath();
              ctx.moveTo(px + CELL / 2, py + 6);
              ctx.lineTo(px + CELL - 6, py + CELL - 8);
              ctx.lineTo(px + 6, py + CELL - 8);
              ctx.closePath();
              ctx.fill();
              ctx.strokeStyle = '#facc15';
              ctx.lineWidth = 2;
              ctx.stroke();
            }
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#fde047';
            ctx.fillText('⚔', px + CELL / 2, py + 14);
          } else if (ch === 'F') {
            // Animated crackling campfire in center plaza
            const flicker = Math.sin(now / 95) * 3;
            ctx.fillStyle = '#78350f';
            ctx.fillRect(px + 18, py + 34, 20, 6);
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(px + CELL / 2, py + 30, 10 + flicker * 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(px + CELL / 2, py + 28 - flicker * 0.4, 5.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Draw recruited companions standing around the town square
      for (const npc of companions) {
        const sprite = loadCachedImg(`./chronicles/sprites/${npc.heroId}.png`);
        const cx = npc.x * CELL + CELL / 2;
        const bob = Math.sin(now / 320 + npc.x * 1.4 + npc.y) * 1.4;
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(cx, npc.y * CELL + CELL - 8, 15, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        if (sprite) {
          const sz = Math.round(CELL * 1.08);
          ctx.drawImage(sprite, cx - sz / 2, npc.y * CELL + CELL - 8 - sz + 4 + bob, sz, sz);
        }
        // Subtle name label underneath
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(CHRONICLES_HERO_BOOKS[npc.heroId].name.split(' ')[0], cx, npc.y * CELL + CELL - 1);
      }

      // Draw Kaelen (player-controlled leader) with gold halo ring
      const kaelenImg = loadCachedImg('./chronicles/sprites/kaelen.png');
      const kx = playerPos.x * CELL + CELL / 2;
      const ky = playerPos.y * CELL + CELL - 8;
      const glow = 0.65 + Math.sin(now / 180) * 0.35;
      ctx.strokeStyle = `rgba(250, 204, 21, ${glow})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(kx, ky, 18, 7, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (kaelenImg) {
        const sz = Math.round(CELL * 1.14);
        const kbob = Math.sin(now / 260) * 1.4;
        ctx.save();
        ctx.translate(kx, ky + kbob);
        if (facingLeft) ctx.scale(-1, 1);
        ctx.drawImage(kaelenImg, -sz / 2, -sz + 4, sz, sz);
        ctx.restore();
      }

      // Prologue Alarm: Live Ironhold Raider sightings + drifting dark smoke from the East!
      if (prologueStage === 'alarm') {
        const raiderImg = loadCachedImg('./chronicles/sprites/enemy_raider.png');
        const raidSpots = [
          { x: 11, y: 2 },
          { x: 11, y: 4 },
        ];
        for (const rs of raidSpots) {
          const rx = rs.x * CELL + CELL / 2;
          const ry = rs.y * CELL + CELL - 8;
          const alertPulse = 0.5 + Math.sin(now / 150) * 0.4;
          ctx.strokeStyle = `rgba(239, 68, 68, ${alertPulse})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 18, 7, 0, 0, Math.PI * 2);
          ctx.stroke();
          if (raiderImg) {
            const sz = Math.round(CELL * 1.06);
            ctx.drawImage(raiderImg, rx - sz / 2, ry - sz + 4, sz, sz);
          }
        }
        // Drifting dark smoke plumes along eastern sky
        for (let i = 0; i < 9; i++) {
          const drift = ((now / 32 + i * 58) % 210);
          const sx = w - 18 - drift * 0.9;
          const sy = 40 + ((i * 53) % (h - 80)) - Math.sin(now / 600 + i) * 10;
          const r = 18 + (drift / 210) * 26;
          ctx.fillStyle = `rgba(15, 23, 42, ${Math.max(0.05, 0.45 - (drift / 210) * 0.38)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        // Pulsing golden MARCH beacon on Eastern Gate (11, 3)
        const gx = 11 * CELL + CELL / 2;
        const gy = 3 * CELL + CELL / 2;
        const gatePulse = 0.55 + Math.sin(now / 170) * 0.4;
        ctx.strokeStyle = `rgba(250, 204, 21, ${gatePulse})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(11 * CELL + 3, 3 * CELL + 3, CELL - 6, CELL - 6);
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fef08a';
        ctx.fillText(TOWN_GO_LABEL[lang], gx, gy - 14);
      }

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [act, companions, playerPos, facingLeft, promotableCount, prologueStage, lang]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((((e.clientX - rect.left) * canvas.width) / rect.width) / CELL);
    const y = Math.floor((((e.clientY - rect.top) * canvas.height) / rect.height) / CELL);
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
    if (x < playerPos.x) setFacingLeft(true);
    if (x > playerPos.x) setFacingLeft(false);
    if (triggerTileInteraction(x, y)) return;
    if (isPassable(x, y)) {
      setPlayerPos({ x, y });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: 'min(672px, 100%)',
          gap: 8,
        }}
      >
        <strong style={{ color: prologueStage === 'alarm' ? '#f87171' : '#fde047', fontSize: '1rem' }}>
          {prologueStage === 'alarm' ? '🚨 ' : '🏘 '}
          {TOWN_NAMES[lang][act] ?? TOWN_NAMES[lang][1]}
        </strong>
        <span className="muted small">{prologueHint ?? TOWN_HINTS[lang]}</span>
      </div>
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        style={{
          width: 'min(672px, 100%)',
          height: 'auto',
          borderRadius: 12,
          border: '2px solid rgba(250, 204, 21, 0.45)',
          boxShadow: '0 14px 40px rgba(0,0,0,0.6)',
          cursor: 'pointer',
          display: 'block',
        }}
      />
    </div>
  );
}
