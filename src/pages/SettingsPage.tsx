import { Link } from 'wouter';
import { AppearancePicker } from '../components/AppearancePicker';
import { Icon } from '../components/Icon';
import { PageHeading } from '../components/PageHeading';
import { PreferencesForm } from '../components/PreferencesForm';
import { DeviceControls } from '../components/settings/DeviceControls';
import { SettingsAccount } from '../components/settings/SettingsAccount';
import { SettingsNotifications } from '../components/settings/SettingsNotifications';
import { SettingsSignOut } from '../components/settings/SettingsSignOut';
import { useI18n } from '../lib/i18n';
import { useLearning } from '../lib/learningContext';
import { usePlatform } from '../lib/platform';

export function SettingsPage() {
  const { profile, session } = useLearning();
  const { state } = usePlatform();
  const { t } = useI18n();

  return (
    <div className="settings-page">
      <PageHeading title={t('Settings')} description={t('Choose how Skillo works for you.')} />
      <div className="settings-sections">
        <section className="settings-panel" id="settings-learning">
          <header><div><h2>{t('Learning')}</h2><p>{t('Your language, pace, and level.')}</p></div><Icon name="target" /></header>
          <Link href="/placement" className="settings-level-link">
            <span><strong>{t('Retake level check')}</strong><small>{t('Refresh your course when your level changes.')}</small></span>
            <Icon name="arrow" size={18} />
          </Link>
          <PreferencesForm />
        </section>

        <section className="settings-panel" id="settings-notifications">
          <header><div><h2>{t('Notifications and feedback')}</h2><p>{t('Control alerts and touch feedback on this device.')}</p></div><Icon name="bell" /></header>
          <DeviceControls />
          <h3 className="settings-subheading">{t('Recent updates')}</h3>
          {session ? <SettingsNotifications /> : <p>{t('Sign in to see your updates.')}</p>}
        </section>

        {session && <section className="settings-panel" id="settings-appearance">
          <header><div><h2>{t('Appearance')}</h2><p>{t('Choose a comfortable look.')}</p></div><Icon name="sparkles" /></header>
          <AppearancePicker />
        </section>}

        <section className="settings-panel" id="settings-account">
          <header><div><h2>{t('Account')}</h2><p>{t('Your name, goal, and account access.')}</p></div><Icon name="user" /></header>
          {profile && <SettingsAccount />}
          <SettingsSignOut />
        </section>

        {state.developer && <section className="settings-panel settings-developer">
          <header><div><h2>{t('Developer tools')}</h2><p>{t('Test unreleased features in a separate workspace.')}</p></div><Icon name="external" /></header>
          <a className="button secondary" href="/developer" target="_blank" rel="noreferrer">{t('Open developer workspace')}<Icon name="external" size={15} /></a>
        </section>}
      </div>
    </div>
  );
}
