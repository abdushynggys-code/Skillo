import { Link } from 'wouter';
import { PageHeading } from '../components/PageHeading';
import { Icon } from '../components/Icon';
import type { IconName } from '../components/Icon';
import { useI18n } from '../lib/i18n';

const activities: { path: string; title: string; description: string; icon: IconName }[] = [
  { path: '/speaking', title: 'Speaking practice', description: 'Have a conversation and try your answer again.', icon: 'headphones' },
  { path: '/summarize', title: 'Get to the Point!', description: 'Say what matters. Keep your meaning.', icon: 'pen' },
  { path: '/vocabulary', title: 'Vocabulary Games', description: 'Learn words, then use them.', icon: 'vocabulary' },
  { path: '/practice', title: 'Grammar Lab', description: 'Short explanations. A little practice.', icon: 'file' },
  { path: '/reading', title: 'Reading Room', description: 'Read, notice, understand.', icon: 'book' },
  { path: '/writing', title: 'Writing Workshop', description: 'Put an idea into words.', icon: 'pen' },
];

const tools: typeof activities = [
  { path: '/help', title: 'AI Tutor', description: 'Ask for an explanation when you need one.', icon: 'help' },
  { path: '/materials', title: 'Material library', description: 'Explore a topic without changing your path.', icon: 'book' },
  { path: '/scan', title: 'Scan my notes', description: 'Turn your own pages into practice.', icon: 'camera' },
];

function PracticeLinks({ items }: { items: typeof activities }) {
  const { t } = useI18n();
  return <div className="practice-hub-grid">
    {items.map((activity) => (
      <Link key={activity.path} className="practice-hub-card" href={activity.path}>
        <span className="hub-icon"><Icon name={activity.icon} size={25} /></span>
        <div><h3>{t(activity.title)}</h3><p>{t(activity.description)}</p></div>
        <Icon name="arrow" size={19} />
      </Link>
    ))}
  </div>;
}

export function PracticeHubPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHeading
        title={t('Practice')}
        description={t('Choose what helps you today.')}
      />
      <section className="practice-hub-section" aria-labelledby="practice-skills-title">
        <h2 id="practice-skills-title">{t('Skills')}</h2>
        <PracticeLinks items={activities} />
      </section>
      <section className="practice-hub-section" aria-labelledby="practice-tools-title">
        <h2 id="practice-tools-title">{t('Study tools')}</h2>
        <PracticeLinks items={tools} />
      </section>
    </>
  );
}
