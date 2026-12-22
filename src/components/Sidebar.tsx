import { Link, useLocation } from "wouter";
import { Icon } from "./Icon";
import { navigation, isPracticePath } from "../lib/navigation";
import { useI18n } from "../lib/i18n";
import { useNavigationDrawer } from "../lib/useNavigationDrawer";
import { BrandMark } from "./BrandMark";

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [location] = useLocation();
  const { t } = useI18n();
  const drawer = useNavigationDrawer(open, onClose);
  return (
    <>
      <button className="sidebar-backdrop" data-open={open} tabIndex={open ? 0 : -1} aria-hidden={!open}
        onClick={onClose} aria-label={t("Close navigation")} />
      <aside id="primary-navigation-drawer" ref={drawer} data-open={open}
        className={`sidebar ${open ? "is-open" : ""}`} aria-label={t("Main navigation")}>
        <Link href="/" className="brand" onClick={onClose}>
          <span className="brand-icon">
            <BrandMark size={40} />
          </span>
          <span>
            <strong>
              Skillo<span className="brand-dot">.</span>
            </strong>
            <small>{t("Your workspace")}</small>
          </span>
        </Link>

        <nav aria-label={t("Main navigation")}>
          {navigation.map((item) => {
              const active =
                item.href === "/"
                  ? location === "/"
                  : item.href === "/course"
                      ? location.startsWith("/course") || location === "/placement"
                      : item.href === "/learn"
                        ? isPracticePath(location)
                        : location.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-item ${active ? "active" : ""}`}
                  aria-current={active ? "page" : undefined}
                  onClick={onClose}
                >
                  <Icon name={item.icon} size={20} />
                  <span>{t(item.label)}</span>
                  {active && <span className="active-dot" />}
                </Link>
              );
            })}
        </nav>
      </aside>
    </>
  );
}
