import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell, Check, Database, Info, Palette, Server, Shield, SlidersHorizontal, Smartphone, Sparkles, Users, Volume2, VolumeX, X,
} from "lucide-react";
import { toast } from "sonner";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import SettingRow from "@/components/settings/SettingRow";
import { useSettings } from "@/hooks/useSettings";
import { THEMES, getMuted, getTheme, getVolume, openTvRemote, setMuted, setTheme, setVolume } from "@/lib/tvRemote";
import {
  DEFAULT_PLAYER_SOURCE, PLAYER_SOURCE_OPTIONS,
  isRedirectBlockOn, setRedirectBlock, loadServerOverrides, saveServerOverride,
} from "@/lib/playerServers";
import { openProfilePicker } from "@/components/ProfileGate";
import { clearActivity } from "@/lib/activity";
import { useT } from "@/lib/i18n";

const SOURCE_KEY = "cinider:watch:source";

const readSource = () => {
  try {
    return window.localStorage.getItem(SOURCE_KEY) || DEFAULT_PLAYER_SOURCE;
  } catch {
    return DEFAULT_PLAYER_SOURCE;
  }
};

const Section = ({ icon: Icon, title, children }) => {
  const t = useT();
  return (
    <section className="rounded-xl border border-border bg-card/60 p-4">
      <h2 className="mb-1 flex items-center gap-2 text-sm font-extrabold text-foreground">
        <Icon className="h-4 w-4 text-primary" /> {t(title)}
      </h2>
      {children}
    </section>
  );
};

const storageSize = () => {
  try {
    const bytes = Object.keys(localStorage).reduce((total, key) => total + (localStorage.getItem(key) || "").length, 0);
    return `${(bytes / 1024).toFixed(1)} KB used`;
  } catch {
    return "Unavailable";
  }
};

const PRIVACY_TEXT = "Cinider stores your watchlist, history and viewing statistics on this device. Third-party advertising providers may receive technical data, such as your IP address and ad cookies, to deliver ads. Kids profiles never show advertising.";
const TERMS_TEXT = "Cinider streams publicly available metadata and third-party playlists. Availability of any title or channel depends on its source. Use the app lawfully and at your own risk.";

export default function SettingsPage() {
  const navigate = useNavigate();
  const { settings, update } = useSettings();
  const [theme, setThemeId] = useState(getTheme);
  const [volume, setVolumeState] = useState(getVolume);
  const [muted, setMutedState] = useState(getMuted);
  const [source, setSource] = useState(readSource);
  const [protect, setProtect] = useState(isRedirectBlockOn);
  const [customUrl, setCustomUrl] = useState(() => loadServerOverrides().custom || "");
  const [doc, setDoc] = useState(null);
  const t = useT();

  const toggleProtection = (on) => {
    setProtect(setRedirectBlock(on));
    toast.success(on ? "Sandbox on — pop-ups blocked" : "Sandbox off — pop-ups allowed");
  };

  const saveCustomServer = () => {
    const url = customUrl.trim();
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      toast.error("Enter a valid server URL");
      return;
    }
    if (parsed.protocol !== "https:" || !parsed.hostname || parsed.username || parsed.password) {
      toast.error("Use a valid HTTPS server link");
      return;
    }
    saveServerOverride("custom", url);
    toast.success("Server saved as “My server”");
  };

  const removeCustomServer = () => {
    saveServerOverride("custom", "");
    setCustomUrl("");
    if (source === "custom") chooseSource(DEFAULT_PLAYER_SOURCE);
    toast.success("Server removed");
  };

  const set = (key) => (value) => update(key, value);

  const clearCache = async () => {
    try {
      localStorage.removeItem("cinider:image-cache");
      if (window.caches) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
      toast.success("Cache cleared");
    } catch {
      toast.error("Could not clear the cache");
    }
  };

  const resetApp = () => {
    try {
      localStorage.removeItem("app_settings");
      localStorage.removeItem("cinider:rail:collapsed");
      toast.success("App settings restored to default");
      window.location.reload();
    } catch {
      toast.error("Could not reset the app");
    }
  };

  const clearHistory = () => {
    clearActivity();
    try {
      Object.keys(localStorage)
        .filter((key) => ["continue_watching", "bb-continue-watching"].some((base) => key === base || key.startsWith(`${base}:`)))
        .forEach((key) => localStorage.removeItem(key));
    } catch {
      /* storage unavailable */
    }
    toast.success("Watch history cleared");
  };

  const clearSearchHistory = () => {
    try {
      Object.keys(localStorage)
        .filter((key) => key.toLowerCase().includes("search"))
        .forEach((key) => localStorage.removeItem(key));
      toast.success("Search history cleared");
    } catch {
      toast.error("Could not clear search history");
    }
  };

  const clearAppData = () => {
    try {
      ["cinider:activity:v1", "my_list", "continue_watching", "bb-continue-watching", "app_settings"].forEach((key) =>
        localStorage.removeItem(key),
      );
      toast.success("App data removed");
      setTimeout(() => window.location.reload(), 600);
    } catch {
      toast.error("Could not clear app data");
    }
  };

  const toggleAppLock = (value) => {
    if (!value) {
      update("appLock", false);
      update("appLockPin", "");
      return;
    }
    const pin = window.prompt("Choose a 4-digit PIN");
    if (pin && /^\d{4}$/.test(pin)) {
      update("appLock", true);
      update("appLockPin", pin);
      toast.success("App lock enabled");
    } else if (pin) {
      toast.error("Use exactly 4 digits");
    }
  };

  const keepAwake = async (value) => {
    update("keepAwake", value);
    try {
      if (value && "wakeLock" in navigator) {
        await navigator.wakeLock.request("screen");
        toast.success("Screen will stay awake");
      }
    } catch {
      toast.error("Your browser blocked the screen lock");
    }
  };

  const toggleMute = () => setMutedState(setMuted(!muted));
  const changeVolume = (value) => {
    setVolumeState(setVolume(value));
    setMutedState(getMuted());
  };
  const chooseSource = (id) => {
    setSource(id);
    try {
      localStorage.setItem(SOURCE_KEY, id);
    } catch {
      /* storage unavailable */
    }
  };

  const notificationsOff = settings.disableAllNotifications === true;

  return (
    <AppLayout>
      <SEO title="Settings — Cinider" description="General, display, personalisation, notification, storage and privacy settings." />

      <div className="mx-auto max-w-3xl px-1 py-4">
        <h1 className="mb-4 text-xl font-extrabold text-foreground">{t("Settings")}</h1>

        <div className="space-y-3">
          <Section icon={SlidersHorizontal} title="General">
            <SettingRow label="App Language" hint="Changes the app's display language." type="select" value={settings.language || "English"} onChange={set("language")} options={["English", "Swahili", "French", "Spanish", "Arabic"]} />
            <SettingRow label="Theme" hint="Switches between dark and light mode." type="select" value={settings.darkMode === false ? "Light" : "Dark"} onChange={(v) => update("darkMode", v === "Dark")} options={["Dark", "Light"]} />
            <SettingRow label="Start Screen" hint="What the app opens on." type="select" value={settings.startScreen || "Home"} onChange={set("startScreen")} options={["Home", "Movies", "Continue Watching"]} />
            <SettingRow label="Auto Start" hint="Opens automatically when the TV starts (where supported)." value={settings.autoStart} onChange={set("autoStart")} />
            <SettingRow label="Keep Screen Awake" hint="Stops the screen from sleeping while watching." value={settings.keepAwake} onChange={keepAwake} />
            <SettingRow label="Default Tab" hint="Tab opened when launching the app." type="select" value={settings.defaultTab || "Home"} onChange={set("defaultTab")} options={["Home", "Movies", "Live TV"]} />
            <SettingRow label="Clear Cache" hint="Removes temporary files to free storage." type="action" action={clearCache} actionLabel="Clear" />
            <SettingRow label="Reset App" hint="Restores default app settings." type="action" action={resetApp} actionLabel="Reset" />
          </Section>

          <Section icon={Palette} title="Display">
            <SettingRow label="Default View" hint="Grid, list or poster layout." type="select" value={settings.defaultView || "Poster"} onChange={set("defaultView")} options={["Grid", "List", "Poster"]} />
            <SettingRow label="Poster Size" hint="Adjusts movie poster sizes." type="select" value={settings.posterSize || "Medium"} onChange={set("posterSize")} options={["Small", "Medium", "Large"]} />
            <SettingRow label="Grid Columns" hint="Posters per row." type="select" value={settings.gridColumns || "4"} onChange={set("gridColumns")} options={["3", "4", "5", "6"]} />
            <SettingRow label="Show Movie Ratings" hint="Displays available ratings on cards." value={settings.showRatings !== false} onChange={set("showRatings")} />
            <SettingRow label="Show Release Year" value={settings.showYear !== false} onChange={set("showYear")} />
            <SettingRow label="Show Genre" value={settings.showGenre} onChange={set("showGenre")} />
            <SettingRow label="Show Runtime" value={settings.showRuntime} onChange={set("showRuntime")} />
            <SettingRow label="Animation Effects" hint="Enables interface animations." value={settings.animationEffects !== false} onChange={set("animationEffects")} />
            <SettingRow label="Reduce Motion" hint="Reduces transitions and animation." value={settings.reduceMotion} onChange={set("reduceMotion")} />
          </Section>

          <Section icon={Sparkles} title="Personalisation">
            <SettingRow label="Favourite Genres" hint="Used for recommendations." type="chips" value={settings.favouriteGenres || []} onChange={set("favouriteGenres")} options={["Action", "Comedy", "Drama", "Horror", "Sci-Fi", "Animation", "Documentary", "Romance"]} />
            <SettingRow label="Hide Watched Movies" hint="Removes watched titles from discovery." value={settings.hideWatched} onChange={set("hideWatched")} />
            <SettingRow label="Content Preferences" type="select" value={settings.contentPreferences || "Balanced"} onChange={set("contentPreferences")} options={["Family friendly", "Balanced", "Everything"]} />
            <SettingRow label="Recommendations" hint="Shows Made for you, Because you watched and You may also like rows. Off swaps them for Start watching." value={settings.recommendations !== false} onChange={set("recommendations")} />
            <SettingRow label="Watch History" hint="See everything you have watched." type="action" action={() => navigate("/library")} actionLabel="View" />
            <SettingRow label="Clear Watch History" hint="Deletes your viewing history." type="action" action={clearHistory} actionLabel="Clear" />
            <SettingRow label="Watchlist Sync" hint="Keeps your watchlist across devices (where supported)." value={settings.watchlistSync} onChange={set("watchlistSync")} />
          </Section>

          <Section icon={Bell} title="Notifications">
            <SettingRow label="New Movie Notifications" value={settings.notifyNewMovies} onChange={set("notifyNewMovies")} />
            <SettingRow label="New Episode Notifications" value={settings.notifyNewEpisodes} onChange={set("notifyNewEpisodes")} />
            <SettingRow label="Upcoming Releases" value={settings.notifyUpcoming} onChange={set("notifyUpcoming")} />
            <SettingRow label="Recommendations" value={settings.notifyRecommendations} onChange={set("notifyRecommendations")} />
            <SettingRow label="App Updates" value={settings.notifyUpdates} onChange={set("notifyUpdates")} />
            <SettingRow
              label="Disable All Notifications"
              hint="Turns off every app notification."
              value={notificationsOff}
              onChange={(value) => {
                update("disableAllNotifications", value);
                ["notifyNewMovies", "notifyNewEpisodes", "notifyUpcoming", "notifyRecommendations", "notifyUpdates"].forEach((key) =>
                  update(key, !value),
                );
              }}
            />
          </Section>

          <Section icon={Database} title="Storage and data">
            <SettingRow label="Clear Image Cache" hint="Removes cached posters and backdrops." type="action" action={clearCache} actionLabel="Clear" />
            <SettingRow label="Clear App Cache" hint="Deletes temporary application data." type="action" action={clearCache} actionLabel="Clear" />
            <SettingRow label="Data Saver" hint="Reduces data consumption." value={settings.dataSaver} onChange={set("dataSaver")} />
            <SettingRow label="Auto Download Images" hint="Loads posters and backdrops automatically." value={settings.autoDownloadImages !== false} onChange={set("autoDownloadImages")} />
            <SettingRow label="Image Quality" type="select" value={settings.imageQuality || "Auto"} onChange={set("imageQuality")} options={["Auto", "High", "Medium", "Low"]} />
            <SettingRow label="Storage Information" type="info" value={storageSize()} />
            <SettingRow label="Download Location" type="select" value={settings.downloadLocation || "Internal storage"} onChange={set("downloadLocation")} options={["Internal storage", "SD card"]} />
          </Section>

          <Section icon={Shield} title="Privacy and security">
            <SettingRow label="App Lock" hint="Requires a 4-digit PIN to open the app." value={settings.appLock} onChange={toggleAppLock} />
            <SettingRow label="Hide Watch History" hint="Keeps history out of shared views." value={settings.hideWatchHistory} onChange={set("hideWatchHistory")} />
            <SettingRow label="Clear Search History" type="action" action={clearSearchHistory} actionLabel="Clear" />
            <SettingRow label="Clear App Data" hint="Removes locally stored app data." type="action" action={clearAppData} actionLabel="Clear" />
            <SettingRow label="Privacy Policy" type="action" action={() => setDoc("privacy")} actionLabel="Read" />
            <SettingRow label="Terms of Service" type="action" action={() => setDoc("terms")} actionLabel="Read" />
          </Section>

          <Section icon={Info} title="About and support">
            <SettingRow label="App Version" type="info" value="1.0.5" />
            <SettingRow label="Check for Updates" type="action" action={() => toast.success("Cinider is up to date")} actionLabel="Check" />
            <SettingRow label="What's New" hint="Your Cinema stats and awards." type="action" action={() => toast("New: Your Cinema and a redesigned player.")} actionLabel="View" />
            <SettingRow label="Help Center" type="link" action="mailto:support@cinider.app?subject=Cinider%20help" actionLabel="Open" />
            <SettingRow label="Contact Support" type="link" action="mailto:support@cinider.app" actionLabel="Email" />
            <SettingRow label="Report a Problem" type="link" action="mailto:support@cinider.app?subject=Problem%20report" actionLabel="Report" />
            <SettingRow label="Rate the App" type="action" action={() => toast.success("Thanks for the support!")} actionLabel="Rate" />
            <SettingRow label="Developer Information" type="action" action={() => toast("Cinider — built for the big screen.")} actionLabel="About" />
          </Section>

          <Section icon={Palette} title="Theme colour">
            <div className="flex flex-wrap gap-2 pt-2">
              {THEMES.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setThemeId(setTheme(item.id))}
                  className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-semibold transition ${
                    theme === item.id ? "bg-primary text-primary-foreground" : "bg-foreground/10 text-foreground hover:bg-foreground/20"
                  }`}
                >
                  <span className="h-3 w-3 rounded-full" style={{ background: `hsl(${item.primary})` }} />
                  {item.name}
                  {theme === item.id && <Check className="h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
          </Section>

          <Section icon={Server} title="Default player server">
            <div className="flex flex-wrap gap-2 pt-2">
              {PLAYER_SOURCE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  onClick={() => chooseSource(option.id)}
                  className={`rounded-full px-4 py-2.5 text-[13.5px] font-semibold transition ${
                    source === option.id ? "bg-primary text-primary-foreground" : "bg-foreground/10 text-foreground hover:bg-foreground/20"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Anime always opens on Cinanime (anigato.lol).
            </p>
          </Section>

          <Section icon={Server} title="Player servers">
            <SettingRow
              label="Player sandbox"
              hint="Blocks pop-ups and redirects inside the player."
              value={protect}
              onChange={toggleProtection}
            />
            <div className="pt-4">
              <p className="text-[15px] font-bold text-foreground">{t("Add a new server")}</p>
              <p className="mb-3 mt-0.5 text-[12.5px] text-muted-foreground">
                {t("Paste an embed link — it appears in the player as “My server”.")}
              </p>
              <div className="flex w-full flex-col gap-2.5 sm:flex-row">
                <input
                  value={customUrl}
                  onChange={(event) => setCustomUrl(event.target.value)}
                  onKeyDown={(event) => { if (event.key === "Enter") saveCustomServer(); }}
                  placeholder="https://my-server.example"
                  className="h-12 w-full min-w-0 flex-1 rounded-xl border border-border bg-foreground/[0.06] px-4 text-[14px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary"
                />
                <button onClick={saveCustomServer} className="h-12 shrink-0 rounded-xl bg-primary px-6 text-[14px] font-bold text-primary-foreground hover:brightness-110">
                  {t("Save server")}
                </button>
                {customUrl.trim() && (
                  <button onClick={removeCustomServer} className="h-12 shrink-0 rounded-xl bg-foreground/10 px-6 text-[14px] font-bold text-muted-foreground hover:text-foreground">
                    {t("Remove")}
                  </button>
                )}
              </div>
            </div>
          </Section>

          <Section icon={Volume2} title="Sound">
            <div className="flex items-center gap-3 pt-2">
              <button onClick={toggleMute} className="grid h-9 w-9 place-items-center rounded-full bg-foreground/10 text-foreground" aria-label="Mute">
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={muted ? 0 : volume}
                onChange={(e) => changeVolume(Number(e.target.value))}
                className="h-1.5 w-full accent-[hsl(var(--primary))]"
                aria-label="Volume"
              />
              <span className="w-9 text-right text-xs font-bold text-muted-foreground">{Math.round((muted ? 0 : volume) * 100)}</span>
            </div>
          </Section>

          <Section icon={Users} title="Profile">
            <div className="pt-2">
              <button onClick={openProfilePicker} className="na-btn-ghost text-[12px]">
                <Users className="h-3.5 w-3.5" /> Switch profile
              </button>
            </div>
          </Section>
        </div>
      </div>

      {doc && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-foreground">{doc === "privacy" ? "Privacy Policy" : "Terms of Service"}</h3>
              <button onClick={() => setDoc(null)} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full bg-foreground/10 text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-[12px] leading-relaxed text-muted-foreground">{doc === "privacy" ? PRIVACY_TEXT : TERMS_TEXT}</p>
          </div>
        </div>
      )}
    </AppLayout>
  );
}