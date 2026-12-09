import { useState } from 'react';
import { Link } from 'wouter';
import { Icon } from '../Icon';
import { useI18n } from '../../lib/i18n';
import { signInPath } from '../../lib/authNavigation';

const samples = [
  { label: 'Travel', instruction: 'Read the update. What should you do?', context: 'The 10:30 train now leaves from platform 4, not platform 2. Your ticket is still valid.', prompt: 'Which platform should you use?', options: ['Platform 2', 'Platform 4', 'Buy a new ticket'], answer: 'Platform 4', feedback: 'Exactly. The departure time stayed the same; the platform changed.' },
  { label: 'Communication', instruction: 'Choose the word supported by the details.', context: 'Maya arrives on time and keeps every promise she makes.', prompt: 'Maya is…', options: ['reliable', 'curious', 'crowded'], answer: 'reliable', feedback: 'Right. A reliable person does what they promise.' },
  { label: 'Grammar', instruction: 'Choose the word that fits the time clue.', context: 'Yesterday, I ___ a useful new word.', prompt: 'Complete the sentence.', options: ['learn', 'learned', 'learning'], answer: 'learned', feedback: 'You got it. Yesterday takes the past tense.' },
] as const;

export function FirstWin() {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const sample = samples[index];
  const answer = answers[index] ?? '';
  const correct = answer === sample.answer;
  return <section className={`first-win ${correct ? 'is-correct' : ''}`} aria-labelledby="first-win-title">
    <div className="first-win-top"><span>{t(sample.label)}</span><span><Icon name="clock" size={14}/>{t('20 seconds')}</span></div>
    <div className="first-win-progress" aria-label={t('Mini lessons')}>{samples.map((item, i) => <button key={item.label} className={i === index ? 'current' : answers[i] === item.answer ? 'complete' : ''} aria-label={`${t('Mini lesson')} ${i + 1}`} aria-pressed={i === index} onClick={() => setIndex(i)}>{answers[i] === item.answer ? <Icon name="check" size={12}/> : i + 1}</button>)}</div>
    <p className="first-win-instruction">{t(sample.instruction)}</p><p className="mini-notice" lang="en">{sample.context}</p><h2 id="first-win-title">{t(sample.prompt)}</h2>
    <div className="first-win-options" aria-label={t('Answer options')}>{sample.options.map((option) => <button key={option} lang="en" aria-pressed={answer === option} className={answer === option ? correct ? 'right' : 'try-again' : ''} onClick={() => setAnswers({...answers, [index]: option})}>{option}{answer === option && <Icon name={correct ? 'check' : 'retry'} size={16}/>}</button>)}</div>
    <div className="first-win-feedback" role="status" aria-live="polite">{answer ? <><Icon name={correct ? 'success' : 'help'} size={19}/><span>{t(correct ? sample.feedback : 'Look for the detail that supports your answer. Try again.')}</span></> : <span>{t('Choose one answer. No timer.')}</span>}</div>
    {correct && <div className="first-win-bottom">{index < samples.length - 1 && <button className="text-button" onClick={() => setIndex(index + 1)}>{t('Next example')}</button>}<Link href={signInPath()} className="first-win-continue">{t('Keep learning')}</Link></div>}
  </section>;
}
