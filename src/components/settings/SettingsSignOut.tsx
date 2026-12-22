import { useState } from 'react';
import { useLocation } from 'wouter';
import { signOut } from '../../lib/auth';
import { useLearning } from '../../lib/learningContext';
import { useI18n } from '../../lib/i18n';
import { Icon } from '../Icon';

export function SettingsSignOut() {
  const { session, preview, exitSandbox } = useLearning();
  const { t } = useI18n();
  const [, navigate] = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!session && !preview) return null;

  async function leave() {
    setBusy(true);
    setError('');
    try {
      if (preview) await exitSandbox();
      else {
        const { error: signOutError } = await signOut();
        if (signOutError) throw signOutError;
      }
      navigate(preview ? '/settings' : '/');
    } catch { setError('Could not sign out. Please try again.'); }
    finally { setBusy(false); }
  }

  return <div className="settings-sign-out">
    {error && <p role="alert">{t(error)}</p>}
    <button type="button" className="secondary" disabled={busy} onClick={() => void leave()}>
      <Icon name={preview ? 'back' : 'logout'} size={17} />
      {t(preview ? 'Exit sandbox' : busy ? 'Signing out…' : 'Sign out')}
    </button>
  </div>;
}
