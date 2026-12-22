import { useEffect, useState, type FormEvent } from 'react';
import { useLearning } from '../../lib/learningContext';
import { useLearningActions } from '../../lib/useLearningActions';
import { useI18n } from '../../lib/i18n';
import { Icon } from '../Icon';

export function SettingsAccount() {
  const { profile } = useLearning();
  const actions = useLearningActions();
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [target, setTarget] = useState(3);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setName(profile?.full_name ?? '');
    setGoal(profile?.goal ?? 'Learn for my own goals');
    setTarget(profile?.weekly_target ?? 3);
  }, [profile]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!profile) return;
    setBusy(true);
    setMessage('');
    try {
      const saved = await actions.settings(profile.id, { full_name: name.trim(), goal: goal.trim(), weekly_target: target });
      setMessage(t(saved ? 'Settings saved.' : 'Could not save your settings. Please try again.'));
    } catch { setMessage(t('Could not save your settings. Please try again.')); }
    finally { setBusy(false); }
  }

  return <form className="settings-account-form" onSubmit={(event) => void submit(event)}>
    <label className="field">{t('Your name')}<input value={name} onChange={(event) => setName(event.target.value)} required maxLength={80} /></label>
    <label className="field">{t('Your learning goal')}<input value={goal} onChange={(event) => setGoal(event.target.value)} required maxLength={160} /></label>
    <label className="field">{t('Practice days per week')}<select value={target} onChange={(event) => setTarget(Number(event.target.value))}>
      {Array.from({ length: 7 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} {t(index ? 'days per week' : 'day per week')}</option>)}
    </select></label>
    <div className="settings-account-note"><Icon name="shield" size={18} /><span>{t('Your learning progress stays with your account.')}</span></div>
    {message && <p className="settings-save-message" role="status">{message}</p>}
    <button disabled={busy}><Icon name="save" size={16} />{t(busy ? 'Saving…' : 'Save changes')}</button>
  </form>;
}
