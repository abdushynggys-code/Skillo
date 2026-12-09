import { useEffect } from "react";
import { useLocation } from "wouter";
import { Icon } from "./Icon";
import { ProfileMenu } from "./ProfileMenu";
import { useI18n } from "../lib/i18n";
import { NotificationMenu } from "./NotificationMenu";
import { Streaker } from "./Streaker";
import { pageLabel } from "../lib/navigation";
import { BrandMark } from "./BrandMark";
import { useLearning } from "../lib/learningContext";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { t, preferences } = useI18n();
  const { profile } = useLearning();
  const [location] = useLocation();
  const label = t(location === "/book" && preferences.learning_track === "language_arts" ? "My learning" : pageLabel(location));
  useEffect(() => {
    document.title = `${label} · Skillo`;
  }, [label]);
  return (
    <header className="topbar simple-topbar">
      <div className="topbar-title">
        <button className="icon-button mobile-menu" aria-label={t("Open navigation")} onClick={onMenu}>
          <Icon name="menu" />
        </button>
        <span className="desktop-topbar-label">{label}</span>
        <span className="mobile-topbar-brand">
          <BrandMark size={26} />
          <span>{label}</span>
        </span>
      </div>
      <div className="topbar-right">
        {profile?.role !== "tutor" && <Streaker />}
        <NotificationMenu />
        <ProfileMenu />
      </div>
    </header>
  );
}
