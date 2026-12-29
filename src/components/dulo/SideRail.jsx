import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Home, Clapperboard, Film, Tv, Search,
  Settings, Bookmark, Heart, BarChart3, Award,
  ChevronLeft, ChevronRight, CalendarDays, Users, Youtube, Building2,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { useMyList } from "@/hooks/useMyList";
import { useUnseenAwards } from "@/lib/awardsSeen";
import { useLikedVideos } from "@/hooks/useLikedVideos";
import { useSettings } from "@/hooks/useSettings";
import { translate } from "@/lib/i18n";
import { getActiveProfile, isKidsMode, PROFILES_EVENT } from "@/lib/profiles";
import { openProfilePicker } from "@/components/ProfileGate";
import { TV_SECTION_EVENT, getTvSection, sectionForPath, setTvSection } from "@/lib/tvNavigation";

const RAIL_KEY = "cinider:rail:collapsed";
const EXPANDED = 296;
const COLLAPSED = 96;

const ProfileDot = ({ size = "h-11 w-11" }) => {
  const [profile, setProfile] = useState(getActiveProfile);
  useEffect(() => {
    const sync = () => setProfile(getActiveProfile());
    window.addEventListener(PROFILES_EVENT, sync);
    return () => window.removeEventListener(PROFILES_EVENT, sync);
  }, []);
  return (
    <span
      className={`grid ${size} shrink-0 place-items-center overflow-hidden rounded-xl text-[16px] font-black text-white`}
      style={{ background: profile?.color || "hsl(var(--primary))" }}
    >
      {profile?.photo ? (
        <img src={profile.photo} alt="" className="h-full w-full object-cover" />
      ) : (
        (profile?.name || "C").slice(0, 1).toUpperCase()
      )}
    </span>
  );
};

const Row = ({ item, collapsed, count, activeSection, setActiveSection }) => {
  const Icon = item.icon;
  const section = sectionForPath(item.to);
  return (
    <NavLink
      to={item.to}
      title={item.label}
      aria-label={item.label}
      data-tv-section={section || undefined}
      data-tv-active={activeSection === section ? "true" : undefined}
      onClick={() => {
        if (section) {
          setTvSection(section);
          setActiveSection(section);
        }
      }}
      className={`group flex h-16 items-center gap-3 rounded-2xl px-2 outline-none transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
        collapsed ? "justify-center" : ""
      } ${
        activeSection === section
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-foreground/75 hover:bg-foreground/[0.07] hover:text-foreground"
      } ${item.glow ? "cinider-award-glow" : ""}`}
    >
      <>
          <span
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition ${
              activeSection === section ? "bg-white/20" : "bg-foreground/[0.07] group-hover:bg-foreground/10"
            }`}
          >
            <Icon className="h-[22px] w-[22px]" />
          </span>
          {!collapsed && <span className="truncate text-[14.5px] font-semibold uppercase tracking-[0.03em]">{item.label}</span>}
          {!collapsed && count !== undefined && count > 0 && (
            <span
              className={`ml-auto rounded-full px-2 py-0.5 text-[12px] font-bold ${
                activeSection === section ? "bg-white/25 text-white" : "bg-foreground/10 text-foreground/80"
              }`}
            >
              {count}
            </span>
          )}
        </>
    </NavLink>
  );
};

const ActionRow = ({ onClick, label, hint, icon: Icon, children, collapsed }) => (
  <button
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`group flex h-16 w-full items-center gap-3 rounded-2xl px-2 text-left text-foreground/75 outline-none transition hover:bg-foreground/[0.07] hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary ${
      collapsed ? "justify-center" : ""
    }`}
  >
    {children || (
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-foreground/[0.07] group-hover:bg-foreground/10">
        <Icon className="h-[22px] w-[22px]" />
      </span>
    )}
    {!collapsed && (
      <span className="min-w-0">
        <span className="block truncate text-[14.5px] font-semibold uppercase tracking-[0.03em]">{label}</span>
        {hint && <span className="block truncate text-[12px] text-muted-foreground">{hint}</span>}
      </span>
    )}
  </button>
);

/** Cinider navigation: bold TV-style panel that collapses to an icon rail. */
const SideRail = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState(getTvSection);
  const myList = useMyList();
  const liked = useLikedVideos();
  const unseenAwards = useUnseenAwards();
  const { settings } = useSettings();
  const location = useLocation();
  const t = (label) => translate(settings.language, label);
  const kids = isKidsMode();
  const navRef = useRef(null);

  // Remote / d-pad navigation: keep the focused row inside the scrollable rail.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return undefined;
    const onFocus = (event) => event.target?.scrollIntoView?.({ block: "nearest" });
    nav.addEventListener("focusin", onFocus);
    return () => nav.removeEventListener("focusin", onFocus);
  }, []);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(RAIL_KEY) === "1");
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty("--rail-w", `${collapsed ? COLLAPSED : EXPANDED}px`);
    try {
      localStorage.setItem(RAIL_KEY, collapsed ? "1" : "0");
    } catch {
      /* storage unavailable */
    }
  }, [collapsed]);

  useEffect(() => {
    const mainSection = sectionForPath(location.pathname);
    if (mainSection) {
      setTvSection(mainSection);
      setActiveSection(mainSection);
    }
  }, [location.pathname]);

  useEffect(() => {
    const syncSection = (event) => setActiveSection(event.detail?.section || getTvSection());
    window.addEventListener(TV_SECTION_EVENT, syncSection);
    return () => window.removeEventListener(TV_SECTION_EVENT, syncSection);
  }, []);

  const listGroup = {
    title: t("Your lists"),
    items: [
      { to: "/providers", label: t("By Provider"), icon: Building2 },
      { to: "/my-list", label: t("List"), icon: Bookmark, count: myList.length },
      { to: "/liked", label: t("Favourites"), icon: Heart, count: liked.length },
    ],
  };

  const cinemaGroup = {
    title: t("Your Cinema"),
    items: [
      { to: "/stats", label: t("My Stats"), icon: BarChart3 },
      { to: "/recap", label: t("Monthly Recap"), icon: CalendarDays },
      { to: "/awards", label: t("My Awards"), icon: Award, glow: unseenAwards > 0 },
    ],
  };

  const groups = kids
    ? [
        {
          title: t("Kids"),
          items: [
            { to: "/home", label: t("Home"), icon: Home },
            { to: "/search", label: t("Search"), icon: Search },
            { to: "/movies", label: t("Movies"), icon: Film },
            { to: "/kids", label: t("Kids Shows"), icon: Tv },
            { to: "/youtube-kids", label: t("YouTube Kids"), icon: Youtube },
          ],
        },
        listGroup,
        cinemaGroup,
      ]
    : [
        {
          title: t("Browse"),
          items: [
            { to: "/home", label: t("Home"), icon: Home },
            { to: "/search", label: t("Search"), icon: Search },
            { to: "/movies", label: t("Movies"), icon: Film },
            { to: "/tv", label: t("TV Series"), icon: Tv },
            { to: "/animation", label: t("Anime"), icon: Clapperboard },
          ],
        },
        listGroup,
        cinemaGroup,
      ];

  return (
    <aside
      style={{ width: collapsed ? COLLAPSED : EXPANDED }}
      className="fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-border bg-sidebar px-2.5 py-3 transition-[width] duration-200 md:flex"
    >
      <div className={`flex items-center gap-2.5 px-1 pb-2 ${collapsed ? "flex-col" : ""}`}>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-foreground/[0.07] ring-1 ring-border">
          <BrandLogo size={28} withWordmark={false} />
        </span>
        {!collapsed && (
          <span className="text-[18px] font-black uppercase tracking-[0.14em] text-foreground">
            Cin<span className="text-primary">ider</span>
          </span>
        )}
        <button
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          data-no-focus
          className={`grid h-10 w-10 place-items-center rounded-xl bg-foreground/[0.07] text-foreground/70 outline-none transition hover:bg-foreground/15 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary ${
            collapsed ? "" : "ml-auto"
          }`}
        >
          {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>
      </div>

      <nav ref={navRef} className="flex-1 overflow-y-auto scrollbar-hide">
        <div className="flex flex-col gap-1">
          {groups.flatMap((group) => group.items).map((item) => (
            <Row key={item.label} item={item} collapsed={collapsed} count={item.count} activeSection={activeSection} setActiveSection={setActiveSection} />
          ))}

          <Row item={{ to: "/settings", label: t("Settings"), icon: Settings }} collapsed={collapsed} activeSection={activeSection} setActiveSection={setActiveSection} />

          <ActionRow
            onClick={openProfilePicker}
            label={t("Switch profile")}
            hint="Who's watching"
            icon={Users}
            collapsed={collapsed}
          >
            <ProfileDot size="h-11 w-11" />
          </ActionRow>
        </div>
      </nav>

      {!collapsed && (
        <p className="mt-3 px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.24em] text-foreground/30">
          Cinider · TV
        </p>
      )}
    </aside>
  );
};

export default SideRail;