import { GameProgress } from '../components/GameProgress';
import { HomeProgress } from '../components/HomeProgress';
import { useI18n } from '../lib/i18n';
import { Link } from 'wouter';
import { ProfileCard } from '../components/ProfileCard';
import { useLearning } from '../lib/learningContext';
import { PageHeading } from '../components/PageHeading';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { FollowSummary } from '../components/profile/FollowSummary';

export function ProfilePage() {
  const { t } = useI18n();
  const { session, profile } = useLearning();

  return (
    <div className="profile-page">
      <PageHeading
        title={t('My profile')}
        description={t('Your progress and your community, in one place.')}
      />
      {session ? (
        <>
          <ProfileCard
            user={{
              ...session.user,
              user_metadata: {
                ...session.user.user_metadata,
                full_name: profile?.full_name || session.user.user_metadata.full_name,
              },
            }}
          />
          <section className="profile-learning-stats" aria-labelledby="profile-stats-title">
            <h2 id="profile-stats-title">{t('Learning stats')}</h2>
            <HomeProgress />
            <GameProgress />
          </section>
          <FollowSummary />
        </>
      ) : (
        <Card className="profile-card">
          <div className="profile-avatar profile-initial">{t('AM')}</div>
          <h1>{t('Alex Morgan')}</h1>
          <p className="profile-detail">{t('This is a demo profile. Sign in to start your own learning journey.')}</p>
          <Link className="button primary" href="/sign-in">
            {t('Sign in to Skillo')} <Icon name="arrow" size={16} />
          </Link>
        </Card>
      )}
    </div>
  );
}
