import { Link, useLocation } from "wouter";
import { Icon } from "./Icon";
import { useI18n } from "../lib/i18n";
import { isPracticePath } from "../lib/navigation";
import type { IconName } from "./Icon";

type MobileItem = { href: string; label: string; icon: IconName; active: boolean };

export function MobileNavigation({ onMore, onNavigate, moreOpen }: {
  onMore: () => void;
  onNavigate: () => void;
  moreOpen: boolean;
}) {
  const [location] = useLocation();
  const { t } = useI18n();
  const items: MobileItem[] = [
    { href: "/", label: "Home", icon: "home", active: location === "/" },
    { href: "/course", label: "My Path", icon: "target", active: location.startsWith("/course") || location.startsWith("/materials") || location === "/placement" },
    { href: "/learn", label: "Practice", icon: "pen", active: isPracticePath(location) },
    { href: "/scan", label: "Scan homework", icon: "camera", active: location.startsWith("/scan") },
  ];
  const moreSelected = moreOpen || !items.some((item) => item.active);
  return (
    <nav className="mobile-bottom-nav" aria-label={t("Main navigation")}>
      {items.map((item) => (
        <Link key={item.href} href={item.href} onClick={onNavigate}
          aria-current={item.active ? "page" : undefined} className={item.active && !moreOpen ? "selected" : ""}>
          <Icon name={item.icon} size={21} />
          <span>{t(item.label)}</span>
        </Link>
      ))}
      <button type="button" className={moreSelected ? "selected" : ""} onClick={onMore}
        aria-expanded={moreOpen} aria-controls="primary-navigation-drawer">
        <Icon name="menu" size={21} />
        <span>{t("More")}</span>
      </button>
    </nav>
  );
}
