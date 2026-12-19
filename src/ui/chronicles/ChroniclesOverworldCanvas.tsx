import { useEffect, useMemo, useRef, useState } from 'react';
import { getChroniclesBattleById } from '@/engine/chronicles/battles';
import { pickLoc } from '@/engine/chronicles/worldData';
import {
  ALL_TRILOGY_TOWNS,
  BOOK_WORLD_CONFIGS,
  getActiveTrilogyQuestInTown,
  getBlockingTrilogyQuestForBattle,
  getHighestTrilogyClearedNumber,
  getTrilogyObjective,
  type TrilogyTownId,
} from '@/engine/chronicles/worldDataTrilogy';
import type {
  ChroniclesBook,
  ChroniclesCoord,
  ChroniclesProgress,
} from '@/engine/chronicles/types';
import { useI18n } from '@/i18n';
import { ChroniclesTouchPad } from '@/ui/chronicles/ChroniclesTouchPad';

interface ChroniclesOverworldCanvasProps {
  activeBook: ChroniclesBook;
  onSelectBook: (book: ChroniclesBook) => void;
  progress: ChroniclesProgress;
  devMode: boolean;
  kaelenSpriteKey: string;
  onEnterTown: (townId: TrilogyTownId) => void;
  onTriggerBattle: (battleId: string) => void;
  onOpenWarTent: () => void;
  onSaveOverworldPos: (pos: ChroniclesCoord) => void;
}

interface LandmarkNode {
  key: string;
  kind: 'town' | 'battle';
  px: number;
  py: number;
  townId?: TrilogyTownId;
  battleNumber?: number;
  battleId?: string;
  overworldPos: ChroniclesCoord;
}

const CANVAS_W = 1024;
const CANVAS_H = 576;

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

export function ChroniclesOverworldCanvas({
  activeBook,
  onSelectBook,
  progress,
  devMode,
  kaelenSpriteKey,
  onEnterTown,
  onTriggerBattle,
  onOpenWarTent,
  onSaveOverworldPos,
}: ChroniclesOverworldCanvasProps) {
  const { t, lang } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const bookCfg = BOOK_WORLD_CONFIGS[activeBook];
  const highestCleared = getHighestTrilogyClearedNumber(progress);
  const nextBattleNum = Math.min(75, highestCleared + 1);
  const objective = getTrilogyObjective(activeBook, progress, lang);

  // Build lookup of all 30 painted landmarks for the currently active Book continent
  const landmarks = useMemo<LandmarkNode[]>(() => {
    const map = new Map<string, LandmarkNode>();
    for (const t of bookCfg.towns) {
      map.set(`town:${t.id}`, {
        key: `town:${t.id}`,
        kind: 'town',
        px: (t.mapPos.x / 100) * CANVAS_W,
        py: (t.mapPos.y / 100) * CANVAS_H,
        townId: t.id,
        overworldPos: t.overworldPos,
      });
    }
    for (const b of bookCfg.battleNodes) {
      map.set(`battle:${b.battleNumber}`, {
        key: `battle:${b.battleNumber}`,
        kind: 'battle',
        px: (b.mapPos.x / 100) * CANVAS_W,
        py: (b.mapPos.y / 100) * CANVAS_H,
        battleNumber: b.battleNumber,
        battleId: b.battleId,
        overworldPos: { x: b.x, y: b.y },
      });
    }
    return bookCfg.routeOrder.map((k) => map.get(k)!).filter(Boolean);
  }, [bookCfg]);

  const isLandmarkUnlocked = (lm: LandmarkNode): boolean => {
    if (devMode) return true;
    if (lm.kind === 'town' && lm.townId) {
      return highestCleared >= ALL_TRILOGY_TOWNS[lm.townId].unlockAfterBattle;
    }
    if (lm.kind === 'battle' && lm.battleNumber) {
      return lm.battleNumber <= nextBattleNum;
    }
    return false;
  };

  const resolveStartIndex = (): number => {
    if (progress.overworldPos) {
      const exact = landmarks.findIndex(
        (l) =>
          l.overworldPos.x === progress.overworldPos!.x &&
          l.overworldPos.y === progress.overworldPos!.y
      );
      if (exact >= 0) return exact;
    }
    if (progress.currentTownId) {
      const tIdx = landmarks.findIndex((l) => l.townId === progress.currentTownId);
      if (tIdx >= 0) return tIdx;
    }
    // Default to the first unlocked town or first landmark on this Book continent
    const firstUnlockedTown = landmarks.findIndex((l) => l.kind === 'town' && isLandmarkUnlocked(l));
    if (firstUnlockedTown >= 0) return firstUnlockedTown;
    const firstUnlocked = landmarks.findIndex((l) => isLandmarkUnlocked(l));
    return firstUnlocked >= 0 ? firstUnlocked : 0;
  };

  const startIdx = resolveStartIndex();
  const curIdxRef = useRef<number>(startIdx);
  const drawPosRef = useRef<{ x: number; y: number }>({
    x: landmarks[startIdx]?.px ?? CANVAS_W / 2,
    y: landmarks[startIdx]?.py ?? CANVAS_H / 2,
  });
  const travelQueueRef = useRef<number[]>([]);
  const pendingActionRef = useRef<LandmarkNode | null>(null);
  const facingLeftRef = useRef<boolean>(false);

  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [replayPrompt, setReplayPrompt] = useState<{
    battleId: string;
    label: string;
  } | null>(null);

  // Snap Kaelen cleanly when switching between Book I, II, and III continents!
  useEffect(() => {
    const idx = resolveStartIndex();
    curIdxRef.current = idx;
    if (landmarks[idx]) {
      drawPosRef.current = { x: landmarks[idx].px, y: landmarks[idx].py };
    }
    travelQueueRef.current = [];
    pendingActionRef.current = null;
    setReplayPrompt(null);
    setHoveredKey(null);
  }, [activeBook]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const activateLandmark = (lm: LandmarkNode) => {
    onSaveOverworldPos(lm.overworldPos);
    setReplayPrompt(null);

    if (lm.kind === 'town' && lm.townId) {
      onEnterTown(lm.townId);
      return;
    }
    if (lm.kind === 'battle' && lm.battleId && lm.battleNumber) {
      const isCleared = progress.clearedBattleIds.includes(lm.battleId);
      const node = bookCfg.battleNodes.find((n) => n.battleNumber === lm.battleNumber);
      if (isCleared) {
        setReplayPrompt({
          battleId: lm.battleId,
          label: node ? pickLoc(node.shortName, lang) : `Battle ${lm.battleNumber}`,
        });
        return;
      }
      if (!devMode) {
        const blocking = getBlockingTrilogyQuestForBattle(lm.battleNumber, progress);
        if (blocking) {
          setToast(`🔒 ${pickLoc(blocking.objectiveHint, lang)}`);
          return;
        }
      }
      onTriggerBattle(lm.battleId);
    }
  };

  const travelToIndex = (targetIdx: number, autoActivate: boolean) => {
    const target = landmarks[targetIdx];
    if (!target) return;

    if (!isLandmarkUnlocked(target)) {
      if (target.kind === 'battle' && target.battleNumber) {
        const blocking = getBlockingTrilogyQuestForBattle(target.battleNumber, progress);
        if (blocking) {
          setToast(`🔒 ${pickLoc(blocking.objectiveHint, lang)}`);
        } else {
          setToast(
            pickLoc(
              {
                en: `Clear Battle ${nextBattleNum} first to advance further!`,
                es: `¡Supera la Batalla ${nextBattleNum} primero para avanzar!`,
                pt: `Vença a Batalha ${nextBattleNum} primeiro para avançar!`,
              },
              lang
            )
          );
        }
      }
      return;
    }

    setReplayPrompt(null);
    const cur = curIdxRef.current;
    if (cur === targetIdx) {
      if (autoActivate) activateLandmark(target);
      return;
    }

    const step = targetIdx > cur ? 1 : -1;
    const path: number[] = [];
    for (let i = cur + step; step > 0 ? i <= targetIdx : i >= targetIdx; i += step) {
      path.push(i);
    }
    travelQueueRef.current = path;
    pendingActionRef.current = autoActivate ? target : null;
  };

  const travelByVector = (vx: number, vy: number) => {
    const cur = curIdxRef.current;
    const curLm = landmarks[cur];
    if (!curLm) return;
    const candidates = [cur - 1, cur + 1].filter(
      (idx) => idx >= 0 && idx < landmarks.length && isLandmarkUnlocked(landmarks[idx])
    );
    if (candidates.length === 0) return;

    let bestIdx = candidates[0];
    let bestDot = -Infinity;
    for (const idx of candidates) {
      const dx = landmarks[idx].px - curLm.px;
      const dy = landmarks[idx].py - curLm.py;
      const len = Math.hypot(dx, dy) || 1;
      const dot = (dx / len) * vx + (dy / len) * vy;
      if (dot > bestDot) {
        bestDot = dot;
        bestIdx = idx;
      }
    }
    travelToIndex(bestIdx, false);
  };

  // Keyboard navigation along road route + Enter/Space
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (landmarks[curIdxRef.current]) activateLandmark(landmarks[curIdxRef.current]);
        return;
      }
      let vx = 0;
      let vy = 0;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') vx = 1;
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') vx = -1;
      else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') vy = -1;
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') vy = 1;
      else return;

      e.preventDefault();
      travelByVector(vx, vy);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const findLandmarkNearPointer = (clientX: number, clientY: number): number => {
    const canvas = canvasRef.current;
    if (!canvas) return -1;
    const rect = canvas.getBoundingClientRect();
    const mx = ((clientX - rect.left) * CANVAS_W) / rect.width;
    const my = ((clientY - rect.top) * CANVAS_H) / rect.height;
    const scale = rect.width / CANVAS_W || 1;
    const hitRadius = Math.max(26, 24 / scale);

    let best = -1;
    let bestDist = hitRadius;
    for (let i = 0; i < landmarks.length; i++) {
      if (!isLandmarkUnlocked(landmarks[i])) continue;
      const d = Math.hypot(landmarks[i].px - mx, landmarks[i].py - my);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const idx = findLandmarkNearPointer(e.clientX, e.clientY);
    setHoveredKey(idx >= 0 ? landmarks[idx].key : null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const idx = findLandmarkNearPointer(e.clientX, e.clientY);
    if (idx < 0) return;
    setHoveredKey(landmarks[idx].key);
    travelToIndex(idx, true);
  };

  // 60fps Illustrated Continent Renderer + Smooth Road Running
  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (travelQueueRef.current.length > 0) {
        const nextIdx = travelQueueRef.current[0];
        const target = landmarks[nextIdx];
        if (target) {
          const dx = target.px - drawPosRef.current.x;
          const dy = target.py - drawPosRef.current.y;
          const dist = Math.hypot(dx, dy);
          if (Math.abs(dx) > 1) facingLeftRef.current = dx < 0;
          const stepDist = 280 * dt;
          if (dist <= stepDist) {
            drawPosRef.current.x = target.px;
            drawPosRef.current.y = target.py;
            curIdxRef.current = nextIdx;
            travelQueueRef.current.shift();
            if (travelQueueRef.current.length === 0) {
              onSaveOverworldPos(target.overworldPos);
              const act = pendingActionRef.current;
              pendingActionRef.current = null;
              if (act) activateLandmark(act);
            }
          } else {
            drawPosRef.current.x += (dx / dist) * stepDist;
            drawPosRef.current.y += (dy / dist) * stepDist;
          }
        }
      }

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      const mapImg = loadCachedImg(bookCfg.backdropUrl);
      if (mapImg) {
        ctx.drawImage(mapImg, 0, 0, CANVAS_W, CANVAS_H);
      } else {
        ctx.fillStyle = '#0f2942';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      // Subtle vignette framing
      const vig = ctx.createRadialGradient(
        CANVAS_W / 2,
        CANVAS_H / 2,
        CANVAS_H * 0.42,
        CANVAS_W / 2,
        CANVAS_H / 2,
        CANVAS_W * 0.62
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(2, 6, 23, 0.36)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const pulse = 0.5 + 0.5 * Math.sin(now / 260);

      // Campaign route trail (only revealed between unlocked landmarks for discovery & mystery!)
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < landmarks.length - 1; i++) {
        const a = landmarks[i];
        const b = landmarks[i + 1];
        const unlockedA = isLandmarkUnlocked(a);
        const unlockedB = isLandmarkUnlocked(b);
        if (!unlockedA || !unlockedB) continue;

        const isNextLeg = b.kind === 'battle' && b.battleNumber === nextBattleNum;
        ctx.setLineDash(isNextLeg ? [7, 5] : [5, 5]);
        ctx.lineWidth = isNextLeg ? 3 : 2.2;
        ctx.strokeStyle = isNextLeg
          ? `rgba(250, 204, 21, ${0.6 + pulse * 0.35})`
          : 'rgba(254, 243, 199, 0.65)';
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        ctx.stroke();
      }
      ctx.restore();

      // Collect all visible pins & labels so we can run a zero-overlap placement pass!
      type LabelRect = { x: number; y: number; w: number; h: number };
      interface PendingLabel {
        kind: 'battle' | 'town';
        px: number;
        py: number;
        text: string;
        font: string;
        w: number;
        h: number;
        fillStyle: string;
        strokeStyle: string;
        strokeWidth: number;
        textColor: string;
        priority: number;
      }
      const pinObstacles: LabelRect[] = [];
      const pendingLabels: PendingLabel[] = [];

      // Battle Nodes for this Book (hidden until unlocked so the continent stays mysterious!)
      for (const lm of landmarks) {
        if (lm.kind !== 'battle' || !lm.battleId || !lm.battleNumber) continue;
        const unlocked = isLandmarkUnlocked(lm);
        if (!unlocked) continue;
        const isCleared = progress.clearedBattleIds.includes(lm.battleId);
        const isNext =
          lm.battleNumber === nextBattleNum && highestCleared < bookCfg.lastBattleNumber;
        const isBoss = lm.battleNumber % 5 === 0;
        const isHovered = hoveredKey === lm.key;
        const blocking = getBlockingTrilogyQuestForBattle(lm.battleNumber, progress);
        const isLockedByQuest = isNext && Boolean(blocking) && !devMode;

        pinObstacles.push({ x: lm.px - 15, y: lm.py - 15, w: 30, h: 30 });

        if (isNext && !isLockedByQuest) {
          ctx.save();
          ctx.strokeStyle = `rgba(250, 204, 21, ${0.45 + pulse * 0.55})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(lm.px, lm.py, 15 + pulse * 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        const r = isNext ? 13 : isHovered ? 12 : isCleared ? 9.5 : 10.5;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.ellipse(lm.px, lm.py + r - 1, r * 0.9, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isCleared
          ? 'rgba(5, 150, 105, 0.94)'
          : isLockedByQuest
            ? 'rgba(217, 119, 6, 0.95)'
            : isNext
              ? isBoss ? 'rgba(126, 34, 206, 0.96)' : 'rgba(220, 38, 38, 0.95)'
              : !unlocked
                ? 'rgba(30, 41, 59, 0.72)'
                : 'rgba(185, 28, 28, 0.9)';
        ctx.beginPath();
        ctx.arc(lm.px, lm.py, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isNext || isHovered ? '#fef08a' : isBoss ? '#e9d5ff' : 'rgba(255,255,255,0.85)';
        ctx.lineWidth = isNext || isHovered ? 2.4 : 1.5;
        ctx.stroke();

        ctx.fillStyle = '#fff';
        ctx.font = isNext ? 'bold 11px sans-serif' : 'bold 9.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          isCleared ? '✓' : isLockedByQuest ? '🔒' : isBoss && isNext ? '👑' : `${lm.battleNumber}`,
          lm.px,
          lm.py + 0.5
        );

        if (isNext) {
          const bNode = bookCfg.battleNodes.find((n) => n.battleNumber === lm.battleNumber);
          if (bNode) {
            const label = pickLoc(bNode.shortName, lang);
            ctx.font = 'bold 11px sans-serif';
            const tw = ctx.measureText(label).width + 14;
            pendingLabels.push({
              kind: 'battle',
              px: lm.px,
              py: lm.py,
              text: label,
              font: 'bold 11px sans-serif',
              w: tw,
              h: 18,
              fillStyle: 'rgba(15, 23, 42, 0.92)',
              strokeStyle: isLockedByQuest ? '#f59e0b' : '#facc15',
              strokeWidth: 1.25,
              textColor: isLockedByQuest ? '#fde68a' : '#fef08a',
              priority: 0,
            });
          }
        }
      }

      // Enterable Towns / Sanctuaries for this Book (hidden until unlocked!)
      for (const lm of landmarks) {
        if (lm.kind !== 'town' || !lm.townId) continue;
        const unlocked = isLandmarkUnlocked(lm);
        if (!unlocked) continue;
        const town = ALL_TRILOGY_TOWNS[lm.townId];
        const activeQuest = getActiveTrilogyQuestInTown(town.id, progress);
        const isHovered = hoveredKey === lm.key;

        pinObstacles.push({ x: lm.px - 16, y: lm.py - 18, w: 32, h: 34 });

        if (activeQuest) {
          ctx.save();
          ctx.strokeStyle = `rgba(250, 204, 21, ${0.5 + pulse * 0.5})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(lm.px, lm.py, 17 + pulse * 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        const pinR = isHovered ? 13 : 11.5;
        ctx.fillStyle = activeQuest
          ? 'rgba(180, 83, 9, 0.96)'
          : unlocked
            ? 'rgba(29, 78, 216, 0.95)'
            : 'rgba(30, 41, 59, 0.78)';
        ctx.beginPath();
        ctx.arc(lm.px, lm.py, pinR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = activeQuest || isHovered ? '#fef08a' : '#bae6fd';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Crisp drawn cottage icon inside pin
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.moveTo(lm.px, lm.py - 6.5);
        ctx.lineTo(lm.px + 6.5, lm.py - 0.5);
        ctx.lineTo(lm.px - 6.5, lm.py - 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(lm.px - 4.5, lm.py - 0.5, 9, 6);
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(lm.px - 1.5, lm.py + 1.5, 3, 4);

        const tname = pickLoc(town.name, lang);
        ctx.font = 'bold 10.5px sans-serif';
        const tw = ctx.measureText(tname).width + 12;
        pendingLabels.push({
          kind: 'town',
          px: lm.px,
          py: lm.py,
          text: tname,
          font: 'bold 10.5px sans-serif',
          w: tw,
          h: 17,
          fillStyle: activeQuest ? 'rgba(120, 53, 15, 0.94)' : 'rgba(15, 23, 42, 0.88)',
          strokeStyle: activeQuest ? '#facc15' : '#60a5fa',
          strokeWidth: 1.2,
          textColor: activeQuest ? '#fef08a' : '#e0f2fe',
          priority: activeQuest ? 1 : 2,
        });

        if (activeQuest) {
          const qBob = Math.sin(now / 180) * 2.5;
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(lm.px + 12, lm.py - 12 + qBob, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText('!', lm.px + 12, lm.py - 11 + qBob);
        }
      }

      // Collision-free Label Placement Pass (prevents Battle & Town names from overlapping each other or pins!)
      const rectsOverlap = (a: LabelRect, b: LabelRect, pad = 3) =>
        a.x - pad < b.x + b.w &&
        a.x + a.w + pad > b.x &&
        a.y - pad < b.y + b.h &&
        a.y + a.h + pad > b.y;

      const placedLabels: LabelRect[] = [];
      pendingLabels.sort((a, b) => a.priority - b.priority);

      for (const lbl of pendingLabels) {
        const candidates: Array<{ x: number; y: number }> =
          lbl.kind === 'battle'
            ? [
                { x: lbl.px - lbl.w / 2, y: lbl.py - 16 - lbl.h }, // above (default)
                { x: lbl.px - lbl.w / 2, y: lbl.py + 16 }, // below
                { x: lbl.px + 18, y: lbl.py - lbl.h / 2 }, // right
                { x: lbl.px - 18 - lbl.w, y: lbl.py - lbl.h / 2 }, // left
                { x: lbl.px + 14, y: lbl.py - 14 - lbl.h }, // top-right
                { x: lbl.px - 14 - lbl.w, y: lbl.py - 14 - lbl.h }, // top-left
                { x: lbl.px + 14, y: lbl.py + 14 }, // bottom-right
                { x: lbl.px - 14 - lbl.w, y: lbl.py + 14 }, // bottom-left
                { x: lbl.px - lbl.w / 2, y: lbl.py - 34 - lbl.h }, // high above
                { x: lbl.px - lbl.w / 2, y: lbl.py + 34 }, // low below
              ]
            : [
                { x: lbl.px - lbl.w / 2, y: lbl.py + 15 }, // below (default)
                { x: lbl.px - lbl.w / 2, y: lbl.py - 16 - lbl.h }, // above
                { x: lbl.px + 18, y: lbl.py - lbl.h / 2 }, // right
                { x: lbl.px - 18 - lbl.w, y: lbl.py - lbl.h / 2 }, // left
                { x: lbl.px + 14, y: lbl.py + 14 }, // bottom-right
                { x: lbl.px - 14 - lbl.w, y: lbl.py + 14 }, // bottom-left
                { x: lbl.px + 14, y: lbl.py - 14 - lbl.h }, // top-right
                { x: lbl.px - 14 - lbl.w, y: lbl.py - 14 - lbl.h }, // top-left
                { x: lbl.px - lbl.w / 2, y: lbl.py + 34 }, // low below
                { x: lbl.px - lbl.w / 2, y: lbl.py - 34 - lbl.h }, // high above
              ];

        let bestRect: LabelRect = {
          x: Math.max(8, Math.min(CANVAS_W - lbl.w - 8, candidates[0].x)),
          y: Math.max(8, Math.min(CANVAS_H - lbl.h - 8, candidates[0].y)),
          w: lbl.w,
          h: lbl.h,
        };
        let bestScore = Infinity;

        candidates.forEach((c, idx) => {
          const rect: LabelRect = {
            x: Math.max(8, Math.min(CANVAS_W - lbl.w - 8, c.x)),
            y: Math.max(8, Math.min(CANVAS_H - lbl.h - 8, c.y)),
            w: lbl.w,
            h: lbl.h,
          };
          let score = idx * 4;
          for (const pl of placedLabels) {
            if (rectsOverlap(rect, pl, 4)) score += 10000;
          }
          for (const po of pinObstacles) {
            if (rectsOverlap(rect, po, 2)) score += 2000;
          }
          if (score < bestScore) {
            bestScore = score;
            bestRect = rect;
          }
        });

        placedLabels.push(bestRect);

        // Subtle leader line if the label nudged off-center to avoid a neighbor
        const cx = bestRect.x + bestRect.w / 2;
        const cy = bestRect.y + bestRect.h / 2;
        if (Math.hypot(cx - lbl.px, cy - lbl.py) > 28) {
          ctx.save();
          ctx.strokeStyle = lbl.strokeStyle;
          ctx.globalAlpha = 0.6;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(lbl.px, lbl.py);
          ctx.lineTo(cx, cy);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = lbl.fillStyle;
        ctx.beginPath();
        ctx.roundRect(bestRect.x, bestRect.y, bestRect.w, bestRect.h, 5);
        ctx.fill();
        ctx.strokeStyle = lbl.strokeStyle;
        ctx.lineWidth = lbl.strokeWidth;
        ctx.stroke();
        ctx.fillStyle = lbl.textColor;
        ctx.font = lbl.font;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl.text, cx, cy + 0.5);
      }

      // Solo Kaelen Chibi Sprite smoothly running along the painted roads
      const isMoving = travelQueueRef.current.length > 0;
      const bob = Math.sin(now / (isMoving ? 90 : 210)) * (isMoving ? 3 : 1.5);
      const kImg =
        loadCachedImg(`./chronicles/sprites/${kaelenSpriteKey}.png`) ??
        loadCachedImg('./chronicles/sprites/kaelen.png');
      const kx = drawPosRef.current.x;
      const ky = drawPosRef.current.y;

      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.beginPath();
      ctx.ellipse(kx, ky + 4, 15, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(kx, ky + 4, 17, 6.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (kImg) {
        const sz = 46;
        if (facingLeftRef.current) {
          ctx.translate(kx + sz / 2, ky - sz + 8 + bob);
          ctx.scale(-1, 1);
          ctx.drawImage(kImg, 0, 0, sz, sz);
        } else {
          ctx.drawImage(kImg, kx - sz / 2, ky - sz + 8 + bob, sz, sz);
        }
      }
      ctx.restore();

      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(raf);
  }, [bookCfg, landmarks, progress, devMode, kaelenSpriteKey, hoveredKey, highestCleared, nextBattleNum, lang]);

  const hoverCard = useMemo(() => {
    if (!hoveredKey) return null;
    const lm = landmarks.find((l) => l.key === hoveredKey);
    if (!lm) return null;
    if (lm.kind === 'town' && lm.townId) {
      const t = ALL_TRILOGY_TOWNS[lm.townId];
      const q = getActiveTrilogyQuestInTown(t.id, progress);
      return {
        title: `🏘 ${pickLoc(t.name, lang)}`,
        subtitle: q ? `❗ ${pickLoc(q.objectiveHint, lang)}` : pickLoc(t.subtitle, lang),
      };
    }
    if (lm.kind === 'battle' && lm.battleId && lm.battleNumber) {
      const def = getChroniclesBattleById(lm.battleId);
      const bNode = bookCfg.battleNodes.find((n) => n.battleNumber === lm.battleNumber);
      const isCleared = progress.clearedBattleIds.includes(lm.battleId);
      const blocking = getBlockingTrilogyQuestForBattle(lm.battleNumber, progress);
      return {
        title: `⚔ ${bNode ? pickLoc(bNode.shortName, lang) : `Battle ${lm.battleNumber}`}${def ? ` (Lv.${def.recommendedLevel})` : ''}`,
        subtitle: isCleared
          ? pickLoc(
              {
                en: 'Cleared • Click to march & replay',
                es: 'Superada • Clic para marchar y repetir',
                pt: 'Concluída • Clique para marchar e repetir',
              },
              lang
            )
          : blocking && !devMode
            ? `🔒 ${pickLoc(blocking.objectiveHint, lang)}`
            : (def?.subtitle ?? ''),
      };
    }
    return null;
  }, [hoveredKey, landmarks, bookCfg, progress, devMode, lang]);

  const mapMaxWidth = 'min(980px, calc((100dvh - 255px) * 16 / 9), 100%)';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        width: '100%',
      }}
    >
      {/* Book I / II / III World Continent Switcher */}
      <div
        style={{
          width: mapMaxWidth,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        {([1, 2, 3] as ChroniclesBook[]).map((bk) => {
          const cfg = BOOK_WORLD_CONFIGS[bk];
          const unlocked = devMode || highestCleared >= cfg.unlockAfterBattle;
          const isCurrent = activeBook === bk;
          return (
            <button
              key={bk}
              type="button"
              disabled={!unlocked}
              className={`btn ${isCurrent ? 'gold' : 'ghost'}`}
              style={{
                padding: '5px 12px',
                fontSize: '0.78rem',
                opacity: unlocked ? 1 : 0.45,
                cursor: unlocked ? 'pointer' : 'not-allowed',
              }}
              onClick={() => onSelectBook(bk)}
            >
              {unlocked ? (bk === 1 ? '🌍 ' : bk === 2 ? '⛵ ' : '🌟 ') : '🔒 '}
              {pickLoc(cfg.title, lang)}
            </button>
          );
        })}
      </div>

      {/* Live Story Objective Banner */}
      <div
        style={{
          width: mapMaxWidth,
          padding: '7px 14px',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
          <span>{objective.isQuest ? '❗' : '🧭'}</span>
          <span>{objective.text}</span>
        </div>
        <span style={{ fontSize: '0.73rem', color: '#94a3b8' }}>
          {t('chronicles.overworldHint')}
        </span>
      </div>

      {/* Illustrated 16:9 Continent Canvas (Zero-Scroll Fit) */}
      <div className="chronicles-overworld-stage">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={handleClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredKey(null)}
          style={{
            display: 'block',
            width: '100%',
            height: 'auto',
            userSelect: 'none',
            cursor: hoveredKey ? 'pointer' : 'default',
          }}
        />

        {hoverCard && !toast && (
          <div
            style={{
              pointerEvents: 'none',
              position: 'absolute',
              top: 12,
              left: 12,
              padding: '8px 13px',
              borderRadius: 10,
              background: 'rgba(2, 6, 23, 0.92)',
              border: '1px solid rgba(250, 204, 21, 0.55)',
              boxShadow: '0 10px 28px rgba(0,0,0,0.6)',
              maxWidth: '68%',
            }}
          >
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#fde68a' }}>
              {hoverCard.title}
            </div>
            <div style={{ fontSize: '0.73rem', color: '#cbd5e1', marginTop: 2 }}>
              {hoverCard.subtitle}
            </div>
          </div>
        )}

        {toast && (
          <div
            style={{
              position: 'absolute',
              top: 12,
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '8px 16px',
              borderRadius: 10,
              background: 'rgba(2, 6, 23, 0.96)',
              border: '1.5px solid #facc15',
              color: '#fef3c7',
              fontSize: '0.84rem',
              fontWeight: 700,
              boxShadow: '0 10px 28px rgba(0,0,0,0.7)',
              textAlign: 'center',
              maxWidth: '90%',
            }}
          >
            {toast}
          </div>
        )}

        {replayPrompt && (
          <div
            style={{
              position: 'absolute',
              bottom: 14,
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '8px 14px',
              borderRadius: 12,
              background: 'rgba(2, 6, 23, 0.95)',
              border: '1.5px solid rgba(52, 211, 153, 0.75)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              boxShadow: '0 12px 30px rgba(0,0,0,0.7)',
            }}
          >
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#a7f3d0' }}>
              ✓ {replayPrompt.label}
            </span>
            <button
              type="button"
              className="btn gold"
              style={{ padding: '4px 12px', fontSize: '0.78rem' }}
              onClick={() => onTriggerBattle(replayPrompt.battleId)}
            >
              ⚔ {pickLoc({ en: 'Replay Battle', es: 'Repetir Batalla', pt: 'Repetir Batalha' }, lang)}
            </button>
            <button
              type="button"
              className="btn ghost"
              style={{ padding: '4px 9px', fontSize: '0.78rem' }}
              onClick={() => setReplayPrompt(null)}
            >
              ✕
            </button>
          </div>
        )}
        <ChroniclesTouchPad
          onStep={travelByVector}
          onInteract={() => {
            const here = landmarks[curIdxRef.current];
            if (here) activateLandmark(here);
          }}
          interactLabel={t('chronicles.padTalk')}
          upLabel={t('chronicles.padUp')}
          downLabel={t('chronicles.padDown')}
          leftLabel={t('chronicles.padLeft')}
          rightLabel={t('chronicles.padRight')}
        />
      </div>

      {/* Styled Fast-Travel Bar for the Active Book's 5 Towns */}
      <div
        className="chronicles-overworld-bar"
        style={{
          width: mapMaxWidth,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        {bookCfg.towns
          .filter((town) => devMode || highestCleared >= town.unlockAfterBattle)
          .map((town) => {
            const activeQuest = getActiveTrilogyQuestInTown(town.id, progress);
            return (
              <button
                key={town.id}
                type="button"
                className={`btn ${activeQuest ? 'gold' : 'ghost'}`}
                style={{
                  padding: '6px 12px',
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                }}
                onClick={() => {
                  onSaveOverworldPos(town.overworldPos);
                  onEnterTown(town.id);
                }}
              >
                {activeQuest ? '❗ ' : '🏘 '}
                {pickLoc(town.name, lang)}
              </button>
            );
          })}
        <button
          type="button"
          className="btn ghost"
          style={{
            padding: '6px 12px',
            fontSize: '0.78rem',
            borderColor: 'rgba(129, 140, 248, 0.55)',
          }}
          onClick={onOpenWarTent}
        >
          ⛺ {pickLoc({ en: 'War Tent', es: 'Tienda de Guerra', pt: 'Tenda de Guerra' }, lang)}
        </button>
      </div>
    </div>
  );
}
