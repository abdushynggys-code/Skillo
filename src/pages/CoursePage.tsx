import { Link, Redirect } from 'wouter';
import { CoursePath } from '../components/course/CoursePath';
import { CourseSkills } from '../components/course/CourseSkills';
import { PageLoading } from '../components/PageLoading';
import { Icon } from '../components/Icon';
import { buildPersonalLearningPath } from '../data/course/units';
import { useCourse } from '../lib/course/context';
import { levelNumber } from '../lib/course/levels';
import { useI18n } from '../lib/i18n';
import '../styles/course-focus.css';

export function CoursePage() {
  const { state, loading, error, refresh } = useCourse();
  const { t } = useI18n();
  if (loading) return <PageLoading />;
  if (error) {
    return (
      <section className="card error-state">
        <p>{t(error)}</p>
        <button onClick={() => void refresh()}>{t('Try again')}</button>
      </section>
    );
  }
  if (!state.placement) return <Redirect to="/placement" replace />;

  const { placement, completions, reviews } = state;
  const units = buildPersonalLearningPath(placement);
  const due = reviews.filter((card) => new Date(card.due_at).getTime() <= Date.now()).length;
  const completedIds = new Set(completions.filter((item) => item.passed).map((item) => item.lesson_id));
  const finished = units.every((unit) => unit.lessons.every((lesson) => completedIds.has(lesson.id)));

  return (
    <div className="course-page course-page-focused">
      <header className="course-path-header">
        <div>
          <p className="course-path-kicker">{t('Your learning path')}</p>
          <h1>{t('My Path')}</h1>
          <p className="course-path-context">
            {t('Level')} {levelNumber(placement.level)} <span aria-hidden="true">·</span> {placement.level}
            <span aria-hidden="true">·</span> {t(placement.settings.interest)}
          </p>
        </div>
        <Link className="course-path-retake" href="/placement">{t('Retake level check')}</Link>
      </header>

      {(due > 0 || finished) && (
        <Link className="course-path-review" href={due > 0 ? '/course/review' : '/course/challenge'}>
          <Icon name="retry" size={18} />
          {due > 0 ? t('{count} items ready to review', { count: due }) : t('Keep practising')}
          <Icon name="arrow" size={16} />
        </Link>
      )}

      <CoursePath units={units} completions={completions} />

      <CourseSkills placement={placement} />
    </div>
  );
}
