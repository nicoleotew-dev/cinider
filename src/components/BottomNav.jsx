import { Home, Compass, ListVideo, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const tabs = [
  { to: "/home", icon: Home, label: "Home", match: (p) => p === "/" || p === "/home" },
  { to: "/search", icon: Compass, label: "Explore", match: (p) => p.startsWith("/search") },
  { to: "/my-list", icon: ListVideo, label: "Play List", match: (p) => p.startsWith("/my-list") || p.startsWith("/liked") },
  { to: "/profile", icon: User, label: "My Profile", match: (p) => p.startsWith("/profile") || p.startsWith("/settings") },
];

const BottomNav = () => {
  const { pathname } = useLocation();
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t border-border/60 bg-background/95 backdrop-blur-md"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex items-stretch justify-between px-1">
        {tabs.map((t) => {
          const active = t.match(pathname);
          const Icon = t.icon;
          return (
            <li key={t.to} className="flex-1 min-w-0">
              <Link
                to={t.to}
                className={`relative flex min-h-[70px] flex-col items-center justify-center gap-1 px-1 pt-2.5 pb-2 text-[11.5px] font-semibold transition ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <span className={`grid place-items-center h-8 w-12 rounded-full transition ${active ? "bg-primary/15" : ""}`}>
                  <Icon className="h-[26px] w-[26px]" strokeWidth={active ? 2.4 : 1.8} />
                </span>
                <span className="truncate max-w-full">{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default BottomNav;