import type { CourseUnit, LessonCompletion } from '../../lib/course/types';
import { isLessonUnlocked } from '../../lib/course/progress';
import { useI18n } from '../../lib/i18n';
import { CourseModule } from './CourseModule';

export function CoursePath({ units, completions }: { units: CourseUnit[]; completions: LessonCompletion[] }) {
  const { t } = useI18n();
  const completedIds = new Set(completions.filter((item) => item.passed).map((item) => item.lesson_id));
  const unfinished = units.findIndex((unit) => unit.lessons.some((lesson) => !completedIds.has(lesson.id)));
  const currentIndex = unfinished < 0 ? units.length - 1 : unfinished;
  const current = units[currentIndex];
  const nextId = units.flatMap((unit) => unit.lessons)
    .find((lesson) => !completedIds.has(lesson.id) && isLessonUnlocked(units, completions, lesson.id))?.id;
  const upcoming = units.slice(currentIndex + 1);
  const earlier = units.slice(0, currentIndex);
  const module = (unit: CourseUnit, index: number, active = false) => (
    <CourseModule key={unit.id} unit={unit} index={index} units={units} completions={completions}
      completedIds={completedIds} nextId={nextId} active={active} />
  );

  return (
    <section className="course-path" aria-label={t('My Path')}>
      {current && module(current, currentIndex, true)}
      {upcoming.length > 0 && (
        <details className="course-module-group">
          <summary>{t('Upcoming modules')} <span>{upcoming.length}</span></summary>
          <div>{upcoming.map((unit, offset) => module(unit, currentIndex + offset + 1))}</div>
        </details>
      )}
      {earlier.length > 0 && (
        <details className="course-module-group">
          <summary>{t('Completed modules')} <span>{earlier.length}</span></summary>
          <div>{earlier.map((unit, index) => module(unit, index))}</div>
        </details>
      )}
    </section>
  );
}
