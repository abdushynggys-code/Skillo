import { DailyQuestionCard } from '../components/social/DailyQuestionCard';
import { FriendPanel } from '../components/social/FriendPanel';
import { FollowPanel } from '../components/social/FollowPanel';
import { useLearning } from '../lib/learningContext';
import { useI18n } from '../lib/i18n';
import '../styles/social.css';

export function SocialPage() {
  const { t } = useI18n();
  const { demo, session } = useLearning();
  return <div className="social-page"><h1>{t('Social')}</h1>
    {demo || !session ? <p className="card">{t('Open Social in your signed-in workspace to find friends and try the daily question.')}</p>
      : <div className="social-grid" key={session.user.id}><FollowPanel /><DailyQuestionCard /><FriendPanel /></div>}
  </div>;
}
