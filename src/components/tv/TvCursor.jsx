import { useEffect, useRef, useState } from "react";
import { isMouseMode, onCommand, onMouseMode } from "@/lib/tvCommands";

/** On-screen pointer for "mouse" mode: d-pad moves it, OK clicks what's under it. */
export default function TvCursor() {
  const [on, setOn] = useState(false);
  const pos = useRef({ x: 0, y: 0 });
  const [, redraw] = useState(0);

  useEffect(() => onMouseMode(setOn), []);

  useEffect(() => {
    if (!on) return undefined;
    if (!pos.current.x) {
      pos.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      redraw((n) => n + 1);
    }
    const step = 48;
    return onCommand(({ name }) => {
      const next = { ...pos.current };
      if (name === "left") next.x = Math.max(8, next.x - step);
      else if (name === "right") next.x = Math.min(window.innerWidth - 8, next.x + step);
      else if (name === "up") next.y = Math.max(8, next.y - step);
      else if (name === "down") next.y = Math.min(window.innerHeight - 8, next.y + step);
      else if (name === "ok") {
        const el = document.elementFromPoint(next.x, next.y);
        el?.closest?.("a,button")?.click?.();
        return;
      } else return;
      pos.current = next;
      redraw((n) => n + 1);
    });
  }, [on]);

  if (!on) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-[300] -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
      style={{ left: pos.current.x, top: pos.current.y }}
    >
      <svg width="26" height="26" viewBox="0 0 24 24" className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
        <path d="M4 2l14 8-6 1.5L9 20z" fill="white" stroke="black" strokeWidth="1.2" />
      </svg>
    </div>
  );
}