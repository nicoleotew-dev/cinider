import { useCallback, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  onCommand, emitCommand, moveFocus, clickFocused, togglePlayback,
  volumeStep, toggleMute, cycleAccent, setMouseMode, isMouseMode, applyAccent, loadAccent,
} from "@/lib/tvCommands";

const KEY_COMMANDS = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  Enter: "ok",
  Escape: "back",
  Backspace: "back",
  BrowserBack: "back",
  MediaPlayPause: "play",
  MediaPlay: "play",
  MediaPause: "play",
  MediaFastForward: "fast-forward",
  MediaRewind: "rewind",
};

/** Wires remote-panel, phone-remote and keyboard d-pad input into app navigation. */
export function useTvCommands() {
  const navigate = useNavigate();
  const location = useLocation();
  const forwardPlayerKey = useCallback((name) => {
    if (
      !location.pathname.includes("/watch/")
      || !document.activeElement?.matches("iframe")
      || typeof window.Android?.dispatchRemoteKey !== "function"
    ) return false;
    window.Android.dispatchRemoteKey(name);
    return true;
  }, [location.pathname]);

  useEffect(() => {
    applyAccent(loadAccent());
    const ua = navigator.userAgent.toLowerCase() || "";
    if (ua.includes("android") || ua.includes("tv") || ua.includes("googletv") || window.innerWidth >= 1920) {
      document.documentElement.classList.add("tv-remote", "tv-overscan");
    }
  }, []);

  useEffect(
    () =>
      onCommand(({ name, payload }) => {
        switch (name) {
          case "up":
          case "down":
            if (!forwardPlayerKey(name)) moveFocus(name);
            break;
          case "left":
          case "right":
            if (location.pathname.includes("/watch/") && !document.querySelector("[data-watch-overlay='true']")) {
              if (document.activeElement?.closest("[data-player-controls]")) {
                moveFocus(name);
              } else if (!forwardPlayerKey(name)) {
                window.dispatchEvent(new CustomEvent("cinider:player-seek", { detail: { delta: name === "left" ? -10 : 10 } }));
              }
            } else {
              moveFocus(name);
            }
            break;
          case "ok":
            if (!forwardPlayerKey("ok")) clickFocused();
            break;
          case "back": {
            const dialog = document.querySelector('[data-tv-open="true"], [role="dialog"][aria-modal="true"]');
            if (dialog) {
              if (dialog.closest("[data-watch-overlay='true']")) {
                window.dispatchEvent(new CustomEvent("cinider:close-top-overlay"));
              } else {
                window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
              }
              break;
            }
            const route = location.pathname;
            if (route === "/" || route === "/home" || route === "/cinider" || route === "/cinider/") {
              window.dispatchEvent(new CustomEvent("cinider:tv-exit-dialog"));
              break;
            }
            const meaningfulRoute = route && route !== "/" && route !== "/home" && route !== "/cinider" && route !== "/cinider/";
            const historyIndex = window.history.state?.idx ?? 0;
            if (meaningfulRoute && historyIndex > 0) {
              navigate(-1);
            } else if (route.startsWith("/watch/")) {
              const [, , type, id] = route.split("/");
              navigate(`/${type}/${id}`, { replace: true });
            } else if (meaningfulRoute) {
              navigate("/home", { replace: true });
            } else {
              window.dispatchEvent(new CustomEvent("cinider:tv-exit-dialog"));
            }
            break;
          }
          case "fast-forward":
            window.dispatchEvent(new CustomEvent("cinider:player-seek", { detail: { delta: 10 } }));
            break;
          case "rewind":
            window.dispatchEvent(new CustomEvent("cinider:player-seek", { detail: { delta: -10 } }));
            break;
          case "power":
          case "home":
            navigate("/home");
            break;
          case "search":
            navigate("/search");
            break;
          case "settings":
            navigate("/settings");
            break;
          case "library":
            navigate("/library");
            break;
          case "play":
            togglePlayback();
            break;
          case "mute":
            toggleMute();
            break;
          case "volup":
            volumeStep(0.1);
            break;
          case "voldown":
            volumeStep(-0.1);
            break;
          case "theme":
            cycleAccent();
            break;
          case "fullscreen":
            if (document.fullscreenElement) document.exitFullscreen?.();
            else document.documentElement.requestFullscreen?.().catch(() => {});
            break;
          case "mouse":
            setMouseMode(!isMouseMode());
            break;
          case "goto":
            if (payload) navigate(payload);
            break;
          default:
            break;
        }
      }),
    [forwardPlayerKey, navigate, location.pathname],
  );

  useEffect(() => {
    const handleNativeBack = () => emitCommand("back");
    window.addEventListener("cinider:native-back", handleNativeBack);
    return () => window.removeEventListener("cinider:native-back", handleNativeBack);
  }, []);

  useEffect(() => {
    if (!/^\/(movie|tv|watch)\//.test(location.pathname)) return undefined;
    let frame = 0;
    const focusInitial = () => {
      const target = document.querySelector('[data-tv-initial-focus="true"]');
      if (!target || target.offsetParent === null) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "nearest", inline: "nearest" });
      observer.disconnect();
    };
    const scheduleFocus = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(focusInitial);
    };
    const observer = new MutationObserver(scheduleFocus);
    observer.observe(document.body, { childList: true, subtree: true });
    scheduleFocus();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [location.key, location.pathname]);

  useEffect(() => {
    const handleKey = (event) => {
      const target = event.target;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) return;
      const command = event.keyCode === 4 ? "back" : KEY_COMMANDS[event.key];
      if (
        location.pathname.includes("/watch/")
        && !document.querySelector("[data-watch-overlay='true']")
        && (event.key === "ArrowLeft" || event.key === "ArrowRight")
      ) {
        event.preventDefault();
        if (document.activeElement?.closest("[data-player-controls]")) {
          moveFocus(event.key === "ArrowLeft" ? "left" : "right");
        } else if (!document.activeElement?.matches("iframe")) {
          window.dispatchEvent(new CustomEvent("cinider:player-seek", { detail: { delta: event.key === "ArrowLeft" ? -10 : 10 } }));
        }
        return;
      }
      if (!command) return;
      if (command === "ok" && target?.closest?.("a,button")) return;
      event.preventDefault();
      emitCommand(command);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [location.pathname]);
}

export default useTvCommands;