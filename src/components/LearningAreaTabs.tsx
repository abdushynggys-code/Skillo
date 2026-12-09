import { Link } from 'wouter';
import { useI18n } from '../lib/i18n';
import { Icon } from './Icon';
import type { IconName } from './Icon';

type Tab = { id: string; href: string; label: string; icon: IconName };

const groups: Record<'path' | 'practice', Tab[]> = {
  path: [
    { id: 'path', href: '/course', label: 'My Path', icon: 'target' },
    { id: 'materials', href: '/materials', label: 'Materials', icon: 'book' },
  ],
  practice: [
    { id: 'practice', href: '/learn', label: 'Practice', icon: 'pen' },
    { id: 'homework', href: '/homework', label: 'Homework', icon: 'homework' },
  ],
};

export function LearningAreaTabs({ group, active }: { group: keyof typeof groups; active: string }) {
  const { t } = useI18n();
  return (
    <nav className="learning-area-tabs" aria-label={t(group === 'path' ? 'Path navigation' : 'Practice navigation')}>
      {groups[group].map((tab) => (
        <Link key={tab.id} href={tab.href} className={tab.id === active ? 'active' : ''} aria-current={tab.id === active ? 'page' : undefined}>
          <Icon name={tab.icon} size={17} />
          {t(tab.label)}
        </Link>
      ))}
    </nav>
  );
}

