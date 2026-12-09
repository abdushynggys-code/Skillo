import { Link } from 'wouter';
import { useI18n } from '../../lib/i18n';
import { signInPath } from '../../lib/authNavigation';

const tracks = [
  { name: 'English communication', status: 'Available now', example: 'Understand a changed train platform, write a clear message, and speak with confidence.', tone: 'blue' },
  { name: 'Everyday maths', status: 'Coming next', example: 'Compare prices, estimate a total, and understand the numbers behind a decision.', tone: 'green' },
  { name: 'Clear thinking', status: 'Planned', example: 'Find the useful detail, explain your reasoning, and make stronger choices.', tone: 'violet' },
] as const;

export function SkillTracks() {
  const { t } = useI18n();
  return <section className="skill-tracks" id="skills">
    <header><p className="skillo-kicker">{t('CHOOSE A DIRECTION')}</p><h2>{t('Start with one useful skill.')}</h2><p>{t('Your progress, routine, and account stay together as Skillo grows.')}</p></header>
    <div className="skill-track-grid">{tracks.map((track, index) => <article className={`skill-track skill-track-${track.tone}`} key={track.name}>
      <div><span>{t(track.status)}</span></div><h3>{t(track.name)}</h3><p>{t(track.example)}</p>
      {index === 0 ? <Link href={signInPath()}>{t('Open this skill')}</Link> : <span className="skill-track-muted">{t('Not available yet')}</span>}
    </article>)}</div>
  </section>;
}
