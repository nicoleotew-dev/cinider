import { useEffect } from "react";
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
            moveFocus(name);
            break;
          case "left":
          case "right":
            if (location.pathname.includes("/watch/")) {
              window.dispatchEvent(new CustomEvent("cinider:player-seek", { detail: { delta: name === "left" ? -10 : 10 } }));
            } else {
              moveFocus(name);
            }
            break;
          case "ok":
            clickFocused();
            break;
          case "back": {
            const dialog = document.querySelector('[data-tv-open="true"]');
            if (dialog) {
              window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
              break;
            }
            const route = location.pathname;
            const meaningfulRoute = route && route !== "/" && route !== "/home" && route !== "/cinider" && route !== "/cinider/";
            if (meaningfulRoute && window.history.length > 1) {
              navigate(-1);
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
    [navigate, location.pathname],
  );

  useEffect(() => {
    const handleKey = (event) => {
      const target = event.target;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) return;
      const command = event.keyCode === 4 ? "back" : KEY_COMMANDS[event.key];
      if (location.pathname.includes("/watch/") && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent("cinider:player-seek", { detail: { delta: event.key === "ArrowLeft" ? -10 : 10 } }));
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