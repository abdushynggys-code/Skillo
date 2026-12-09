import { useEffect, useState } from "react";
import { AppearancePicker } from "../components/AppearancePicker";
import { Icon } from "../components/Icon";
import { PageHeading } from "../components/PageHeading";
import { PreferencesForm } from "../components/PreferencesForm";
import { useI18n } from "../lib/i18n";
import { useLearning } from "../lib/learningContext";
import { useLearningActions } from "../lib/useLearningActions";
import { usePlatform } from "../lib/platform";

const sections = [
  { id: "settings-account", icon: "user" as const, label: "Account" },
  { id: "settings-learning", icon: "book" as const, label: "Language & learning" },
  { id: "settings-appearance", icon: "settings" as const, label: "Appearance" },
];

export function SettingsPage() {
  const { profile, session } = useLearning();
  const { state } = usePlatform();
  const actions = useLearningActions();
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("Improve school grades");
  const [target, setTarget] = useState(3);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setName(profile?.full_name ?? "");
    setGoal(profile?.goal ?? "Improve school grades");
    setTarget(profile?.weekly_target ?? 3);
  }, [profile]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!profile) return;
    setBusy(true);
    setMessage("");
    try {
      await actions.settings(profile.id, { full_name: name.trim(), goal: goal.trim(), weekly_target: target });
      setMessage(t("Settings saved."));
    } catch {
      setMessage(t("Could not save your settings. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="settings-page">
      <PageHeading eyebrow="ACCOUNT" title={t("Settings")} description={t("Manage your account, learning preferences, and appearance.")} />
      <div className="settings-layout">
        <nav className="settings-navigation" aria-label={t("Settings")}>
          {sections.filter((section) => section.id !== "settings-appearance" || session).map((section) => (
            <a key={section.id} href={`#${section.id}`}><Icon name={section.icon} size={18} /><span>{t(section.label)}</span><Icon name="chevron" size={16} /></a>
          ))}
        </nav>

        <div className="settings-sections">
          <section className="settings-panel" id="settings-account">
            <header><div><h2>{t("Account")}</h2><p>{t("Your basic profile and weekly goal.")}</p></div><Icon name="user" /></header>
            <form className="settings-account-form" onSubmit={(event) => void submit(event)}>
              <label className="field">{t("Your name")}<input value={name} onChange={(event) => setName(event.target.value)} required maxLength={80} /></label>
              <label className="field">{t("Your learning goal")}<input value={goal} onChange={(event) => setGoal(event.target.value)} required maxLength={160} /></label>
              <label className="field">{t("Practice days per week")}<select value={target} onChange={(event) => setTarget(Number(event.target.value))}>
                {Array.from({ length: 7 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} {t(index ? "days per week" : "day per week")}</option>)}
              </select></label>
              <div className="settings-account-note"><Icon name="shield" size={18} /><span>{profile?.role === "tutor" ? t("Tutor account") : t("Student account")} · {t("Roles and approvals are managed securely.")}</span></div>
              {message && <p className="settings-save-message" role="status">{message}</p>}
              <button disabled={busy}><Icon name="save" size={16} />{t(busy ? "Saving…" : "Save changes")}</button>
            </form>
          </section>

          <section className="settings-panel" id="settings-learning">
            <header><div><h2>{t("Language & learning")}</h2><p>{t("Choose how Skillo teaches and responds to you.")}</p></div><Icon name="book" /></header>
            <PreferencesForm />
          </section>

          {session && <section className="settings-panel" id="settings-appearance">
            <header><div><h2>{t("Appearance")}</h2><p>{t("Theme choices are available only inside your signed-in account.")}</p></div><Icon name="settings" /></header>
            <AppearancePicker />
          </section>}

          {state.developer && <section className="settings-panel settings-developer">
            <header><div><h2>{t("Developer tools")}</h2><p>{t("Test unreleased features in a separate workspace.")}</p></div><Icon name="external" /></header>
            <a className="button secondary" href="/developer" target="_blank" rel="noreferrer">{t("Open developer workspace")}<Icon name="external" size={15} /></a>
          </section>}
        </div>
      </div>
    </div>
  );
}
