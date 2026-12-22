import { useEffect, useState } from 'react';
import { useI18n } from '../../lib/i18n';
import { answerToday, getToday, type DailyQuestion } from '../../lib/social';

export function DailyQuestionCard({ home = false }: { home?: boolean }) {
  const { t } = useI18n();
  const [question, setQuestion] = useState<DailyQuestion | null>(null);
  const [selection, setSelection] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [version, reload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const now = new Date();
    const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    const timer = setTimeout(() => reload(v => v + 1), midnight - now.getTime() + 100);
    setQuestion(null);
    setSelection(null);
    setError('');
    getToday(controller.signal).then(result => {
      if (!controller.signal.aborted) setQuestion(result);
    }).catch(() => {
      if (!controller.signal.aborted) setError('The daily question is unavailable. Try again in a moment.');
    });
    return () => { controller.abort(); clearTimeout(timer); };
  }, [version]);
  async function submit() {
    if (!question || selection === null || busy) return;
    const day = question.day;
    setBusy(true);
    setError('');
    try {
      const result = await answerToday(day, selection);
      setQuestion(current => current?.day === day ? result : current);
    } catch {
      setError('Could not save your answer. Refresh the question and try again.');
    } finally { setBusy(false); }
  }

  const answered = question?.choice !== undefined;
  return <section className={`card social-card ${home ? 'home-question-card' : ''}`} aria-labelledby="daily-title">
    <header><h2 id="daily-title">{t(home ? 'Daily Question' : 'Question of the day')}</h2>
      <small>{t('Advanced English')}{question && ' · ' + question.day + ' UTC'}</small></header>
    {error && <div role="alert"><p>{t(error)}</p><button className="secondary" onClick={() => reload(v => v + 1)}>{t('Refresh question')}</button></div>}
    {!error && !question && <p role="status">{t('Preparing today’s question…')}</p>}
    {question && <>
      <blockquote lang="en">{question.passage}</blockquote>
      <form onSubmit={event => { event.preventDefault(); void submit(); }}>
        <fieldset disabled={busy || answered}>
          <legend lang="en">{question.prompt}</legend>
          {question.options.map((option, index) => <label className="social-answer" key={index}>
            <input type="radio" name="daily-answer" checked={(question.choice ?? selection) === index} onChange={() => setSelection(index)} />
            <span lang="en">{option}</span>
          </label>)}
        </fieldset>
        {!answered && <button disabled={selection === null || busy}>{t(busy ? 'Saving…' : 'Check answer')}</button>}
      </form>
      {answered && <div className="social-explanation" role="status">
        <strong>{t(question.choice === question.correctIndex ? 'Correct' : 'Best answer')}</strong>
        {question.correctIndex !== undefined && <p lang="en">{question.options[question.correctIndex]}</p>}
        <p lang="en">{question.explanation}</p>
      </div>}
    </>}
  </section>;
}
