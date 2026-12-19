import { useEffect, useMemo, useRef, useState } from 'react';
import { CHRONICLES_HERO_BOOKS, getHeroPromotionTier } from '@/engine/chronicles/roster';
import {
  isLivingTileWalkable,
  resolveLivingNpcDialogue,
  type LivingTileTownDef,
  type LivingTownDoor,
  type LivingTownNpc,
  type LivingTownRoomDef,
} from '@/engine/chronicles/timbermillLivingTown';
import type {
  ChroniclesCoord,
  ChroniclesHeroId,
  ChroniclesProgress,
} from '@/engine/chronicles/types';
import {
  findGridWalkPath,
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
import { useI18n } from '@/i18n';
import { AVAILABLE_CHRONICLES_SPRITES } from '@/ui/chronicles/chroniclesSprites';
import { ChroniclesTouchPad } from '@/ui/chronicles/ChroniclesTouchPad';

const VIEW_W = 1024;
const VIEW_H = 576;
const TILE_PX = 52;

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

function resolveHeroSpriteKey(heroId: ChroniclesHeroId, progress?: ChroniclesProgress): string {
  const m = progress?.roster[heroId];
  const tier = m ? getHeroPromotionTier(m) : (CHRONICLES_HERO_BOOKS[heroId].joinPromotionTier ?? 0);
  for (let t = tier; t >= 1; t--) {
    if (AVAILABLE_CHRONICLES_SPRITES.has(`${heroId}_t${t}`)) {
      return `${heroId}_t${t}`;
    }
  }
  return heroId;
}

export interface ChroniclesLivingTownCanvasProps {
  livingTown: LivingTileTownDef;
  townMeta: TrilogyTownDef;
  recruitedHeroes: ChroniclesHeroId[];
  promotableCount: number;
  progress?: ChroniclesProgress;
  kaelenSpriteKey?: string;
  onOpenWarTent: () => void;
  onOpenSanctuary: () => void;
  onOpenCampfire: () => void;
  onTalkToHero: (heroId: ChroniclesHeroId) => void;
  onExitToOverworld?: () => void;
  prologueStage?: 'none' | 'peaceful' | 'alarm';
  prologueHint?: string;
  onReachEastGate?: () => void;
  onTriggerRecruitQuest?: (quest: TrilogyRecruitQuestDef) => void;
  onTalkToTownNpc?: (npc: TownNpcDef, dialogue: string) => void;
  onInspectLandmark?: (inspectable: TownInspectableDef, message: string, granted: boolean) => void;
}

export function ChroniclesLivingTownCanvas({
  livingTown,
  townMeta,
  recruitedHeroes,
  promotableCount,
  progress,
  kaelenSpriteKey = 'kaelen',
  onOpenWarTent,
  onOpenSanctuary,
  onOpenCampfire,
  onTalkToHero,
  onExitToOverworld,
  prologueStage = 'none',
  prologueHint,
  onReachEastGate,
  onTriggerRecruitQuest,
  onTalkToTownNpc,
  onInspectLandmark,
}: ChroniclesLivingTownCanvasProps) {
  const { t, lang } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [viewSize, setViewSize] = useState({ w: VIEW_W, h: VIEW_H });
  const viewW = viewSize.w;
  const viewH = viewSize.h;

  const [roomId, setRoomId] = useState<string>(livingTown.defaultRoomId);
  const [fadeAlpha, setFadeAlpha] = useState<number>(0);
  const [facingLeft, setFacingLeft] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const room: LivingTownRoomDef = livingTown.rooms[roomId] ?? livingTown.rooms[livingTown.defaultRoomId];
  const gridCols = room.grid[0].length;
  const gridRows = room.grid.length;

  const posRef = useRef<ChroniclesCoord>({ ...livingTown.spawn });
  const drawPosRef = useRef<{ x: number; y: number }>({ ...livingTown.spawn });
  const camRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const walkQueueRef = useRef<ChroniclesCoord[]>([]);
  const pendingInteractRef = useRef<ChroniclesCoord | null>(null);
  const transitioningRef = useRef<boolean>(false);

  // Wandering NPC runtime positions (keyed by npc.id)
  const npcRuntimeRef = useRef<
    Map<string, { x: number; y: number; drawX: number; drawY: number; wpIdx: number; nextMoveAt: number }>
  >(new Map());

  const activeQuest = progress ? getActiveTrilogyQuestInTown(townMeta.id, progress) : null;
  const highestCleared = progress ? getHighestTrilogyClearedNumber(progress) : 0;
  const objective = progress ? getTrilogyObjective(townMeta.book, progress, lang) : null;
  const claimedBlessings = progress?.claimedBlessings ?? [];
  const inPrologue = prologueStage === 'peaceful' || prologueStage === 'alarm';
  const leaveThroughGateRef = useRef<() => void>(() => {});
  leaveThroughGateRef.current = () => {
    if (inPrologue && onReachEastGate) {
      onReachEastGate();
      return;
    }
    onExitToOverworld?.();
  };

  // Determine which room (if any) currently holds the active recruitment quest
  const questRoomId = useMemo(() => {
    if (!activeQuest) return null;
    for (const r of Object.values(livingTown.rooms)) {
      if (r.questAnchors && r.questAnchors[activeQuest.id]) return r.id;
    }
    return livingTown.defaultRoomId;
  }, [activeQuest, livingTown]);

  const questCoordInRoom: ChroniclesCoord | null = useMemo(() => {
    if (!activeQuest || questRoomId !== room.id) return null;
    return room.questAnchors?.[activeQuest.id] ?? { x: activeQuest.x, y: activeQuest.y };
  }, [activeQuest, questRoomId, room]);

  const companions = useMemo(() => {
    if (room.companionSpots.length === 0) return [];
    return recruitedHeroes
      .filter((id) => id !== 'kaelen')
      .slice(0, room.companionSpots.length)
      .map((heroId, idx) => ({
        heroId,
        x: room.companionSpots[idx].x,
        y: room.companionSpots[idx].y,
      }));
  }, [recruitedHeroes, room.companionSpots]);

  // Reset NPC runtime positions whenever we enter a room
  useEffect(() => {
    const map = new Map<
      string,
      { x: number; y: number; drawX: number; drawY: number; wpIdx: number; nextMoveAt: number }
    >();
    const now = performance.now();
    room.npcs.forEach((n, idx) => {
      map.set(n.id, {
        x: n.x,
        y: n.y,
        drawX: n.x,
        drawY: n.y,
        wpIdx: 0,
        nextMoveAt: now + 1800 + idx * 550,
      });
    });
    npcRuntimeRef.current = map;
  }, [room]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const transitionToRoom = (door: LivingTownDoor) => {
    if (transitioningRef.current) return;
    transitioningRef.current = true;
    walkQueueRef.current = [];
    pendingInteractRef.current = null;
    setFadeAlpha(1);
    window.setTimeout(() => {
      posRef.current = { x: door.targetX, y: door.targetY };
      drawPosRef.current = { x: door.targetX, y: door.targetY };
      setRoomId(door.targetRoomId);
      window.setTimeout(() => {
        setFadeAlpha(0);
        transitioningRef.current = false;
      }, 60);
    }, 180);
  };

  const getNpcAt = (x: number, y: number): LivingTownNpc | undefined => {
    for (const n of room.npcs) {
      const rt = npcRuntimeRef.current.get(n.id);
      const nx = rt ? rt.x : n.x;
      const ny = rt ? rt.y : n.y;
      if (nx === x && ny === y) return n;
    }
    return undefined;
  };

  const isTileBlocked = (x: number, y: number): boolean => {
    if (!isLivingTileWalkable(room, x, y)) return true;
    const ch = room.grid[y][x];
    if (ch === 'S' || ch === 'W' || ch === 'F') return true;
    if (companions.some((c) => c.x === x && c.y === y)) return true;
    if (questCoordInRoom && questCoordInRoom.x === x && questCoordInRoom.y === y) return true;
    if (getNpcAt(x, y)) return true;
    if (room.inspectables.some((i) => i.x === x && i.y === y)) return true;
    return false;
  };

  const interactAt = (x: number, y: number): boolean => {
    if (y < 0 || y >= gridRows || x < 0 || x >= gridCols) return false;
    const ch = room.grid[y][x];
    if (ch === 'W') {
      if (prologueStage === 'alarm' && onReachEastGate) {
        onReachEastGate();
      } else {
        onOpenWarTent();
      }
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
    if (ch === 'E' && (onExitToOverworld || inPrologue)) {
      leaveThroughGateRef.current();
      return true;
    }
    const door = room.doors.find((d) => d.x === x && d.y === y);
    if (door) {
      transitionToRoom(door);
      return true;
    }
    if (activeQuest && questCoordInRoom && questCoordInRoom.x === x && questCoordInRoom.y === y) {
      onTriggerRecruitQuest?.(activeQuest);
      return true;
    }
    const npc = getNpcAt(x, y);
    if (npc) {
      const text = pickLoc(resolveLivingNpcDialogue(npc, highestCleared), lang);
      onTalkToTownNpc?.(npc, text);
      return true;
    }
    const ins = room.inspectables.find((i) => i.x === x && i.y === y);
    if (ins) {
      const already = ins.blessing ? claimedBlessings.includes(ins.blessing.id) : false;
      const msg = pickLoc(ins.text, lang);
      onInspectLandmark?.(ins, msg, Boolean(ins.blessing && !already));
      return true;
    }
    const comp = companions.find((c) => c.x === x && c.y === y);
    if (comp) {
      onTalkToHero(comp.heroId);
      return true;
    }
    return false;
  };

  const handleStepOrInteract = (dx: number, dy: number) => {
    if (transitioningRef.current) return;
    if (dx < 0) setFacingLeft(true);
    if (dx > 0) setFacingLeft(false);
    walkQueueRef.current = [];
    pendingInteractRef.current = null;
    const nx = posRef.current.x + dx;
    const ny = posRef.current.y + dy;
    if (ny < 0 || ny >= gridRows || nx < 0 || nx >= gridCols) return;
    if (!isTileBlocked(nx, ny)) {
      posRef.current = { x: nx, y: ny };
      if (room.grid[ny][nx] === 'E' && (onExitToOverworld || inPrologue)) {
        leaveThroughGateRef.current();
        return;
      }
      const door = room.doors.find((d) => d.x === nx && d.y === ny);
      if (door) transitionToRoom(door);
      return;
    }
    interactAt(nx, ny);
  };

  const handleSpaceInteract = () => {
    const { x, y } = posRef.current;
    const dirs = [
      { x: x + (facingLeft ? -1 : 1), y },
      { x, y: y - 1 },
      { x, y: y + 1 },
      { x: x + (facingLeft ? 1 : -1), y },
    ];
    for (const d of dirs) {
      if (interactAt(d.x, d.y)) return;
    }
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const apply = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width));
      const h = Math.max(180, Math.round(rect.height));
      setViewSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        handleStepOrInteract(0, -1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleStepOrInteract(0, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        handleStepOrInteract(-1, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleStepOrInteract(1, 0);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleSpaceInteract();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Main 60fps canvas loop: smooth walking, wandering NPCs, scrolling camera, Y-sorted rendering!
  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();

    const drawNamePill = (
      ctx: CanvasRenderingContext2D,
      text: string,
      cx: number,
      cy: number,
      bg = 'rgba(15, 23, 42, 0.88)',
      border = 'rgba(148, 163, 184, 0.45)',
      fg = '#f8fafc'
    ) => {
      ctx.font = 'bold 10.5px sans-serif';
      const w = ctx.measureText(text).width + 12;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(cx - w / 2, cy - 8, w, 16, 4);
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, cx, cy + 0.5);
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const canvas = canvasRef.current;
      if (!canvas) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Advance Kaelen walk queue smoothly
      if (walkQueueRef.current.length > 0 && !transitioningRef.current) {
        const next = walkQueueRef.current[0];
        const dx = next.x - drawPosRef.current.x;
        const dy = next.y - drawPosRef.current.y;
        const dist = Math.hypot(dx, dy);
        if (dx < -0.05) setFacingLeft(true);
        if (dx > 0.05) setFacingLeft(false);
        const speed = 6.2;
        if (dist <= speed * dt) {
          drawPosRef.current = { x: next.x, y: next.y };
          posRef.current = { x: next.x, y: next.y };
          walkQueueRef.current.shift();
          if (room.grid[next.y]?.[next.x] === 'E') {
            walkQueueRef.current = [];
            leaveThroughGateRef.current();
          } else {
            const door = room.doors.find((d) => d.x === next.x && d.y === next.y);
            if (door) {
              transitionToRoom(door);
            } else if (walkQueueRef.current.length === 0 && pendingInteractRef.current) {
              const target = pendingInteractRef.current;
              pendingInteractRef.current = null;
              interactAt(target.x, target.y);
            }
          }
        } else {
          drawPosRef.current.x += (dx / dist) * speed * dt;
          drawPosRef.current.y += (dy / dist) * speed * dt;
        }
      } else {
        drawPosRef.current.x += (posRef.current.x - drawPosRef.current.x) * Math.min(1, dt * 16);
        drawPosRef.current.y += (posRef.current.y - drawPosRef.current.y) * Math.min(1, dt * 16);
      }

      // 2. Gentle wandering NPC patrol updates
      for (const npc of room.npcs) {
        if (!npc.patrol || npc.patrol.length < 2) continue;
        const rt = npcRuntimeRef.current.get(npc.id);
        if (!rt) continue;
        if (now >= rt.nextMoveAt) {
          const nextIdx = (rt.wpIdx + 1) % npc.patrol.length;
          const wp = npc.patrol[nextIdx];
          const kDist = Math.abs(posRef.current.x - wp.x) + Math.abs(posRef.current.y - wp.y);
          if (kDist > 0 && isLivingTileWalkable(room, wp.x, wp.y)) {
            rt.x = wp.x;
            rt.y = wp.y;
            rt.wpIdx = nextIdx;
          }
          rt.nextMoveAt = now + 2400 + ((npc.id.length * 313) % 1200);
        }
        rt.drawX += (rt.x - rt.drawX) * Math.min(1, dt * 4.5);
        rt.drawY += (rt.y - rt.drawY) * Math.min(1, dt * 4.5);
      }

      // 3. Smooth scrolling camera centered on Kaelen (clamped to map, centered if interior < viewport!)
      const worldW = gridCols * TILE_PX;
      const worldH = gridRows * TILE_PX;
      const targetCamX =
        worldW <= viewW
          ? -(viewW - worldW) / 2
          : Math.max(0, Math.min(worldW - viewW, (drawPosRef.current.x + 0.5) * TILE_PX - viewW / 2));
      const targetCamY =
        worldH <= viewH
          ? -(viewH - worldH) / 2
          : Math.max(0, Math.min(worldH - viewH, (drawPosRef.current.y + 0.5) * TILE_PX - viewH / 2));

      camRef.current.x += (targetCamX - camRef.current.x) * Math.min(1, dt * 10);
      camRef.current.y += (targetCamY - camRef.current.y) * Math.min(1, dt * 10);
      // Snap immediately if interior switch jumped far
      if (Math.hypot(targetCamX - camRef.current.x, targetCamY - camRef.current.y) > 400) {
        camRef.current.x = targetCamX;
        camRef.current.y = targetCamY;
      }

      // Clear backdrop (deep cozy obsidian for interiors, biome-matched backdrop for exterior)
      ctx.fillStyle = room.backdropColor ?? (room.isInterior ? '#0b0f1c' : '#132518');
      ctx.fillRect(0, 0, viewW, viewH);

      ctx.save();
      ctx.translate(-Math.round(camRef.current.x), -Math.round(camRef.current.y));

      // 4. Draw Ground Tiles
      const tileImgFor = (ch: string): HTMLImageElement | null => {
        const override = room.tileOverrides?.[ch];
        if (override) return loadCachedImg(override);
        if (ch === '=') return loadCachedImg('./chronicles/tiles/town/cobble.png');
        if (ch === 'r') return loadCachedImg('./chronicles/tiles/road.png');
        if (ch === 's') return loadCachedImg('./chronicles/tiles/coast/plains.png');
        if (ch === 'P') return loadCachedImg('./chronicles/tiles/coast/woods.png');
        if (ch === 'd') return loadCachedImg('./chronicles/tiles/town/wood_floor.png');
        if (ch === 'w') return loadCachedImg('./chronicles/tiles/wall.png');
        if (ch === '~') {
          return loadCachedImg(
            room.waterStyle === 'coast' ? './chronicles/tiles/coast/water.png' : './chronicles/tiles/water.png'
          );
        }
        if (ch === 'B') return loadCachedImg('./chronicles/tiles/bridge.png');
        if (ch === 'T') return loadCachedImg('./chronicles/tiles/woods.png');
        if (ch === '#') {
          return loadCachedImg(
            room.isInterior ? './chronicles/tiles/town/interior_wall.png' : './chronicles/tiles/wall.png'
          );
        }
        if (ch === 'o') return loadCachedImg('./chronicles/tiles/town/wood_floor.png');
        if (ch === 'm') return loadCachedImg('./chronicles/tiles/town/chapel_floor.png');
        if (ch === 'S') return loadCachedImg('./chronicles/tiles/shrine.png');
        if (ch === 'D') {
          return loadCachedImg(
            room.isInterior ? './chronicles/tiles/town/wood_floor.png' : './chronicles/tiles/town/cobble.png'
          );
        }
        if (ch === 'E') return loadCachedImg('./chronicles/tiles/road.png');
        if (ch === 'W') {
          return loadCachedImg(
            room.isInterior
              ? './chronicles/tiles/town/wood_floor.png'
              : room.waterStyle === 'coast'
                ? './chronicles/tiles/town/cobble.png'
                : './chronicles/tiles/plains.png'
          );
        }
        return loadCachedImg('./chronicles/tiles/plains.png');
      };

      const startCol = Math.max(0, Math.floor(camRef.current.x / TILE_PX) - 1);
      const endCol = Math.min(gridCols - 1, Math.ceil((camRef.current.x + viewW) / TILE_PX) + 1);
      const startRow = Math.max(0, Math.floor(camRef.current.y / TILE_PX) - 1);
      const endRow = Math.min(gridRows - 1, Math.ceil((camRef.current.y + viewH) / TILE_PX) + 1);

      // Deferred top-layer UI labels (drawn AFTER all ground tiles & entities so nothing ever clips them!)
      const topLabels: Array<() => void> = [];

      for (let y = startRow; y <= endRow; y++) {
        for (let x = startCol; x <= endCol; x++) {
          const ch = room.grid[y][x];
          const px = x * TILE_PX;
          const py = y * TILE_PX;
          const img = tileImgFor(ch);
          if (img) {
            ctx.drawImage(img, px, py, TILE_PX, TILE_PX);
          } else {
            ctx.fillStyle = ch === '~' ? '#1d4ed8' : ch === '#' ? '#334155' : '#3f6212';
            ctx.fillRect(px, py, TILE_PX, TILE_PX);
          }

          // Soft organic edge-shading where grass borders cobblestone/road so paths blend naturally
          if (ch === '.') {
            const isPath = (tx: number, ty: number) => {
              const t = room.grid[ty]?.[tx];
              return t === '=' || t === 'r' || t === 'D';
            };
            ctx.fillStyle = 'rgba(15, 23, 12, 0.16)';
            if (isPath(x, y - 1)) ctx.fillRect(px, py, TILE_PX, 4);
            if (isPath(x, y + 1)) ctx.fillRect(px, py + TILE_PX - 4, TILE_PX, 4);
            if (isPath(x - 1, y)) ctx.fillRect(px, py, 4, TILE_PX);
            if (isPath(x + 1, y)) ctx.fillRect(px + TILE_PX - 4, py, 4, TILE_PX);
          }

          // Animated water / ice / lava shimmer + shoreline edge accent on all 4 edges
          if (ch === '~') {
            if (room.waterStyle === 'lava') {
              const pulse = 0.12 + Math.sin(now / 420 + x * 0.8 + y * 0.9) * 0.08;
              ctx.fillStyle = `rgba(251, 146, 60, ${pulse.toFixed(2)})`;
              ctx.fillRect(px, py, TILE_PX, TILE_PX);
              const isLand = (tx: number, ty: number) => {
                const t = room.grid[ty]?.[tx];
                return Boolean(t && t !== '~' && t !== 'B' && t !== 'd');
              };
              ctx.fillStyle = 'rgba(234, 88, 12, 0.42)';
              if (isLand(x - 1, y)) ctx.fillRect(px, py, 4, TILE_PX);
              if (isLand(x + 1, y)) ctx.fillRect(px + TILE_PX - 4, py, 4, TILE_PX);
              if (isLand(x, y - 1)) ctx.fillRect(px, py, TILE_PX, 4);
              if (isLand(x, y + 1)) ctx.fillRect(px, py + TILE_PX - 4, TILE_PX, 4);
            } else if (room.waterStyle === 'ice') {
              const glint = 0.06 + Math.sin(now / 700 + x * 0.6 + y * 0.7) * 0.04;
              ctx.fillStyle = `rgba(224, 242, 254, ${glint.toFixed(2)})`;
              ctx.fillRect(px, py, TILE_PX, TILE_PX);
              const isLand = (tx: number, ty: number) => {
                const t = room.grid[ty]?.[tx];
                return Boolean(t && t !== '~' && t !== 'B' && t !== 'd');
              };
              ctx.fillStyle = 'rgba(241, 245, 249, 0.48)';
              if (isLand(x - 1, y)) ctx.fillRect(px, py, 4, TILE_PX);
              if (isLand(x + 1, y)) ctx.fillRect(px + TILE_PX - 4, py, 4, TILE_PX);
              if (isLand(x, y - 1)) ctx.fillRect(px, py, TILE_PX, 4);
              if (isLand(x, y + 1)) ctx.fillRect(px, py + TILE_PX - 4, TILE_PX, 4);
            } else {
              const shimmer = 0.08 + Math.sin(now / 480 + x * 0.9 + y * 1.1) * 0.05;
              ctx.fillStyle = `rgba(186, 230, 253, ${shimmer.toFixed(2)})`;
              ctx.fillRect(px, py, TILE_PX, TILE_PX);
              const isLand = (tx: number, ty: number) => {
                const t = room.grid[ty]?.[tx];
                return Boolean(t && t !== '~' && t !== 'B' && t !== 'd');
              };
              ctx.fillStyle = 'rgba(224, 242, 254, 0.34)';
              if (isLand(x - 1, y)) ctx.fillRect(px, py, 4, TILE_PX);
              if (isLand(x + 1, y)) ctx.fillRect(px + TILE_PX - 4, py, 4, TILE_PX);
              if (isLand(x, y - 1)) ctx.fillRect(px, py, TILE_PX, 4);
              if (isLand(x, y + 1)) ctx.fillRect(px, py + TILE_PX - 4, TILE_PX, 4);
            }
          }

          // Subtle wooden pier edge railing shadow over water
          if (ch === 'd') {
            ctx.fillStyle = 'rgba(41, 24, 12, 0.35)';
            if (room.grid[y]?.[x - 1] === '~') ctx.fillRect(px, py, 3, TILE_PX);
            if (room.grid[y]?.[x + 1] === '~') ctx.fillRect(px + TILE_PX - 3, py, 3, TILE_PX);
            if (room.grid[y + 1]?.[x] === '~') ctx.fillRect(px, py + TILE_PX - 4, TILE_PX, 4);
          }

          // Special interactable floor accents
          if (ch === 'S') {
            const glow = 0.28 + Math.sin(now / 280) * 0.16;
            ctx.fillStyle = `rgba(250, 204, 21, ${glow})`;
            ctx.beginPath();
            ctx.arc(px + TILE_PX / 2, py + TILE_PX / 2, 20, 0, Math.PI * 2);
            ctx.fill();
            if (promotableCount > 0) {
              const bob = Math.sin(now / 180) * 2.5;
              ctx.fillStyle = '#facc15';
              ctx.beginPath();
              ctx.arc(px + TILE_PX - 10, py + 10 + bob, 9, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#0f172a';
              ctx.font = 'bold 11px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('!', px + TILE_PX - 10, py + 10.5 + bob);
            }
          } else if (ch === 'W') {
            const tent =
              loadCachedImg('./chronicles/tiles/town/prop_war_tent.png') ??
              loadCachedImg('./chronicles/tiles/town/tent.png');
            if (tent && !room.isInterior) {
              ctx.save();
              ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
              ctx.shadowOffsetX = 3;
              ctx.shadowOffsetY = 4;
              ctx.shadowBlur = 5;
              ctx.drawImage(tent, px - 22, py - 42, TILE_PX + 44, TILE_PX + 44);
              ctx.restore();
            } else {
              // Strategy Map Table inside Elder's Hall / Harbormaster's Villa
              ctx.fillStyle = '#78350f';
              ctx.fillRect(px + 6, py + 10, TILE_PX - 12, TILE_PX - 18);
              ctx.fillStyle = '#fef3c7';
              ctx.fillRect(px + 10, py + 14, TILE_PX - 20, TILE_PX - 26);
            }
            topLabels.push(() =>
              drawNamePill(ctx, '⛺ War Tent', px + TILE_PX / 2, py + TILE_PX + 8, 'rgba(127, 29, 29, 0.92)', '#fca5a5', '#fef2f2')
            );
          } else if (ch === 'F') {
            // Cozy ringed stone firepit with crossed logs, flickering flame tongues & warm radial light
            const fcx = px + TILE_PX / 2;
            const fcy = py + TILE_PX / 2 + 4;
            const flicker = Math.sin(now / 110) * 2.2;
            const sway = Math.sin(now / 150) * 1.8;
            const fGrad = ctx.createRadialGradient(fcx, fcy - 4, 4, fcx, fcy - 4, 38 + flicker);
            fGrad.addColorStop(0, 'rgba(251, 146, 60, 0.36)');
            fGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
            ctx.fillStyle = fGrad;
            ctx.beginPath();
            ctx.arc(fcx, fcy - 4, 38 + flicker, 0, Math.PI * 2);
            ctx.fill();
            // Dark ash bed + stone ring
            ctx.fillStyle = '#1c1917';
            ctx.beginPath();
            ctx.ellipse(fcx, fcy + 4, 15, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            for (let i = 0; i < 8; i++) {
              const a = (i * Math.PI * 2) / 8;
              ctx.fillStyle = i % 2 === 0 ? '#78716c' : '#57534e';
              ctx.beginPath();
              ctx.ellipse(fcx + Math.cos(a) * 14, fcy + 4 + Math.sin(a) * 6.5, 4.5, 3, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            // Crossed charred logs
            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 4.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(fcx - 10, fcy + 7);
            ctx.lineTo(fcx + 10, fcy + 1);
            ctx.moveTo(fcx + 10, fcy + 7);
            ctx.lineTo(fcx - 10, fcy + 1);
            ctx.stroke();
            // Outer orange flame teardrop
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.moveTo(fcx - 8, fcy + 3);
            ctx.quadraticCurveTo(fcx - 10, fcy - 9, fcx + sway, fcy - 17 - flicker * 0.6);
            ctx.quadraticCurveTo(fcx + 10, fcy - 9, fcx + 8, fcy + 3);
            ctx.closePath();
            ctx.fill();
            // Inner bright gold core
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.moveTo(fcx - 4.5, fcy + 2);
            ctx.quadraticCurveTo(fcx - 5, fcy - 5, fcx + sway * 0.5, fcy - 10 - flicker * 0.4);
            ctx.quadraticCurveTo(fcx + 5, fcy - 5, fcx + 4.5, fcy + 2);
            ctx.closePath();
            ctx.fill();
            // Two tiny rising ember sparks
            const sp1 = ((now / 700) % 1);
            const sp2 = (((now + 350) / 700) % 1);
            ctx.fillStyle = `rgba(253, 224, 71, ${(1 - sp1).toFixed(2)})`;
            ctx.fillRect(fcx - 3 + Math.sin(sp1 * 6) * 3, fcy - 12 - sp1 * 14, 2, 2);
            ctx.fillStyle = `rgba(251, 146, 60, ${(1 - sp2).toFixed(2)})`;
            ctx.fillRect(fcx + 4 + Math.cos(sp2 * 6) * 3, fcy - 10 - sp2 * 14, 2, 2);
            topLabels.push(() =>
              drawNamePill(ctx, '🔥 Campfire', fcx, py + TILE_PX + 8, 'rgba(124, 45, 18, 0.92)', '#fdba74', '#ffedd5')
            );
          } else if (ch === 'D') {
            // Subtle warm doormat inside interiors only (no arrows on exterior doors — let players explore naturally!)
            if (room.isInterior) {
              ctx.fillStyle = 'rgba(180, 83, 9, 0.35)';
              ctx.fillRect(px + 8, py + 12, TILE_PX - 16, TILE_PX - 20);
            }
          } else if (ch === 'E') {
            const pulse = 0.45 + Math.sin(now / 280) * 0.25;
            const alarm = prologueStage === 'alarm';
            ctx.fillStyle = alarm
              ? `rgba(248, 113, 113, ${pulse * 0.55})`
              : `rgba(56, 189, 248, ${pulse * 0.45})`;
            ctx.fillRect(px + 4, py + 4, TILE_PX - 8, TILE_PX - 8);
          }
        }
      }

      // Overworld Exit banner (if defined on this exterior room)
      if (!room.isInterior && room.exitBanner) {
        const eb = room.exitBanner;
        const alarm = prologueStage === 'alarm';
        const peaceful = prologueStage === 'peaceful';
        const banner = alarm
          ? lang === 'es'
            ? '⚔ ¡Marcha al sur!'
            : lang === 'pt'
              ? '⚔ Marche ao sul!'
              : '⚔ March south!'
          : peaceful
            ? lang === 'es'
              ? 'Puerta Sur'
              : lang === 'pt'
                ? 'Portão Sul'
                : 'South Gate'
            : pickLoc(eb.label, lang);
        topLabels.push(() =>
          drawNamePill(
            ctx,
            banner,
            eb.x * TILE_PX,
            eb.y * TILE_PX,
            alarm ? 'rgba(127, 29, 29, 0.92)' : 'rgba(12, 74, 110, 0.92)',
            alarm ? '#fecaca' : '#38bdf8',
            alarm ? '#f87171' : '#e0f2fe'
          )
        );
      }

      // 5. Build Y-Sorted Render List (Buildings, Props, Inspectables, NPCs, Quest Hero, Companions, Kaelen)
      type DrawItem = { sortY: number; draw: () => void };
      const drawList: DrawItem[] = [];

      for (const prop of room.props) {
        const sy = prop.sortY ?? prop.y + prop.tileH - 0.15;
        drawList.push({
          sortY: sy,
          draw: () => {
            const img = loadCachedImg(prop.spriteUrl);
            if (!img) return;
            const waveBob = prop.bobbing ? Math.sin(now / 520 + prop.x) * 3 : 0;
            // Tight silhouette contact shadow (follows exact building base instead of a floating oval!)
            ctx.save();
            ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
            ctx.shadowOffsetX = 3;
            ctx.shadowOffsetY = 4;
            ctx.shadowBlur = 5;
            ctx.drawImage(
              img,
              prop.x * TILE_PX,
              prop.y * TILE_PX + waveBob,
              prop.tileW * TILE_PX,
              prop.tileH * TILE_PX
            );
            ctx.restore();
            if (prop.lanternGlow) {
              const g = 0.22 + Math.sin(now / 200 + prop.x) * 0.07;
              const lx = (prop.x + prop.tileW / 2) * TILE_PX;
              const ly = (prop.y + 0.55) * TILE_PX;
              const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, 58);
              grad.addColorStop(0, `rgba(253, 224, 71, ${(g * 1.4).toFixed(2)})`);
              grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(lx, ly, 58, 0, Math.PI * 2);
              ctx.fill();
            }
          },
        });
      }

      // Inspectables (hidden mill chest, anvil — lore landmarks like the fountain are clicked directly without a floating icon!)
      for (const ins of room.inspectables) {
        if (!ins.blessing) continue;
        const claimed = claimedBlessings.includes(ins.blessing.id);
        drawList.push({
          sortY: ins.y + 0.7,
          draw: () => {
            const cx = ins.x * TILE_PX + TILE_PX / 2;
            const cy = ins.y * TILE_PX + TILE_PX / 2;
            const bob = Math.sin(now / 240 + ins.x) * 2;
            if (!claimed) {
              const chestImg = loadCachedImg('./chronicles/tiles/town/chest.png');
              if (chestImg) {
                ctx.drawImage(chestImg, cx - 22, cy - 22 + bob * 0.4, 44, 44);
              }
              drawNamePill(ctx, `✨ ${pickLoc(ins.title, lang)}`, cx, cy + 26, 'rgba(120, 53, 15, 0.92)', '#facc15', '#fef08a');
            }
          },
        });
      }

      // Standing & Wandering Villager NPCs
      for (const npc of room.npcs) {
        const rt = npcRuntimeRef.current.get(npc.id);
        const nx = rt ? rt.drawX : npc.x;
        const ny = rt ? rt.drawY : npc.y;
        drawList.push({
          sortY: ny + 0.85,
          draw: () => {
            const cx = nx * TILE_PX + TILE_PX / 2;
            const footY = ny * TILE_PX + TILE_PX - 4;
            const bob = Math.sin(now / 290 + nx * 1.3 + ny) * 1.4;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
            ctx.beginPath();
            ctx.ellipse(cx, footY, 15, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            const sp = loadCachedImg(`./chronicles/sprites/${npc.spriteKey}.png`);
            if (sp) {
              const sz = 54;
              ctx.drawImage(sp, cx - sz / 2, footY - sz + 4 + bob, sz, sz);
            }
            drawNamePill(ctx, pickLoc(npc.name, lang), cx, footY + 9);
          },
        });
      }

      // Active Recruitment Quest Hero (Sera in Chapel, Rowan by Watchtower!)
      if (activeQuest && questCoordInRoom) {
        drawList.push({
          sortY: questCoordInRoom.y + 0.88,
          draw: () => {
            const cx = questCoordInRoom.x * TILE_PX + TILE_PX / 2;
            const footY = questCoordInRoom.y * TILE_PX + TILE_PX - 4;
            const bob = Math.sin(now / 220) * 2;
            ctx.strokeStyle = `rgba(250, 204, 21, ${(0.55 + Math.sin(now / 180) * 0.35).toFixed(2)})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(cx, footY, 20, 7, 0, 0, Math.PI * 2);
            ctx.stroke();
            const sk = resolveHeroSpriteKey(activeQuest.heroId, progress);
            const hImg =
              loadCachedImg(`./chronicles/sprites/${sk}.png`) ??
              loadCachedImg(`./chronicles/sprites/${activeQuest.heroId}.png`);
            if (hImg) {
              const sz = 58;
              ctx.drawImage(hImg, cx - sz / 2, footY - sz + 4 + bob, sz, sz);
            }
            // Pulsing Gold "!" Recruit Quest Badge
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(cx, footY - 56 + bob, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('!', cx, footY - 55 + bob);
            drawNamePill(
              ctx,
              CHRONICLES_HERO_BOOKS[activeQuest.heroId].name.split(' ')[0],
              cx,
              footY + 9,
              'rgba(120, 53, 15, 0.94)',
              '#facc15',
              '#fef08a'
            );
          },
        });
      }

      // Recruited Party Companions (showing their current Promoted/Ascended/Paragon sprites!)
      for (const c of companions) {
        drawList.push({
          sortY: c.y + 0.85,
          draw: () => {
            const cx = c.x * TILE_PX + TILE_PX / 2;
            const footY = c.y * TILE_PX + TILE_PX - 4;
            const bob = Math.sin(now / 320 + c.x * 1.4 + c.y) * 1.4;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.beginPath();
            ctx.ellipse(cx, footY, 15, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            const sk = resolveHeroSpriteKey(c.heroId, progress);
            const sp =
              loadCachedImg(`./chronicles/sprites/${sk}.png`) ??
              loadCachedImg(`./chronicles/sprites/${c.heroId}.png`);
            if (sp) {
              const sz = 54;
              ctx.drawImage(sp, cx - sz / 2, footY - sz + 4 + bob, sz, sz);
            }
            drawNamePill(ctx, CHRONICLES_HERO_BOOKS[c.heroId].name.split(' ')[0], cx, footY + 9);
          },
        });
      }

      // Solo Kaelen
      drawList.push({
        sortY: drawPosRef.current.y + 0.9,
        draw: () => {
          const kx = drawPosRef.current.x * TILE_PX + TILE_PX / 2;
          const ky = drawPosRef.current.y * TILE_PX + TILE_PX - 4;
          const moving = walkQueueRef.current.length > 0;
          const bob = Math.sin(now / (moving ? 95 : 220)) * (moving ? 3 : 1.5);
          const glow = 0.65 + Math.sin(now / 180) * 0.35;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
          ctx.beginPath();
          ctx.ellipse(kx, ky, 16, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(250, 204, 21, ${glow})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(kx, ky, 19, 6.5, 0, 0, Math.PI * 2);
          ctx.stroke();

          const kImg =
            loadCachedImg(`./chronicles/sprites/${kaelenSpriteKey}.png`) ??
            loadCachedImg('./chronicles/sprites/kaelen.png');
          if (kImg) {
            const sz = 58;
            ctx.save();
            if (facingLeft) {
              ctx.translate(kx + sz / 2, ky - sz + 6 + bob);
              ctx.scale(-1, 1);
              ctx.drawImage(kImg, 0, 0, sz, sz);
            } else {
              ctx.drawImage(kImg, kx - sz / 2, ky - sz + 6 + bob, sz, sz);
            }
            ctx.restore();
          }
        },
      });

      drawList.sort((a, b) => a.sortY - b.sortY);
      for (const item of drawList) item.draw();

      // Subtle quest "!" cue above a building door ONLY when a required recruitment quest awaits inside
      for (const door of room.doors) {
        if (questRoomId && door.targetRoomId === questRoomId) {
          const bob = Math.sin(now / 200) * 2.5;
          const dx = door.x * TILE_PX + TILE_PX / 2;
          const dy = door.y * TILE_PX - 6 + bob;
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(dx, dy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('!', dx, dy + 0.5);
        }
      }
      for (const drawLbl of topLabels) drawLbl();

      ctx.restore();

      if (prologueStage === 'alarm') {
        for (let i = 0; i < 8; i++) {
          const drift = (now / 32 + i * 58) % 210;
          const sx = viewW - 24 - drift * 1.6;
          const sy = 36 + ((i * 70) % (viewH - 70));
          const r = 16 + (drift / 210) * 28;
          ctx.fillStyle = `rgba(15, 23, 42, ${Math.max(0.04, 0.38 - (drift / 210) * 0.32)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Room Fade-to-Black overlay during door transitions
      if (fadeAlpha > 0) {
        ctx.fillStyle = `rgba(4, 8, 18, ${fadeAlpha})`;
        ctx.fillRect(0, 0, viewW, viewH);
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [
    room,
    gridCols,
    gridRows,
    companions,
    facingLeft,
    promotableCount,
    activeQuest,
    questRoomId,
    questCoordInRoom,
    claimedBlessings,
    kaelenSpriteKey,
    progress,
    highestCleared,
    lang,
    fadeAlpha,
    prologueStage,
    viewW,
    viewH,
  ]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (transitioningRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * viewW;
    const vy = ((e.clientY - rect.top) / rect.height) * viewH;
    const tx = Math.floor((vx + camRef.current.x) / TILE_PX);
    const ty = Math.floor((vy + camRef.current.y) / TILE_PX);
    if (tx < 0 || ty < 0 || tx >= gridCols || ty >= gridRows) return;

    const dist = Math.abs(posRef.current.x - tx) + Math.abs(posRef.current.y - ty);
    if (dist <= 1 && isTileBlocked(tx, ty)) {
      interactAt(tx, ty);
      return;
    }

    if (!isTileBlocked(tx, ty)) {
      const path = findGridWalkPath(gridCols, gridRows, posRef.current, { x: tx, y: ty }, (x, y) => !isTileBlocked(x, y));
      if (path.length > 0) {
        walkQueueRef.current = path;
        pendingInteractRef.current = null;
      }
      return;
    }

    // Clicked an NPC, building door, chest, or landmark -> walk to closest adjacent open tile & interact!
    const adjs = [
      { x: tx, y: ty + 1 },
      { x: tx, y: ty - 1 },
      { x: tx - 1, y: ty },
      { x: tx + 1, y: ty },
    ].filter((c) => c.x >= 0 && c.y >= 0 && c.x < gridCols && c.y < gridRows && !isTileBlocked(c.x, c.y));

    let bestPath: ChroniclesCoord[] | null = null;
    for (const adj of adjs) {
      const p = findGridWalkPath(gridCols, gridRows, posRef.current, adj, (x, y) => !isTileBlocked(x, y));
      if (p.length > 0 && (!bestPath || p.length < bestPath.length)) {
        bestPath = p;
      }
    }
    if (bestPath) {
      walkQueueRef.current = bestPath;
      pendingInteractRef.current = { x: tx, y: ty };
    } else if (dist <= 1) {
      interactAt(tx, ty);
    }
  };

  return (
    <div
      className="chronicles-living-wrap"
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: '100%' }}
    >
      {/* Top Standing Act Goal & Room Status Strip */}
      <div
        className="chronicles-stage-header"
        style={{
          width: 'min(980px, 100%)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          padding: '8px 14px',
          borderRadius: 10,
          background: 'rgba(15, 23, 42, 0.88)',
          border: '1px solid rgba(250, 204, 21, 0.3)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <strong style={{ color: prologueStage === 'alarm' ? '#f87171' : '#fef08a', fontSize: '0.92rem' }}>
            {prologueStage === 'alarm' ? '🚨' : room.isInterior ? '🏛' : '🏘'} {pickLoc(room.name, lang)}
          </strong>
          {objective && (
            <span style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
              • {objective.text}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {room.isInterior && room.doors[0] && (
            <button
              className="btn ghost"
              style={{ padding: '4px 10px', fontSize: '0.78rem' }}
              onClick={() => transitionToRoom(room.doors[0])}
            >
              ↩ {pickLoc(room.doors[0].label, lang)}
            </button>
          )}
          {!room.isInterior && onExitToOverworld && !inPrologue && (
            <button
              className="btn gold"
              style={{ padding: '4px 12px', fontSize: '0.78rem' }}
              onClick={onExitToOverworld}
            >
              🗺 {t('chronicles.overworldMap')}
            </button>
          )}
        </div>
      </div>

      {/* Living town canvas. On a phone the stage grows taller so tiles stay large enough to tap. */}
      <div ref={stageRef} className="chronicles-living-stage">
        <canvas
          ref={canvasRef}
          width={viewW}
          height={viewH}
          onClick={handleCanvasClick}
          style={{ width: '100%', height: '100%', display: 'block', cursor: 'pointer', touchAction: 'manipulation' }}
        />
        {toast && (
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'rgba(15, 23, 42, 0.94)',
              border: '1px solid #facc15',
              color: '#fef08a',
              padding: '6px 14px',
              borderRadius: 999,
              fontSize: '0.8rem',
              fontWeight: 700,
              pointerEvents: 'none',
              zIndex: 6,
            }}
          >
            {toast}
          </div>
        )}
        <ChroniclesTouchPad
          onStep={handleStepOrInteract}
          onInteract={handleSpaceInteract}
          interactLabel={t('chronicles.padTalk')}
          upLabel={t('chronicles.padUp')}
          downLabel={t('chronicles.padDown')}
          leftLabel={t('chronicles.padLeft')}
          rightLabel={t('chronicles.padRight')}
        />
      </div>

      {/* Compact Navigation Hint (hidden on touch/compact mobile screens so the map stays huge!) */}
      <div
        className="chronicles-hint-bar"
        style={{
          width: 'min(980px, 100%)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '0.76rem',
          color: '#94a3b8',
        }}
      >
        <span style={{ color: prologueStage === 'alarm' ? '#fecaca' : undefined }}>
          {prologueHint ?? t('chronicles.livingTownHint')}
        </span>
      </div>
    </div>
  );
}
