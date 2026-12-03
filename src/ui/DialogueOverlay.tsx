import { useEffect, useState } from 'react';
import { HERO_DEFS } from '@/data/heroes';
import type { InterludePerspective } from '@/data/campaign/interludes';
import type { DialogueLine } from '@/engine/campaign';
import type { HeroId } from '@/engine/types';
import { getLocalizedHeroTitle, useI18n } from '@/i18n';
import { localizeSpeakerName, translateDialogueText } from '@/i18n/dialogue';
import { CharacterPortrait } from '@/ui/CharacterPortrait';

interface DialogueOverlayProps {
  lines: DialogueLine[];
  onComplete: () => void;
  bannerTitle?: string;
  bannerKicker?: string;
  perspective?: InterludePerspective;
  narration?: string;
}

export function DialogueOverlay({
  lines,
  onComplete,
  bannerTitle,
  bannerKicker,
  perspective,
  narration,
}: DialogueOverlayProps) {
  const { lang } = useI18n();
  const [index, setIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const current = lines[index];
  const displayText = current ? translateDialogueText(current.text, lang) : '';
  const isDoneTyping = !current || charCount >= displayText.length;

  // Typewriter effect
  useEffect(() => {
    setCharCount(0);
  }, [index, lines, lang]);

  useEffect(() => {
    if (!current || charCount >= displayText.length) return;
    const id = window.setTimeout(() => {
      setCharCount((c) => Math.min(displayText.length, c + 2));
    }, 18);
    return () => window.clearTimeout(id);
  }, [charCount, current, displayText]);

  function advance() {
    if (!current) {
      onComplete();
      return;
    }
    if (!isDoneTyping) {
      setCharCount(displayText.length);
      return;
    }
    if (index + 1 < lines.length) {
      setIndex((i) => i + 1);
    } else {
      onComplete();
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        advance();
      } else if (e.key === 'Escape') {
        onComplete();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!current) return null;

  const heroMeta =
    current.portraitId !== 'scout' ? HERO_DEFS[current.portraitId as HeroId] : null;
  const isIronhold = heroMeta?.realm === 'ironhold';

  const perspectiveBadge =
    perspective === 'ironhold'
      ? '⚔ IRONHOLD WAR ROOM'
      : perspective === 'parley'
        ? '⚖ RIVAL PARLEY'
        : perspective === 'solaria'
          ? '☀ SOLARIA WAR TABLE'
          : null;

  return (
    <div className="dialogue-backdrop" onClick={advance}>
      <div className="dialogue-stack">
        {(bannerTitle || narration) && (
          <div className={`interlude-banner ${perspective ?? 'solaria'}`}>
            {perspectiveBadge && (
              <div className="interlude-kicker">
                <span>{perspectiveBadge}</span>
                {bannerKicker && <span className="interlude-loc">• {bannerKicker}</span>}
              </div>
            )}
            {bannerTitle && <h3 className="interlude-title">{bannerTitle}</h3>}
            {narration && <p className="interlude-narration">{narration}</p>}
          </div>
        )}

        <div
          className={`dialogue-box sf-dialogue ${current.side} ${isIronhold ? 'ironhold' : 'solaria'}`}
          onClick={(e) => {
            e.stopPropagation();
            advance();
          }}
        >
        <div
          key={`${index}-${current.portraitId}-${current.expression}`}
          className={`sf-portrait-frame ${isIronhold ? 'ironhold' : 'solaria'} expr-${current.expression}`}
        >
          <CharacterPortrait
            id={current.portraitId}
            expression={current.expression}
            alt={current.speaker}
            className="sf-dialogue-portrait"
          />
        </div>

        <div className="dialogue-content">
          <div className="dialogue-header sf-header">
            <div className={`sf-nameplate ${isIronhold ? 'ironhold' : 'solaria'}`}>
              <span className="sf-speaker-name">
                {localizeSpeakerName(current.speaker, lang)}
              </span>
              {heroMeta && (
                <span className="sf-speaker-title">
                  {getLocalizedHeroTitle(current.portraitId as HeroId, lang)}
                </span>
              )}
            </div>
            <button
              className="btn-xs"
              onClick={(e) => {
                e.stopPropagation();
                onComplete();
              }}
            >
              {lang === 'es' ? 'Omitir ⏭' : lang === 'pt' ? 'Pular ⏭' : 'Skip ⏭'}
            </button>
          </div>
          <p className="dialogue-text sf-text">{displayText.slice(0, charCount)}</p>
          <div className="dialogue-footer">
            <span className="muted small">
              {index + 1} / {lines.length} •{' '}
              {lang === 'es'
                ? 'Haz clic o pulsa Espacio'
                : lang === 'pt'
                  ? 'Clique ou pressione Espaço'
                  : 'Click or press Space'}
            </span>
            <span className="dialogue-arrow">{isDoneTyping ? '▼' : '…'}</span>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
