import { useState } from 'react';
import { readNotification, usePlatform } from '../../lib/platform';
import { useI18n } from '../../lib/i18n';

export function SettingsNotifications() {
  const { state, error: platformError, refresh } = usePlatform();
  const { t } = useI18n();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function markRead(id: string) {
    setBusyId(id);
    setError('');
    try { await readNotification(id); await refresh(); }
    catch { setError('Could not update notification. Try again.'); }
    finally { setBusyId(null); }
  }

  return <div className="settings-notifications">
    {error && <p role="alert">{t(error)}</p>}
    {platformError && <button type="button" onClick={() => void refresh()}>{t('Try again')}</button>}
    {!platformError && !state.notifications.length && <p>{t('You are all caught up. New updates will appear here.')}</p>}
    {!!state.notifications.length && <ul>{state.notifications.map((item) => <li key={item.id} className={item.read_at ? '' : 'unread'}>
      <div><strong>{t(item.title)}</strong><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString()}</time></div>
      <p>{t(item.body)}</p>
      {!item.read_at && <button type="button" className="text-button" disabled={busyId === item.id}
        onClick={() => void markRead(item.id)}>{t('Mark as read')}</button>}
    </li>)}</ul>}
  </div>;
}
