import { CourseProgressPanel } from '../components/course/CourseProgressPanel';
import { GameProgress } from '../components/GameProgress';
import { useI18n } from '../lib/i18n';
import { PageHeading } from '../components/PageHeading';
import { Milestones } from '../components/Milestones';
import { CommunicationHistory } from '../components/CommunicationHistory';
import { useLearning } from '../lib/learningContext';

export function ProgressPage() {
  const { t } = useI18n();
  const { data, profile } = useLearning();
  return (
    <>
      <PageHeading
        title={t('Look how far you’re coming.')}
        description={t('Your practice, your progress. Every small win belongs here.')}
        action={
          <span className="status-badge blue">
            {t('Weekly goal:')} {profile?.weekly_target ?? 3} {t('practice days')}
          </span>
        }
      />
      <GameProgress /><CourseProgressPanel />
      <CommunicationHistory attempts={data.conciseAttempts} />
      <Milestones />
    </>
  );
}
