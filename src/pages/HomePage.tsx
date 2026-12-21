import { GameProgress } from '../components/GameProgress';
import { Link } from 'wouter';
import { HomeProgress } from '../components/HomeProgress';
import { Icon } from '../components/Icon';
import { useI18n } from '../lib/i18n';
import { useLearning } from '../lib/learningContext';
import { NextLessonCard } from '../components/course/NextLessonCard';

export function HomePage() {
  const { t } = useI18n();
  const { profile, demo } = useLearning();
  const name = profile?.full_name.trim().split(/\s+/)[0] || (demo ? 'Alex' : '');
  return (
    <div className="calm-home">
      <div className="calm-heading">
        <h1>{name ? t('Welcome, {name}.', { name }) : t('Welcome back.')}</h1>
        <p>{t('A little practice. Real progress.')}</p>
      </div>
      <NextLessonCard home />
      <GameProgress /><HomeProgress />
      <div className="home-progress-action"><Link href="/progress" className="text-link">{t('View full progress')}<Icon name="chart" size={16} /></Link></div>
      <div className="home-section-heading">
        <div><h2>{t('Keep learning')}</h2><p>{t('Pick up where you left off.')}</p></div>
        <Link href="/learn" className="text-link">{t('Explore activities')}<Icon name="arrow" size={16} /></Link>
      </div>
      <div className="home-shortcuts">
        <Link href="/materials">
          <span className="shortcut-icon"><Icon name="book" size={24} /></span>
          <div><strong>{t('Material library')}</strong><small>{t('Explore a useful lesson')}</small></div>
          <Icon name="chevron" size={17} />
        </Link>
        <Link href="/help">
          <span className="shortcut-icon"><Icon name="help" size={24} /></span>
          <div><strong>{t('AI Tutor')}</strong><small>{t('Ask about what you are learning')}</small></div>
          <Icon name="chevron" size={17} />
        </Link>
        <Link href="/vocabulary">
          <span className="shortcut-icon"><Icon name="vocabulary" size={24} /></span>
          <div><strong>{t('Vocabulary Games')}</strong><small>{t('Learn words, then use them.')}</small></div>
          <Icon name="chevron" size={17} />
        </Link>
      </div>
    </div>
  );
}
