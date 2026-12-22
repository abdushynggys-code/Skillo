import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Redirect } from 'wouter';
import { Icon } from '../components/Icon';
import { PageHeading } from '../components/PageHeading';
import { useLearning } from '../lib/learningContext';
import { askStudentHelp, getStudentHelpRemaining, type HelpMessage } from '../lib/studentHelpApi';
import { useI18n } from '../lib/i18n';

const suggestions = [
  'Explain this idea in a simpler way.',
  'Help me understand a mistake I made.',
  'Give me a similar practice question.',
];

export function HelpPage() {
  const { profile, demo } = useLearning();
  const { preferences, t } = useI18n();
  const [messages, setMessages] = useState<HelpMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [remaining, setRemaining] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (demo || profile?.role !== 'student') return;
    void getStudentHelpRemaining().then(setRemaining).catch(() => undefined);
  }, [demo, profile?.role]);

  if (profile?.role === 'tutor') return <Redirect to="/" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || busy || demo) return;
    const prior = messages.slice(-8);
    setMessages((current) => [...current, { role: 'user', text: question }]);
    setDraft('');
    setBusy(true);
    setError('');
    try {
      const result = await askStudentHelp(question, prior, preferences.language);
      setMessages((current) => [...current, { role: 'model', text: result.text }]);
      setRemaining(result.remaining);
    } catch (caught) {
      setError(t(caught instanceof Error ? caught.message : 'Help is unavailable right now.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="help-page">
      <PageHeading title="AI Tutor" description="Ask about what you’re learning. Skillo explains the steps instead of just handing over an answer." />
      <div className="help-status" aria-label={t('AI Tutor allowance')}>
        <span><Icon name="sparkles" size={17} /> {remaining === null ? t('10 questions per day') : t('{remaining} questions left today', { remaining })}</span>
        <small>{t('Resets daily at 00:00 UTC')}</small>
      </div>

      <section className="help-chat" aria-label={t('AI Tutor conversation')}>
        {messages.length === 0 ? (
          <div className="help-welcome">
            <span className="help-orb"><Icon name="help" size={32} /></span>
            <h2>{t('What are you stuck on?')}</h2>
            <p>{t('Include the subject, the question, and what you have tried so far.')}</p>
            <div className="help-suggestions">
              {suggestions.map((suggestion) => (
                <button type="button" key={suggestion} onClick={() => setDraft(t(suggestion))}>{t(suggestion)}</button>
              ))}
            </div>
          </div>
        ) : (
          <div className="help-messages" aria-live="polite">
            {messages.map((message, index) => (
              <article className={`help-message ${message.role}`} key={`${message.role}-${index}`}>
                <strong>{message.role === 'user' ? t('You') : t('AI Tutor')}</strong>
                <p>{message.text}</p>
              </article>
            ))}
            {busy && <div className="help-thinking"><Icon name="loading" size={18} /> {t('AI Tutor is thinking…')}</div>}
          </div>
        )}
        {error && <p className="help-error" role="alert">{error}</p>}
        <form className="help-form" onSubmit={(event) => void submit(event)}>
          <label htmlFor="help-question">{t('Your question')}</label>
          <div>
            <textarea id="help-question" rows={3} maxLength={1200} value={draft} disabled={busy || demo || remaining === 0}
              onChange={(event) => setDraft(event.target.value)} placeholder={t(demo ? 'Sign in to use AI Tutor.' : 'What would you like help understanding?')} />
            <button type="submit" disabled={!draft.trim() || busy || demo || remaining === 0} aria-label={t('Send question')}>
              <Icon name="send" size={20} />
            </button>
          </div>
          <small>{draft.length}/1200 · {t('Do not share private information.')}</small>
        </form>
      </section>
    </div>
  );
}

