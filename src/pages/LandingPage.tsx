import { useEffect } from 'react';
import { Link } from 'wouter';
import { ProductBrand } from '../components/welcome/ProductBrand';
import { PublicLanguagePicker } from '../components/welcome/PublicLanguagePicker';
import { FirstWin } from '../components/welcome/FirstWin';
import { SkillTracks } from '../components/welcome/SkillTracks';
import { RealWorldMethod } from '../components/welcome/RealWorldMethod';
import { useI18n } from '../lib/i18n';
import { signInPath } from '../lib/authNavigation';

export function LandingPage() {
  const { t } = useI18n();
  useEffect(() => { document.title = 'Skillo · ' + t('Build skills you can use.'); }, [t]);
  return <div className="skillo-landing">
    <header className="skillo-nav">
      <ProductBrand />
      <nav aria-label={t('Main navigation')}><a href="#skills">{t('Skills')}</a><a href="#method">{t('How it works')}</a></nav>
      <div className="skillo-nav-actions"><PublicLanguagePicker /><Link href={signInPath()}>{t('Sign in')}</Link></div>
    </header>
    <main>
      <section className="skillo-hero">
        <div className="skillo-hero-copy">
          <p className="skillo-kicker">{t('SKILLS FOR REAL LIFE')}</p>
          <h1>{t('Learn it here.')}<br/><span>{t('Use it out there.')}</span></h1>
          <p>{t('Skillo turns everyday situations into short practice you can use at school, at work, and in life.')}</p>
          <div className="skillo-hero-actions"><Link className="skillo-primary" href={signInPath()}>{t('Start with English')}</Link><a className="skillo-secondary" href="#method">{t('Explore the method')}</a></div>
          <p className="skillo-proof">{t('No long lectures. One clear next step.')}</p>
        </div>
        <div className="skillo-demo"><p>{t('TRY A REAL TASK')}</p><FirstWin /></div>
      </section>
      <SkillTracks />
      <RealWorldMethod />
    </main>
    <footer className="skillo-footer"><ProductBrand /><p>{t('Small practice. Useful progress.')}</p><Link href={signInPath()}>{t('Start learning')}</Link></footer>
  </div>;
}
