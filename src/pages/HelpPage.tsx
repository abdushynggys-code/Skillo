import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Redirect } from 'wouter';
import { Icon } from '../components/Icon';
import { PageHeading } from '../components/PageHeading';
import { useLearning } from '../lib/learningContext';
import { askStudentHelp, getStudentHelpRemaining, type HelpMessage } from '../lib/studentHelpApi';

const suggestions = [
  'Explain this idea in a simpler way.',
  'Help me understand a mistake I made.',
  'Give me a similar practice question.',
];

export function HelpPage() {
  const { profile, demo } = useLearning();
  const [messages, setMessages] = useState<HelpMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [remaining, setRemaining] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (demo || profile?.role !== 'student') return;
    void getStudentHelpRemaining().then(setRemaining).catch(() => undefined);
  }, [demo, profile?.role]);

  if (profile?.role === 'tutor') return <Redirect to="/tutor" replace />;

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
      const result = await askStudentHelp(question, prior);
      setMessages((current) => [...current, { role: 'model', text: result.text }]);
      setRemaining(result.remaining);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Help is unavailable right now.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="help-page">
      <PageHeading eyebrow="LEARN WITH SUPPORT" title="Help" description="Ask about what you’re learning. Skillo explains the steps instead of just handing over an answer." />
      <div className="help-status" aria-label="Help allowance">
        <span><Icon name="sparkles" size={17} /> {remaining === null ? '10 questions per day' : `${remaining} questions left today`}</span>
        <small>Resets daily at 00:00 UTC</small>
      </div>

      <section className="help-chat" aria-label="Skillo Help conversation">
        {messages.length === 0 ? (
          <div className="help-welcome">
            <span className="help-orb"><Icon name="help" size={32} /></span>
            <h2>What are you stuck on?</h2>
            <p>Include the subject, the question, and what you have tried so far.</p>
            <div className="help-suggestions">
              {suggestions.map((suggestion) => (
                <button type="button" key={suggestion} onClick={() => setDraft(suggestion)}>{suggestion}</button>
              ))}
            </div>
          </div>
        ) : (
          <div className="help-messages" aria-live="polite">
            {messages.map((message, index) => (
              <article className={`help-message ${message.role}`} key={`${message.role}-${index}`}>
                <strong>{message.role === 'user' ? 'You' : 'Skillo'}</strong>
                <p>{message.text}</p>
              </article>
            ))}
            {busy && <div className="help-thinking"><Icon name="loading" size={18} /> Skillo is thinking…</div>}
          </div>
        )}
        {error && <p className="help-error" role="alert">{error}</p>}
        <form className="help-form" onSubmit={(event) => void submit(event)}>
          <label htmlFor="help-question">Your question</label>
          <div>
            <textarea id="help-question" rows={3} maxLength={1200} value={draft} disabled={busy || demo || remaining === 0}
              onChange={(event) => setDraft(event.target.value)} placeholder={demo ? 'Sign in as a student to use Help.' : 'What would you like help understanding?'} />
            <button type="submit" disabled={!draft.trim() || busy || demo || remaining === 0} aria-label="Send question">
              <Icon name="send" size={20} />
            </button>
          </div>
          <small>{draft.length}/1200 · Do not share private information.</small>
        </form>
      </section>
    </div>
  );
}

