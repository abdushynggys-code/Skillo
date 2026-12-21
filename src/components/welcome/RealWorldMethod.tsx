import { Link } from 'wouter';
import { useI18n } from '../../lib/i18n';
import { signInPath } from '../../lib/authNavigation';

const steps = [
  ['Notice what matters', 'Your classmate needs the notes before 4:00.'],
  ['Practise the response', 'Choose a reply that confirms what you will do and when.'],
  ['Use it with confidence', 'Give a clear answer that the other person can rely on.'],
] as const;

export function RealWorldMethod() {
  const { t } = useI18n();
  return <section className="real-world-method" id="method">
    <div className="real-world-heading"><h2>{t('Practice should lead somewhere.')}</h2><p>{t('Every lesson starts with a situation, asks you to make a choice, and ends with something you can actually do.')}</p></div>
    <div className="real-world-example"><div className="real-world-ticket"><span>{t('REAL EXAMPLE')}</span><p className="real-world-prompt">{t('“Can you send me the notes before 4?”')}</p><div className="real-world-reply"><small>{t('YOUR REPLY')}</small><strong>{t('Yes — I’ll send them by 3:30.')}</strong></div></div>
      <div className="real-world-steps">{steps.map(([title, body]) => <article key={title}><span aria-hidden="true"/><div><h3>{t(title)}</h3><p>{t(body)}</p></div></article>)}</div>
    </div>
    <Link className="skillo-primary" href={signInPath()}>{t('Try your first lesson')}</Link>
  </section>;
}
