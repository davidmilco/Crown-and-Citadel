import { useEffect, useRef } from 'react';
import type { TutorialLesson, TutorialStep } from '@/data/tutorial';
import { renderPortrait } from '@/renderer/portraits';

interface TutorialCoachBarProps {
  lesson: TutorialLesson;
  step: TutorialStep;
  stepIndex: number;
}

export function TutorialCoachBar({ lesson, step, stepIndex }: TutorialCoachBarProps) {
  const faceRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = faceRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (ctx) renderPortrait(ctx, step.portraitId, 'determined');
  }, [step.portraitId]);

  return (
    <div className="tutorial-coach-bar" role="status" aria-live="polite">
      <canvas ref={faceRef} width={64} height={64} className="tutorial-coach-face" />
      <div className="tutorial-coach-copy">
        <div className="tutorial-coach-meta">
          <strong>🎓 {step.speaker}</strong>
          <span className="tutorial-step-pill">
            Lesson {lesson.number} • {stepIndex + 1} / {lesson.steps.length}
          </span>
        </div>
        <p>{step.instruction}</p>
      </div>
    </div>
  );
}
