import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
};

/** Wires remote-panel, phone-remote and keyboard d-pad input into app navigation. */
export function useTvCommands() {
  const navigate = useNavigate();

  useEffect(() => {
    applyAccent(loadAccent());
  }, []);

  useEffect(
    () =>
      onCommand(({ name, payload }) => {
        switch (name) {
          case "up":
          case "down":
          case "left":
          case "right":
            moveFocus(name);
            break;
          case "ok":
            clickFocused();
            break;
          case "back":
            navigate(-1);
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
    [navigate],
  );

  useEffect(() => {
    const handleKey = (event) => {
      const target = event.target;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) return;
      const command = KEY_COMMANDS[event.key];
      if (!command) return;
      if (command === "ok" && target?.closest?.("a,button")) return;
      event.preventDefault();
      emitCommand(command);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);
}

export default useTvCommands;