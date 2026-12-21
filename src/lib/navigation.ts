import type { IconName } from "../components/Icon";

export const navigation: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/course", label: "My Path", icon: "target" },
  { href: "/scan", label: "Scan homework", icon: "camera" },
  { href: "/learn", label: "Practice", icon: "pen" },
  { href: "/help", label: "AI Tutor", icon: "help" },
];
export function isPracticePath(path: string) {
  return ["/learn", "/practice", "/summarize", "/vocabulary", "/reading", "/writing", "/speaking", "/homework"].some((route) => path.startsWith(route));
}

export function pageLabel(path: string) {
  const pages: Record<string, string> = {
    "/course": "My Path",
    "/materials": "Materials",
    "/homework": "Homework",
    "/social": "Social",
    "/shop": "Streak Sparks",
    "/progress": "My Progress",
    "/placement": "Level check",
    "/summarize": "Get to the Point!",
    "/practice": "Grammar Lab",
    "/vocabulary": "Vocabulary Games",
    "/reading": "Reading Room",
    "/writing": "Writing Workshop",
    "/profile": "My profile",
    "/settings": "Settings",
    "/speaking": "Speaking practice",
    "/help": "AI Tutor",
    "/resources": "Resources",
    "/lessons": "My learning",
  };
  const root = `/${path.split("/")[1]}`;
  return pages[root] ?? navigation.find((item) => item.href === root)?.label ?? "Your workspace";
}
