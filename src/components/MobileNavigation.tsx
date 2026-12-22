import { Link, useLocation } from 'wouter';
import { Icon } from './Icon';
import type { IconName } from './Icon';
import { useI18n } from '../lib/i18n';
import { isPracticePath } from '../lib/navigation';

type MobileItem = { href: string; label: string; icon: IconName; active: boolean };

export function MobileNavigation() {
  const [location] = useLocation();
  const { t } = useI18n();
  const items: MobileItem[] = [
    { href: '/', label: 'Home', icon: 'home', active: location === '/' },
    { href: '/course', label: 'My Path', icon: 'target', active: location.startsWith('/course') || location === '/placement' },
    { href: '/learn', label: 'Practice', icon: 'pen', active: isPracticePath(location) },
  ];
  return (
    <nav className="mobile-bottom-nav" aria-label={t('Main navigation')}>
      {items.map((item) => (
        <Link key={item.href} href={item.href} aria-current={item.active ? 'page' : undefined}
          className={item.active ? 'selected' : ''}>
          <Icon name={item.icon} size={21} />
          <span>{t(item.label)}</span>
        </Link>
      ))}
    </nav>
  );
}
