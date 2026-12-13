import { useEffect, useRef } from 'react';
import {
  chroniclesManhattan,
  computeChroniclesReachable,
  getAreaCoords,
} from '@/engine/chronicles/engine';
import { CHRONICLES_SKILLS } from '@/engine/chronicles/roster';
import type {
  ChroniclesBattleState,
  ChroniclesCoord,
} from '@/engine/chronicles/types';
import type { ChroniclesMoveAnim } from '@/store/chroniclesStore';

const CELL = 54;

interface ChroniclesMapCanvasProps {
  battle: ChroniclesBattleState;
  stagedMove: ChroniclesCoord | null;
  moveAnim: ChroniclesMoveAnim | null;
  actionMode: 'move' | 'menu' | 'attack' | 'skill';
  selectedSkillId: string | null;
  hoveredCoord: ChroniclesCoord | null;
  onHoverCoord: (coord: ChroniclesCoord | null) => void;
  onClickTile: (coord: ChroniclesCoord) => void;
}

const portraitCache = new Map<string, HTMLImageElement>();

function getPortraitImage(url: string): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  const existing = portraitCache.get(url);
  if (existing) return existing.complete && existing.naturalWidth > 0 ? existing : null;
  const img = new Image();
  img.src = url;
  portraitCache.set(url, img);
  return null;
}

export function ChroniclesMapCanvas({
  battle,
  stagedMove,
  moveAnim,
  actionMode,
  selectedSkillId,
  hoveredCoord,
  onHoverCoord,
  onClickTile,
}: ChroniclesMapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = battle.width * CELL;
      const h = battle.height * CELL;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      // 1. Draw lush textured terrain tiles
      for (let y = 0; y < battle.height; y++) {
        for (let x = 0; x < battle.width; x++) {
          const tile = battle.tiles[y][x];
          const px = x * CELL;
          const py = y * CELL;
          const checker = (x + y) % 2 === 0;

          switch (tile.terrain) {
            case 'plains':
              ctx.fillStyle = checker ? '#4d7c0f' : '#45700d';
              ctx.fillRect(px, py, CELL, CELL);
              ctx.fillStyle = '#65a30d';
              ctx.fillRect(px + 8, py + 12, 3, 6);
              ctx.fillRect(px + 36, py + 34, 3, 5);
              break;
            case 'road':
              ctx.fillStyle = checker ? '#b8a07a' : '#ad9570';
              ctx.fillRect(px, py, CELL, CELL);
              ctx.fillStyle = 'rgba(255,255,255,0.12)';
              ctx.fillRect(px + 4, py + 4, CELL - 8, 4);
              break;
            case 'bridge':
              ctx.fillStyle = '#0369a1';
              ctx.fillRect(px, py, CELL, CELL);
              ctx.fillStyle = '#92400e';
              ctx.fillRect(px, py + 4, CELL, CELL - 8);
              ctx.fillStyle = '#b45309';
              for (let bx = 4; bx < CELL - 4; bx += 10) {
                ctx.fillRect(px + bx, py + 6, 7, CELL - 12);
              }
              break;
            case 'woods':
              ctx.fillStyle = '#365314';
              ctx.fillRect(px, py, CELL, CELL);
              ctx.fillStyle = '#14532d';
              ctx.beginPath();
              ctx.arc(px + 20, py + 22, 13, 0, Math.PI * 2);
              ctx.arc(px + 34, py + 28, 12, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#22c55e';
              ctx.beginPath();
              ctx.arc(px + 18, py + 18, 6, 0, Math.PI * 2);
              ctx.arc(px + 32, py + 24, 5, 0, Math.PI * 2);
              ctx.fill();
              break;
            case 'hill':
              ctx.fillStyle = '#57534e';
              ctx.fillRect(px, py, CELL, CELL);
              ctx.fillStyle = '#78716c';
              ctx.beginPath();
              ctx.moveTo(px + 6, py + CELL - 6);
              ctx.lineTo(px + CELL / 2, py + 8);
              ctx.lineTo(px + CELL - 6, py + CELL - 6);
              ctx.closePath();
              ctx.fill();
              break;
            case 'ruins':
              ctx.fillStyle = '#475569';
              ctx.fillRect(px, py, CELL, CELL);
              ctx.fillStyle = '#94a3b8';
              ctx.fillRect(px + 8, py + 10, 10, 32);
              ctx.fillRect(px + 34, py + 16, 10, 26);
              ctx.fillStyle = '#cbd5e1';
              ctx.fillRect(px + 6, py + 8, 14, 5);
              break;
            case 'shrine': {
              ctx.fillStyle = '#3f6212';
              ctx.fillRect(px, py, CELL, CELL);
              const pulse = 0.55 + Math.sin(now / 260 + x + y) * 0.3;
              ctx.fillStyle = `rgba(250, 204, 21, ${pulse * 0.35})`;
              ctx.beginPath();
              ctx.arc(px + CELL / 2, py + CELL / 2, 20, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(px + CELL / 2, py + CELL / 2, 14, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = '#fef08a';
              ctx.font = 'bold 16px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('✦', px + CELL / 2, py + CELL / 2 + 1);
              break;
            }
            case 'water': {
              ctx.fillStyle = '#0369a1';
              ctx.fillRect(px, py, CELL, CELL);
              const wave = Math.sin(now / 450 + x * 0.8 + y) * 3;
              ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
              ctx.fillRect(px + 8 + wave, py + 16, 18, 3);
              ctx.fillRect(px + 22 - wave, py + 34, 18, 3);
              break;
            }
            case 'wall':
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(px, py, CELL, CELL);
              ctx.fillStyle = '#334155';
              ctx.fillRect(px + 3, py + 3, CELL - 6, CELL - 6);
              ctx.strokeStyle = '#64748b';
              ctx.lineWidth = 1.5;
              ctx.strokeRect(px + 4, py + 4, CELL - 8, CELL - 8);
              break;
          }

          ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 0.5, py + 0.5, CELL - 1, CELL - 1);
        }
      }

      const activeUnit = battle.units.find((u) => u.id === battle.activeUnitId && u.hp > 0);
      const origin = stagedMove ?? (activeUnit ? { x: activeUnit.x, y: activeUnit.y } : null);

      // 2. Movement / Attack / Skill Range Overlays
      if (activeUnit && activeUnit.faction === 'party' && battle.status === 'active') {
        if (actionMode === 'move') {
          const reach = computeChroniclesReachable(battle, activeUnit);
          for (const c of reach) {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
            ctx.fillRect(c.x * CELL + 2, c.y * CELL + 2, CELL - 4, CELL - 4);
            ctx.strokeStyle = 'rgba(186, 230, 253, 0.82)';
            ctx.lineWidth = 2;
            ctx.strokeRect(c.x * CELL + 3, c.y * CELL + 3, CELL - 6, CELL - 6);
          }
        } else if (actionMode === 'attack' && origin) {
          for (let y = 0; y < battle.height; y++) {
            for (let x = 0; x < battle.width; x++) {
              const d = chroniclesManhattan(origin, { x, y });
              if (d >= activeUnit.minRange && d <= activeUnit.maxRange) {
                ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
                ctx.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
                ctx.strokeStyle = '#f87171';
                ctx.lineWidth = 2;
                ctx.strokeRect(x * CELL + 3, y * CELL + 3, CELL - 6, CELL - 6);
              }
            }
          }
        } else if (actionMode === 'skill' && selectedSkillId && origin) {
          const sk = CHRONICLES_SKILLS[selectedSkillId];
          if (sk) {
            const isAlly = sk.targetKind !== 'enemy';
            for (let y = 0; y < battle.height; y++) {
              for (let x = 0; x < battle.width; x++) {
                const d = chroniclesManhattan(origin, { x, y });
                if (d >= sk.minRange && d <= sk.maxRange) {
                  ctx.fillStyle = isAlly
                    ? 'rgba(34, 197, 94, 0.3)'
                    : 'rgba(168, 85, 247, 0.32)';
                  ctx.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
                }
              }
            }
            // Live AoE (+ cross / ◇ diamond) preview around hovered tile!
            if (hoveredCoord) {
              const dist = chroniclesManhattan(origin, hoveredCoord);
              if (dist >= sk.minRange && dist <= sk.maxRange) {
                const area = getAreaCoords(battle, hoveredCoord, sk.area);
                const pulse = 0.45 + Math.sin(now / 170) * 0.18;
                for (const ac of area) {
                  ctx.fillStyle = isAlly
                    ? `rgba(74, 222, 128, ${pulse})`
                    : `rgba(251, 146, 60, ${pulse})`;
                  ctx.fillRect(ac.x * CELL + 2, ac.y * CELL + 2, CELL - 4, CELL - 4);
                  ctx.strokeStyle = isAlly ? '#bbf7d0' : '#fde047';
                  ctx.lineWidth = 2.5;
                  ctx.strokeRect(ac.x * CELL + 3, ac.y * CELL + 3, CELL - 6, CELL - 6);
                }
              }
            }
          }
        }
      }

      // 3. Draw Units (portrait medallions with smooth path-hop movement, active spotlight & HP/MP bars)
      for (const u of battle.units) {
        if (u.hp <= 0) continue;
        let drawX =
          activeUnit && u.id === activeUnit.id && stagedMove ? stagedMove.x : u.x;
        let drawY =
          activeUnit && u.id === activeUnit.id && stagedMove ? stagedMove.y : u.y;
        let hopOffset = 0;

        if (moveAnim && moveAnim.unitId === u.id && moveAnim.path.length > 1) {
          const elapsed = Math.max(0, now - moveAnim.startedAt);
          const totalSteps = moveAnim.path.length - 1;
          const progressSteps = Math.min(totalSteps, elapsed / moveAnim.msPerStep);
          const segIdx = Math.min(totalSteps - 1, Math.floor(progressSteps));
          const segT = progressSteps - segIdx;
          const p0 = moveAnim.path[segIdx];
          const p1 = moveAnim.path[segIdx + 1];
          drawX = p0.x + (p1.x - p0.x) * segT;
          drawY = p0.y + (p1.y - p0.y) * segT;
          hopOffset = progressSteps < totalSteps ? Math.sin(segT * Math.PI) * 8 : 0;
        }

        const cx = drawX * CELL + CELL / 2;
        const bob = Math.sin(now / 280 + drawX + drawY) * (u.flying ? 3.5 : 1.5);
        const cy = drawY * CELL + CELL / 2 - 2 + bob - hopOffset;
        const isActive = activeUnit?.id === u.id;

        // Ground shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
        ctx.beginPath();
        ctx.ellipse(cx, drawY * CELL + CELL - 10, 15, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Active unit pulsing gold spotlight ring
        if (isActive) {
          const glow = 0.7 + Math.sin(now / 180) * 0.3;
          ctx.strokeStyle = `rgba(250, 204, 21, ${glow})`;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(cx, cy, 21, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Portrait medallion clipped to circle
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, 17, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = u.faction === 'party' ? '#1d4ed8' : '#991b1b';
        ctx.fill();
        ctx.clip();
        const img = getPortraitImage(u.portraitUrl);
        if (img) {
          ctx.drawImage(img, cx - 18, cy - 18, 36, 36);
        } else {
          ctx.fillStyle = u.accentColor;
          ctx.fillRect(cx - 17, cy - 17, 34, 34);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(u.name[0], cx, cy);
        }
        ctx.restore();

        // Rim border (gold for Kaelen/promoted, blue for party, crimson for enemy)
        ctx.strokeStyle = u.isLeader
          ? '#fde047'
          : u.isBoss
            ? '#f97316'
            : u.faction === 'party'
              ? '#60a5fa'
              : '#f87171';
        ctx.lineWidth = u.isLeader || u.isBoss ? 3 : 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, 17, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp HP bar at bottom of tile
        const barW = CELL - 12;
        const barX = drawX * CELL + 6;
        const barY = drawY * CELL + CELL - 8;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(barX - 1, barY - 1, barW + 2, 6);
        const hpRatio = Math.max(0, Math.min(1, u.hp / u.maxHp));
        ctx.fillStyle =
          u.faction === 'party'
            ? hpRatio > 0.35
              ? '#4ade80'
              : '#facc15'
            : '#ef4444';
        ctx.fillRect(barX, barY, Math.round(barW * hpRatio), 4);

        // Leader / Boss crest
        if (u.isLeader || u.isBoss) {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(drawX * CELL + CELL - 10, drawY * CELL + 10, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = u.isLeader ? '#fde047' : '#f97316';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(u.isLeader ? '★' : '👑', drawX * CELL + CELL - 10, drawY * CELL + 10.5);
        }
      }

      // 4. Hover cursor
      if (hoveredCoord) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(
          hoveredCoord.x * CELL + 2,
          hoveredCoord.y * CELL + 2,
          CELL - 4,
          CELL - 4
        );
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [battle, stagedMove, moveAnim, actionMode, selectedSkillId, hoveredCoord]);

  function getCoordFromEvent(e: React.MouseEvent<HTMLCanvasElement>): ChroniclesCoord | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.floor(((e.clientX - rect.left) * scaleX) / CELL);
    const y = Math.floor(((e.clientY - rect.top) * scaleY) / CELL);
    if (x < 0 || y < 0 || x >= battle.width || y >= battle.height) return null;
    return { x, y };
  }

  return (
    <canvas
      ref={canvasRef}
      style={{
        maxWidth: '100%',
        maxHeight: '100%',
        borderRadius: 10,
        border: '2px solid rgba(250, 204, 21, 0.35)',
        boxShadow: '0 14px 40px rgba(0, 0, 0, 0.6)',
        cursor: 'pointer',
        display: 'block',
      }}
      onMouseMove={(e) => onHoverCoord(getCoordFromEvent(e))}
      onMouseLeave={() => onHoverCoord(null)}
      onClick={(e) => {
        const c = getCoordFromEvent(e);
        if (c) onClickTile(c);
      }}
    />
  );
}
