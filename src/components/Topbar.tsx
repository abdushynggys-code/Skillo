import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Icon } from "./Icon";
import { ProfileMenu } from "./ProfileMenu";
import { useI18n } from "../lib/i18n";
import { Streaker } from "./Streaker";
import { pageLabel } from "../lib/navigation";
import { BrandMark } from "./BrandMark";

export function Topbar() {
  const { t } = useI18n();
  const [location] = useLocation();
  const label = t(pageLabel(location));
  useEffect(() => {
    document.title = "Skillo";
  }, []);
  return (
    <header className="topbar simple-topbar">
      <div className="topbar-title">
        <span className="desktop-topbar-label">{label}</span>
        <span className="mobile-topbar-brand">
          <BrandMark size={26} />
          <span>{label}</span>
        </span>
      </div>
      <div className="topbar-right">
        <Streaker />
        <ProfileMenu />
        <Link href="/settings" className="icon-button topbar-settings" aria-label={t("Settings")} aria-current={location === '/settings' ? 'page' : undefined}>
          <Icon name="settings" size={20} />
        </Link>
      </div>
    </header>
  );
}
