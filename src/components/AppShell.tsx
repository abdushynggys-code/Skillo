import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Redirect, useLocation, useSearch } from "wouter";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Icon } from "./Icon";
import { useLearning } from "../lib/learningContext";
import { useI18n } from "../lib/i18n";
import { signInPath } from "../lib/authNavigation";
import { MobileNavigation } from "./MobileNavigation";
import { PageLoading } from "./PageLoading";
import { ExperimentalTools } from "./ExperimentalTools";
import { LegendBar } from "./LegendBar";
import { activateSavedAppearance, applyPublicAppearance } from "../lib/appearance";
import { readDeviceSettings, pulseHaptic } from "../lib/deviceSettings";
import { usePlatform } from "../lib/platform";

export function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const search = useSearch();
  const { t } = useI18n();
  const { data, loading, error, refresh, session, profile, demo, preview, notice, setNotice } = useLearning();
  const { state: platform, loading: platformLoading } = usePlatform();
  const latestNotification = useRef<string | null>(null);
  const dataAvailable = data.lessons.length > 0;
  useEffect(() => {
    const hapticOnTap = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !(event.target instanceof Element)) return;
      if (event.target.closest('button:not(:disabled), a[href], input[type="checkbox"]:not(:disabled)')) pulseHaptic();
    };
    document.addEventListener("pointerup", hapticOnTap, true);
    return () => document.removeEventListener("pointerup", hapticOnTap, true);
  }, []);
  useEffect(() => {
    if (platformLoading) return;
    const newest = platform.notifications.find((item) => !item.read_at);
    if (latestNotification.current !== null && newest && newest.id !== latestNotification.current
      && readDeviceSettings().inAppAlerts) setNotice(t(newest.title));
    latestNotification.current = newest?.id ?? "";
  }, [platform.notifications, platformLoading, setNotice, t]);
  useEffect(() => {
    if (session) activateSavedAppearance();
    else applyPublicAppearance();
  }, [session]);
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }, [location]);
  if (location === "/sign-in") return <>{children}</>;
  if (!session && !preview) {
    if (location === "/") return <>{children}</>;
    if (loading) return <PageLoading />;
    return <Redirect to={signInPath(location + (search ? `?${search}` : ""))} replace />;
  }
  const pending = !demo && profile && !profile.approved && !["/profile", "/settings"].includes(location);
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        {t("Skip to content")}
      </a>
      <Sidebar open={false} onClose={() => undefined} />
      <div className="main-shell">
        <Topbar />
        <main className="main-content" id="main-content" tabIndex={-1}>
          {!loading && <LegendBar />}
          {loading ? (
            <PageLoading />
          ) : error && (session || !dataAvailable) ? (
            <section className="card error-state">
              <Icon name="help" size={30} />
              <h1>{t("Let’s reconnect your workspace")}</h1>
              <p>{error}</p>
              <button onClick={() => void refresh()}>{t("Try again")}</button>
            </section>
          ) : pending ? (
            <section className="card error-state">
              <Icon name="shield" size={36} />
              <h1>{t("You’re on the list.")}</h1>
              <p>{t("Your account is waiting for access. Please try again later.")}</p>
              <button onClick={() => void refresh()}>{t("Check approval")}</button>
            </section>
          ) : (
            <>
              {preview && sessionStorage.getItem("englishboost-lab-mode") === "experimental" && <ExperimentalTools />}
              {children}
            </>
          )}
          {demo && (
            <div className="demo-notice">
              <Icon name="shield" size={15} />
              <span>{t("Developer sandbox · Sample learning data. Changes last for this visit.")}</span>
            </div>
          )}
        </main>
      </div>
      <MobileNavigation />
      {notice && (
        <div className="toast" role="status">
          <Icon name="bell" size={18} />
          <span>{t(notice)}</span>
          <button className="icon-button" aria-label={t("Dismiss message")} onClick={() => setNotice("")}>
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
