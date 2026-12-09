import { Link } from 'wouter';
import { useI18n } from '../../lib/i18n';
import { signInPath } from '../../lib/authNavigation';

const steps = [
  ['Notice what matters', 'The 10:30 train still leaves on time, but now from platform 4.'],
  ['Practise the decision', 'Choose the detail that changes what you need to do.'],
  ['Use it with confidence', 'Know where to go—and why—outside the lesson.'],
] as const;

export function RealWorldMethod() {
  const { t } = useI18n();
  return <section className="real-world-method" id="method">
    <div className="real-world-heading"><p className="skillo-kicker">{t('FROM SCREEN TO REAL LIFE')}</p><h2>{t('Practice should lead somewhere.')}</h2><p>{t('Every lesson starts with a situation, asks you to make a choice, and ends with something you can actually do.')}</p></div>
    <div className="real-world-example"><div className="real-world-ticket"><span>{t('REAL EXAMPLE')}</span><strong>10:30</strong><p>{t('Platform changed')}</p><b>2 → 4</b></div>
      <div className="real-world-steps">{steps.map(([title, body]) => <article key={title}><span aria-hidden="true"/><div><h3>{t(title)}</h3><p>{t(body)}</p></div></article>)}</div>
    </div>
    <Link className="skillo-primary" href={signInPath()}>{t('Try your first lesson')}</Link>
  </section>;
}
