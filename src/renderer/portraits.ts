import type { PortraitExpression, PortraitId } from '@/engine/campaign';

/**
 * Renders a crisp 64x64 pixel-art character portrait with dynamic expressions.
 * Hair colors:
 * - Wren: Bright blonde
 * - Percy: Dirty blonde / light honey-brown (between Wren and the twins)
 * - Mona & Tilly (twins): Rich brown hair
 */
export function renderPortrait(
  ctx: CanvasRenderingContext2D,
  id: PortraitId,
  expression: PortraitExpression
): void {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 64, 64);

  const isEnemy =
    id === 'garrick' || id === 'vespera' || id === 'kael' || id === 'malakor';

  // Backdrop
  ctx.fillStyle = isEnemy ? '#450a0a' : '#172554';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = isEnemy ? '#7f1d1d' : '#1e3a8a';
  ctx.fillRect(4, 4, 56, 56);

  // Shoulders / armor
  const armorColor =
    id === 'wren'
      ? '#2563eb'
      : id === 'percy'
        ? '#0284c7'
        : id === 'mona'
          ? '#4f46e5'
          : id === 'tilly'
            ? '#0ea5e9'
            : id === 'garrick'
              ? '#991b1b'
              : id === 'vespera'
                ? '#6b21a8'
                : id === 'kael'
                  ? '#b45309'
                  : id === 'malakor'
                    ? '#312e81'
                    : '#3b82f6';

  ctx.fillStyle = armorColor;
  ctx.fillRect(10, 44, 44, 20);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(10, 44, 11, 10);
  ctx.fillRect(43, 44, 11, 10);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(26, 46, 12, 14);

  // Neck & Face
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(26, 38, 12, 8);
  ctx.fillRect(18, 16, 28, 24);

  // Character-specific hair & headgear
  if (id === 'wren') {
    // Wren: Flowing blonde hair + Paladin gold circlet
    ctx.fillStyle = '#facc15';
    ctx.fillRect(14, 14, 36, 9);
    ctx.fillRect(13, 18, 6, 26);
    ctx.fillRect(45, 18, 6, 26);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(18, 15, 28, 4); // blonde highlight
    // Paladin gold crown/circlet
    ctx.fillStyle = '#eab308';
    ctx.fillRect(18, 10, 28, 5);
    ctx.fillRect(29, 6, 6, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(31, 8, 2, 3);
  } else if (id === 'percy') {
    // Percy: Warm dirty-blonde / light honey-brown hair + winged Sky-Captain visor
    ctx.fillStyle = '#b47b38';
    ctx.fillRect(14, 14, 36, 9);
    ctx.fillRect(13, 18, 6, 23);
    ctx.fillRect(45, 18, 6, 23);
    ctx.fillStyle = '#d4a259';
    ctx.fillRect(18, 15, 28, 4); // warm honey-blonde highlight
    // Winged Sky-Captain visor
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(18, 10, 28, 5);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(9, 8, 9, 6);
    ctx.fillRect(46, 8, 9, 6);
  } else if (id === 'mona') {
    // Mona (Twin): Rich brown hair + Sun-Arcane starlight circlet
    ctx.fillStyle = '#78350f';
    ctx.fillRect(14, 14, 36, 9);
    ctx.fillRect(13, 18, 6, 25);
    ctx.fillRect(45, 18, 6, 25);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(18, 15, 28, 3);
    // Arcane circlet with glowing star gem
    ctx.fillStyle = '#818cf8';
    ctx.fillRect(18, 11, 28, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(29, 8, 6, 6);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(31, 10, 2, 2);
  } else if (id === 'tilly') {
    // Tilly (Twin): Matching rich brown hair (with twin ponytail/side locks) + golden Vanguard headband
    ctx.fillStyle = '#78350f';
    ctx.fillRect(14, 14, 36, 9);
    ctx.fillRect(13, 18, 6, 22);
    ctx.fillRect(45, 18, 6, 22);
    ctx.fillRect(10, 24, 4, 12); // energetic side hair tuft
    ctx.fillRect(50, 24, 4, 12);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(18, 15, 28, 3);
    // Bold gold & crimson vanguard headband + feather plume
    ctx.fillStyle = '#facc15';
    ctx.fillRect(17, 11, 30, 4);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(40, 5, 6, 7);
  } else if (id === 'garrick') {
    // Warden Garrick: Iron horned warhelm & dark beard
    ctx.fillStyle = '#475569';
    ctx.fillRect(15, 10, 34, 12);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(18, 12, 28, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(9, 10, 6, 5);
    ctx.fillRect(7, 5, 4, 7);
    ctx.fillRect(49, 10, 6, 5);
    ctx.fillRect(53, 5, 4, 7);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(18, 34, 28, 8);
  } else if (id === 'vespera') {
    // Admiral Vespera: Violet storm hood + golden tiara
    ctx.fillStyle = '#581c87';
    ctx.fillRect(14, 10, 36, 12);
    ctx.fillRect(13, 18, 5, 24);
    ctx.fillRect(46, 18, 5, 24);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(20, 13, 24, 3);
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(30, 10, 4, 6);
  } else if (id === 'kael') {
    // High Artificer Kael: Brass engineering goggles + spiky dark hair
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(16, 10, 32, 10);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(16, 15, 32, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(20, 16, 8, 4);
    ctx.fillRect(36, 16, 8, 4);
  } else if (id === 'malakor') {
    // High Regent Malakor: Jagged obsidian crown + glowing crimson eyes
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(14, 10, 36, 10);
    ctx.fillRect(16, 4, 5, 8);
    ctx.fillRect(29, 2, 6, 10);
    ctx.fillRect(43, 4, 5, 8);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(31, 6, 2, 4);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(14, 18, 4, 24);
    ctx.fillRect(46, 18, 4, 24);
  } else {
    // Solaria Scout steel kettle-hat
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(12, 15, 40, 4);
    ctx.fillRect(18, 9, 28, 7);
  }

  // Eyes & Expression
  ctx.fillStyle = id === 'malakor' ? '#ef4444' : '#0f172a';
  if (expression === 'surprised') {
    ctx.fillRect(23, 24, 4, 5);
    ctx.fillRect(37, 24, 4, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(24, 25, 2, 2);
    ctx.fillRect(38, 25, 2, 2);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(29, 33, 6, 4);
  } else if (expression === 'determined') {
    ctx.fillRect(22, 22, 6, 2);
    ctx.fillRect(36, 22, 6, 2);
    ctx.fillRect(24, 25, 4, 4);
    ctx.fillRect(36, 25, 4, 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(28, 34, 8, 2);
  } else if (expression === 'smiling') {
    // Happy curved eyes + warm smile
    ctx.fillRect(23, 25, 5, 3);
    ctx.fillRect(36, 25, 5, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(24, 25, 2, 1);
    ctx.fillRect(37, 25, 2, 1);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(27, 33, 2, 2);
    ctx.fillRect(29, 34, 6, 2);
    ctx.fillRect(35, 33, 2, 2);
  } else if (expression === 'worried') {
    // Angled concerned brows + small tense mouth
    ctx.fillRect(22, 23, 5, 2);
    ctx.fillRect(25, 22, 3, 1);
    ctx.fillRect(37, 23, 5, 2);
    ctx.fillRect(36, 22, 3, 1);
    ctx.fillRect(24, 25, 4, 4);
    ctx.fillRect(36, 25, 4, 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(29, 35, 6, 2);
    ctx.fillRect(28, 36, 2, 1);
    ctx.fillRect(34, 36, 2, 1);
  } else if (expression === 'smug') {
    ctx.fillRect(23, 25, 5, 3);
    ctx.fillRect(36, 25, 5, 3);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(28, 34, 7, 2);
    ctx.fillRect(35, 32, 3, 2);
  } else {
    ctx.fillRect(24, 25, 4, 4);
    ctx.fillRect(36, 25, 4, 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(29, 34, 6, 2);
  }
}
