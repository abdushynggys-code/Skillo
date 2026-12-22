import { Link } from 'wouter';
import { Icon } from '../components/Icon';
import { useI18n } from '../lib/i18n';
import { useLearning } from '../lib/learningContext';

export function HomePage() {
  const { t } = useI18n();
  const { profile, demo } = useLearning();
  const name = profile?.full_name.trim().split(/\s+/)[0] || (demo ? 'Alex' : '');
  return (
    <div className="calm-home minimal-home">
      <div className="calm-heading">
        <h1>{name ? t('Welcome, {name}.', { name }) : t('Welcome back.')}</h1>
        <p>{t('Your learning, your choice.')}</p>
      </div>
      <section className="home-entry" aria-labelledby="home-entry-title">
        <span className="eyebrow">{t('START HERE')}</span>
        <h2 id="home-entry-title">{t('Learn at your own pace.')}</h2>
        <p>{t('Choose a lesson or practise a skill whenever you are ready.')}</p>
        <div className="home-entry-actions">
          <Link href="/course" className="button primary">{t('Open My Path')}<Icon name="arrow" size={17} /></Link>
          <Link href="/learn" className="button secondary">{t('Explore Practice')}</Link>
        </div>
      </section>
    </div>
  );
}
