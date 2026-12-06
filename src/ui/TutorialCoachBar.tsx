import type { TutorialLesson, TutorialStep } from '@/data/tutorial';
import { getLocalizedTutorialLesson, useI18n } from '@/i18n';
import { CharacterPortrait } from '@/ui/CharacterPortrait';

interface TutorialCoachBarProps {
  lesson: TutorialLesson;
  step: TutorialStep;
  stepIndex: number;
}

export function TutorialCoachBar({ lesson, step, stepIndex }: TutorialCoachBarProps) {
  const { lang, t } = useI18n();
  const locLesson = getLocalizedTutorialLesson(lesson, lang);
  const locInstruction = locLesson.steps[stepIndex]?.instruction ?? step.instruction;

  return (
    <div className="tutorial-coach-bar" role="status" aria-live="polite">
      <CharacterPortrait
        id={step.portraitId}
        expression="determined"
        className="tutorial-coach-face"
      />
      <div className="tutorial-coach-copy">
        <div className="tutorial-coach-meta">
          <strong>🎓 {step.speaker}</strong>
          <span className="tutorial-step-pill">
            {t('tutorial.lessonPill', {
              n: lesson.number,
              step: stepIndex + 1,
              total: lesson.steps.length,
            })}
          </span>
        </div>
        <p>{locInstruction}</p>
      </div>
    </div>
  );
}
