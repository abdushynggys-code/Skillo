import { Icon } from './Icon';
import { useI18n } from '../lib/i18n';
import type { AccountIntent } from '../lib/accountIntent';

export function AccountRolePicker({ onChange }: {
  onChange: (role: AccountIntent) => void;
}) {
  const { t } = useI18n();
  return <section className="card role-step">
    <h1 tabIndex={-1}>{t('Are you here to learn or teach?')}</h1>
    <div className="role-actions">{(['student', 'tutor'] as const).map(role => (
      <button className="role-choice" key={role} onClick={() => onChange(role)}>
        <Icon name={role === 'student' ? 'book' : 'tutor'} size={26} />
        <span><strong>{t(role === 'student' ? 'Student' : 'Teacher')}</strong>
        <small>{t(role === 'student' ? 'I want to build my skills' : 'I help students learn')}</small></span>
      </button>
    ))}</div>
  </section>;
}
