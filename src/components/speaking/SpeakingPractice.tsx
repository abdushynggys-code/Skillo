import { useEffect, useRef, useState } from 'react';
import { maxSpeakingTurns } from '../../../supabase/functions/_shared/speaking';
import type { SpeakingExchange, SpeakingFeedback, SpeakingScene } from '../../../supabase/functions/_shared/speaking';
import { recordingAnswer, sendSpeakingTurn } from '../../lib/speakingApi';
import { useI18n } from '../../lib/i18n';
import { VoicePrompt } from './VoicePrompt';
import { RecordedAnswer } from './RecordedAnswer';

export function SpeakingPractice({ scene, onExit }: { scene: SpeakingScene; onExit: () => void }) {
  const { t } = useI18n();
  const [history, setHistory] = useState<SpeakingExchange[]>([]);
  const [question, setQuestion] = useState<string>(scene.opening);
  const [input, setInput] = useState<'record' | 'type'>('record');
  const [draft, setDraft] = useState('');
  const [feedback, setFeedback] = useState<SpeakingFeedback | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const controller = useRef<AbortController>();
  const heading = useRef<HTMLHeadingElement>(null);
  const finished = history.length === maxSpeakingTurns;
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => { if (history.length) heading.current?.focus(); }, [history.length]);

  async function send(clip?: Blob) {
    if (controller.current) return;
    const current = new AbortController();
    controller.current = current;
    setBusy(true); setError('');
    try {
      const answer = clip ? await recordingAnswer(clip) : { answer: draft.trim() };
      const result = await sendSpeakingTurn(scene.id, question, history, answer, current.signal);
      if (!current.signal.aborted) setFeedback(result);
    } catch (cause) {
      if (!current.signal.aborted) setError(cause instanceof Error ? cause.message : 'Could not send your answer. Try again.');
    } finally {
      if (!current.signal.aborted) { controller.current = undefined; setBusy(false); }
    }
  }
  function advance() {
    if (!feedback) return;
    setHistory([...history, { question, answer: feedback.transcript }]);
    setQuestion(feedback.reply); setDraft(''); setFeedback(null); setError('');
  }

  return <section className="card speaking-session">
    <p className="speaking-goal" lang="en">{scene.goal}</p>
    <div className="speaking-turn-count"><span>{finished ? t('Conversation complete') : t('Turn {turn} of {total}', { turn: history.length + 1, total: maxSpeakingTurns })}</span>
      <progress aria-label={t('Conversation progress')} max={maxSpeakingTurns} value={history.length} />
    </div>
    <h2 ref={heading} tabIndex={-1}>{scene.role}</h2>
    <VoicePrompt key={history.length} text={question} />
    {finished ? <>
      <details><summary>{t('Review your conversation')}</summary>
        <ol className="speaking-history">{history.map((turn, index) => <li key={index}><strong lang="en">{turn.question}</strong><p lang="en">{turn.answer}</p></li>)}</ol>
      </details>
      <button onClick={onExit}>{t('Choose another scene')}</button>
    </> : feedback ? <div className="speaking-feedback">
      <div role="status"><h3>{t('Your answer')}</h3><p lang="en">{feedback.transcript}</p>
        <h3>{t('Coach feedback')}</h3><p lang="en">{feedback.tip}</p></div>
      <div className="button-row"><button onClick={advance}>{t(history.length === maxSpeakingTurns - 1 ? 'Finish conversation' : 'Continue conversation')}</button>
        <button className="secondary" onClick={() => setFeedback(null)}>{t('Retry this answer')}</button></div>
    </div> : <>
      <fieldset className="speaking-input-mode" disabled={busy}>
        <legend>{t('How would you like to answer?')}</legend>
        <label><input type="radio" name="reply-type" checked={input === 'record'} onChange={() => { setInput('record'); setError(''); }} />{t('Record')}</label>
        <label><input type="radio" name="reply-type" checked={input === 'type'} onChange={() => { setInput('type'); setError(''); }} />{t('Type')}</label>
      </fieldset>
      {input === 'record' ? <RecordedAnswer busy={busy} onSend={(clip) => void send(clip)} /> :
        <form className="form" onSubmit={(event) => { event.preventDefault(); if (draft.trim()) void send(); }}>
          <label className="field">{t('Your reply in English')}<textarea lang="en" required maxLength={1200} rows={3} disabled={busy} value={draft} onChange={(e) => setDraft(e.target.value)} /></label>
          <button disabled={busy || !draft.trim()}>{t(busy ? 'Reading your reply…' : 'Send answer')}</button>
        </form>}
      {error && <p role="alert" className="message">{t(error)}</p>}
    </>}
  </section>;
}
