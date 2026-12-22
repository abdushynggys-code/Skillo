import { Link } from 'wouter';
import type { CourseUnit, LessonCompletion } from '../../lib/course/types';
import { isLessonUnlocked } from '../../lib/course/progress';
import { levelNumber } from '../../lib/course/levels';
import { useI18n } from '../../lib/i18n';
import { Icon } from '../Icon';
import type { IconName } from '../Icon';

const icons: Record<CourseUnit['lessons'][number]['kind'], IconName> = {
  story: 'book', grammar: 'file', practice: 'pen', listening: 'headphones',
  writing: 'pen', review: 'retry', checkpoint: 'trophy',
};

type Props = {
  unit: CourseUnit;
  index: number;
  units: CourseUnit[];
  completions: LessonCompletion[];
  completedIds: ReadonlySet<string>;
  nextId?: string;
  active: boolean;
};

export function CourseModule({ unit, index, units, completions, completedIds, nextId, active }: Props) {
  const { t } = useI18n();
  const completed = unit.lessons.filter((lesson) => completedIds.has(lesson.id)).length;
  const rows = unit.lessons.map((lesson, day) => ({ lesson, day }));
  const pending = rows.filter(({ lesson }) => !completedIds.has(lesson.id));
  const earlier = active && pending.length ? rows.filter(({ lesson }) => completedIds.has(lesson.id)) : [];
  const visible = active && pending.length ? pending : rows;

  function lessonRow({ lesson, day }: (typeof rows)[number]) {
    const complete = completedIds.has(lesson.id);
    const unlocked = isLessonUnlocked(units, completions, lesson.id);
    const current = lesson.id === nextId;
    const status = complete ? 'Completed' : current ? 'Start here' : unlocked ? 'Ready when you are' : 'Complete the previous lesson';
    const row = (
      <>
        <span data-kind={lesson.kind} className={`course-node ${complete ? 'complete' : unlocked ? 'available' : 'locked'}`}>
          <Icon name={complete ? 'check' : icons[lesson.kind]} size={22} />
        </span>
        <span className="course-lesson-copy">
          <strong>{day + 1}. {t(lesson.title)}</strong>
          <small>{t(status)}</small>
        </span>
      </>
    );
    return (
      <li key={lesson.id} className={current ? 'lesson-next' : undefined}>
        {unlocked
          ? <Link href={`/course/${lesson.id}`} aria-current={current ? 'step' : undefined}>{row}</Link>
          : <div>{row}</div>}
      </li>
    );
  }

  return (
    <details id={index % 4 === 0 ? `course-level-${unit.level}` : undefined}
      className="course-unit" data-unit={index + 1} open={active}>
      <summary>
        <span className="course-unit-meta">{t('Level')} {levelNumber(unit.level)} · {unit.level} · {t('Module')} {index % 4 + 1}</span>
        <strong className="course-unit-title">{t(unit.title)}</strong>
        <span className="course-unit-count">{completed}/{unit.lessons.length} {t('lessons complete')}</span>
      </summary>
      <ol className="course-lesson-list">{visible.map(lessonRow)}</ol>
      {earlier.length > 0 && (
        <details className="course-completed-lessons">
          <summary>{t('Completed lessons')} ({earlier.length})</summary>
          <ol className="course-lesson-list">{earlier.map(lessonRow)}</ol>
        </details>
      )}
    </details>
  );
}
