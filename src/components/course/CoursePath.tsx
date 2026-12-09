import { levelNumber } from '../../lib/course/levels';
import { Link } from 'wouter';
import type { CourseUnit, LessonCompletion } from '../../lib/course/types';
import { isLessonUnlocked } from '../../lib/course/progress';
import { useI18n } from '../../lib/i18n';
import { Icon } from '../Icon';
import type { IconName } from '../Icon';
import { getWorkshop } from '../../data/course/workshops';

const icons: Record<string, IconName> = {
  story: 'book', grammar: 'file', practice: 'pen', listening: 'headphones',
  writing: 'pen', review: 'retry', checkpoint: 'trophy',
};

export function CoursePath({ units, completions }: { units: CourseUnit[]; completions: LessonCompletion[] }) {
  const { t } = useI18n();
  const isComplete = (lessonId: string) => completions.some((item) => item.lesson_id === lessonId && item.passed);
  const nextId = units.flatMap((unit) => unit.lessons).find((lesson) => !isComplete(lesson.id))?.id;

  return <div className="course-path">{units.map((unit, index) => {
    const moduleNumber = index % 4 + 1;
    const workshop = getWorkshop(unit.level, moduleNumber);
    const active = unit.lessons.some((lesson) => isLessonUnlocked(units, completions, lesson.id) && !isComplete(lesson.id));
    const completed = unit.lessons.filter((lesson) => isComplete(lesson.id)).length;
    const progress = Math.round((completed / unit.lessons.length) * 100);
    return <details id={index % 4 === 0 ? `course-level-${unit.level}` : undefined} key={unit.id} className="course-unit" data-unit={index + 1} open={active}>
      <summary>
        <span className="eyebrow">{t('Level')} {levelNumber(unit.level)} · {t('Module')} {index % 4 + 1}</span>
        <h2>{t(unit.title)}</h2>
        <span className="cefr-caption">{unit.level} · {t('CEFR reference')}</span>
        <p>{t(unit.description)}</p>
        <div className="course-unit-progress"><span><i style={{ width: `${progress}%` }} /></span><small>{completed}/{unit.lessons.length}</small></div>
      </summary>
      <ol>{unit.lessons.map((lesson, day) => {
        const complete = isComplete(lesson.id);
        const open = isLessonUnlocked(units, completions, lesson.id);
        const status = complete ? 'Completed' : lesson.id === nextId ? 'Start here' : open ? 'Ready when you are' : 'Complete the previous lesson';
        const content = <><span data-kind={lesson.kind} className={`course-node ${complete ? 'complete' : open ? 'available' : 'locked'}`}><Icon name={complete ? 'check' : icons[lesson.kind]} size={24} /></span><span><strong>{day + 1}. {t(lesson.title)}</strong><small>{t(status)}</small></span></>;
        return <li key={lesson.id} data-step={day + 1} className={lesson.id === nextId ? 'lesson-next' : ''}>{lesson.id === nextId && <span className="course-next-badge">{t('NEXT UP')}</span>}{open ? <Link href={`/course/${lesson.id}`} aria-label={`${t(lesson.title)} · ${t(complete ? 'Completed' : 'Start lesson')}`}>{content}</Link> : <div aria-disabled="true">{content}</div>}</li>;
      })}</ol>
      {workshop && <p className="course-workshop-link"><Link className="text-link" href={`/materials/${unit.level}/${moduleNumber}?practice=workshop`}>{t("Extra practice")} · {workshop.title}</Link></p>}
    </details>;
  })}</div>;
}
