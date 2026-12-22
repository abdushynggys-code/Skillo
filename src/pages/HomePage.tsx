import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { Streaker } from '../components/Streaker';
import { SparkReveal, type SparkRevealDetails } from '../components/SparkReveal';
import { DailyQuestionCard } from '../components/social/DailyQuestionCard';
import { sparkCollections } from '../data/sparkCollections';
import { sparkTiers } from '../data/streakSparks';
import { useCourse } from '../lib/course/context';
import { nextCourseStep } from '../lib/course/nextStep';
import { useI18n } from '../lib/i18n';
import { useLearning } from '../lib/learningContext';
import { gameLevel, usePlatform, xpForLevel } from '../lib/platform';
import '../styles/social.css';
import '../styles/pages/home-dashboard.css';

function StreakBanner() {
  const { state, loading, error, refresh } = usePlatform();
  const { t } = useI18n();
  const level = gameLevel(state.wallet.xp);
  const earned = state.wallet.xp - xpForLevel(level);
  const needed = xpForLevel(level + 1) - xpForLevel(level);
  return <section className="home-streak" aria-labelledby="home-streak-title">
    <div className="home-streak-art"><Streaker item={state.wallet.equipped} large /></div>
    <div className="home-streak-copy">
      <span className="home-kicker">{t('YOUR STREAK')}</span>
      <h2 id="home-streak-title">{loading ? t('Loading your streak…') : error ? t('Streak unavailable') : t('{days} day streak', { days: state.streak.toLocaleString() })}</h2>
      <p>{error ? t('Your streak could not be loaded.') : t('Keep it going with a lesson today.')}</p>
    </div>
    {error ? <button className="button secondary" onClick={() => void refresh()}>{t('Try again')}</button>
      : <Link href="/shop" className="home-streak-link">{t('Explore Sparks')} <span aria-hidden="true">→</span></Link>}
    {!error && <div className="home-streak-stats" aria-label={t('Spark progress')}>
      <div><strong>{t('Level')} {level}</strong><span>{earned} / {needed} XP</span></div>
      <progress value={earned} max={needed} aria-label={t('Player level progress')} />
      <span>{state.wallet.coins.toLocaleString()} {t('Coins')}</span>
    </div>}
  </section>;
}

function LessonBanner() {
  const { state, loading, error, refresh } = useCourse();
  const { t } = useI18n();
  const step = nextCourseStep(state);
  const hasReviews = state.reviews.some(card => new Date(card.due_at).getTime() <= Date.now());
  const href = step?.href ?? (!state.placement ? '/placement' : hasReviews ? '/course/review' : '/course/challenge');
  const title = step ? step.lesson.title : !state.placement ? 'Find your starting point' : hasReviews ? 'Remember and review' : 'Beyond the path';
  const action = step ? 'Continue lesson' : !state.placement ? 'Start level check' : 'Keep practising';
  const detail = step ? `${t('English path')} · ${t('Lesson')} ${step.lessonNumber}` : !state.placement ? t('A quick level check. Then a plan that fits.') : t('Keep growing at your own pace.');
  return <section className="home-lesson" aria-labelledby="home-lesson-title">
    <div>
      <span className="home-kicker">{t(step ? 'CONTINUE YOUR LESSON' : 'YOUR NEXT STEP')}</span>
      <h2 id="home-lesson-title">{t(title)}</h2>
      <p>{detail}</p>
    </div>
    {loading ? <button className="button primary" disabled>{t('Getting your lesson ready…')}</button>
      : error ? <button className="button primary" onClick={() => void refresh()}>{t('Try again')}</button>
      : <Link className="button primary" href={href}>{t(action)} <span aria-hidden="true">→</span></Link>}
    {error && <p role="alert">{t(error)}</p>}
  </section>;
}

function DailyThoughtCard() {
  const { t } = useI18n();
  return <section className="home-daily-card" aria-labelledby="home-thought-title">
    <h2 id="home-thought-title">{t('Daily Thought')}</h2>
    <p>{t('A thought for today will appear here when available.')}</p>
  </section>;
}

export function HomePage() {
  const { t } = useI18n();
  const { profile, demo, session } = useLearning();
  const { state: platform, loading: platformLoading, error: platformError } = usePlatform();
  const [reveal, setReveal] = useState<SparkRevealDetails | null>(null);
  useEffect(() => {
    if (platformLoading || platformError || !session?.user.id) return;
    const key = `skillo-spark-tier-seen:${session.user.id}`;
    const current = sparkTiers.filter(group => platform.wallet.xp >= group.xp).length;
    try {
      const previous = Number(localStorage.getItem(key));
      if (previous > 0 && current > previous) {
        const tier = sparkTiers[current - 1];
        setReveal({ kind: 'tier', itemId: tier.id, title: sparkCollections[current - 1].title, tier: current });
      }
      if (!previous || current > previous) localStorage.setItem(key, String(current));
    } catch { /* A blocked storage setting should not block Home. */ }
  }, [platform.wallet.xp, platformLoading, platformError, session?.user.id]);
  const name = profile?.full_name.trim().split(/\s+/)[0] || (demo ? 'Alex' : '');
  return <main className="home-dashboard">
    <header className="home-dashboard-heading">
      <h1>{name ? t('Welcome, {name}.', { name }) : t('Welcome back.')}</h1>
      <p>{t('Your learning, your choice.')}</p>
    </header>
    <StreakBanner />
    <LessonBanner />
    <div className="home-daily-grid">
      <DailyThoughtCard />
      <DailyQuestionCard home />
    </div>
    <SparkReveal details={reveal} onClose={() => setReveal(null)} />
  </main>;
}
