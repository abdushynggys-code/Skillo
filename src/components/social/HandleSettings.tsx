import { useState, type FormEvent } from 'react';
import { useI18n } from '../../lib/i18n';
import { saveHandle, type DirectoryProfile } from '../../lib/social';

export function HandleSettings({ profile, onSave }: { profile: DirectoryProfile | null; onSave: () => Promise<void> }) {
  const { t } = useI18n();
  const [handle, setHandle] = useState(profile?.handle ?? '');
  const [discoverable, setDiscoverable] = useState(profile?.discoverable ?? false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    try {
      await saveHandle(handle.trim(), discoverable);
      await onSave();
      setStatus('Saved');
    } catch (err) { setStatus(err instanceof Error ? err.message : 'Could not save handle.'); }
    finally { setBusy(false); }
  }
  return <form className="social-handle" onSubmit={submit}>
    <label className="field">{t('Your handle')}
      <input required pattern="[a-z][a-z0-9_]{2,23}" minLength={3} maxLength={24} value={handle} autoCapitalize="none"
        onChange={e => setHandle(e.target.value.toLowerCase())} aria-describedby="social-handle-help" />
    </label>
    <small id="social-handle-help">{t('Choose a nickname starting with a letter. Use 3–24 letters, numbers or underscores.')}</small>
    <label className="social-opt"><input type="checkbox" checked={discoverable} onChange={e => setDiscoverable(e.target.checked)} />
      {t('Let people find me by my exact handle')}</label>
    <button className="secondary" disabled={busy}>{t('Save handle')}</button>
    {status && <span role="status">{t(status)}</span>}
  </form>;
}
