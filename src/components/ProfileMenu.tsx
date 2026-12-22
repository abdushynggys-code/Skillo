import { Link } from 'wouter';
import { useI18n } from '../lib/i18n';
import { useLearning } from '../lib/learningContext';

export function ProfileMenu() {
  const { t } = useI18n();
  const { profile, session, demo } = useLearning();
  const name = profile?.full_name || (demo ? 'Alex Morgan' : session?.user.email?.split('@')[0]) || 'Learner';
  const initials = name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  return (
    <Link href="/profile" className="profile-trigger" aria-label={t('My profile')}>
      <span className="avatar" aria-hidden="true">{initials}</span>
      <span className="profile-summary"><strong>{name.split(' ')[0]}</strong></span>
    </Link>
  );
}
