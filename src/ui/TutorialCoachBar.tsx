import type { TutorialLesson, TutorialStep } from '@/data/tutorial';
import { CharacterPortrait } from '@/ui/CharacterPortrait';

interface TutorialCoachBarProps {
  lesson: TutorialLesson;
  step: TutorialStep;
  stepIndex: number;
}

export function TutorialCoachBar({ lesson, step, stepIndex }: TutorialCoachBarProps) {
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
            Lesson {lesson.number} • {stepIndex + 1} / {lesson.steps.length}
          </span>
        </div>
        <p>{step.instruction}</p>
      </div>
    </div>
  );
}
