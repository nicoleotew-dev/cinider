import { Delete } from "lucide-react";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const key =
  "grid h-11 place-items-center rounded-lg bg-white/[0.07] text-[13px] font-bold text-white outline-none transition hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-primary";

/** On-screen A–Z keyboard for TVs, as on the reference search screen. */
const TvKeyboard = ({ value, onChange, onSearch }) => (
  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3" aria-label="On-screen keyboard">
    <p className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/40">
      Results update as you pick letters
    </p>
    <div className="grid grid-cols-7 gap-1.5">
      {LETTERS.map((letter) => (
        <button key={letter} type="button" className={key} onClick={() => onChange(value + letter.toLowerCase())}>
          {letter}
        </button>
      ))}
    </div>

    <div className="mt-2 flex gap-1.5">
      <button
        type="button"
        onClick={() => onChange(value + " ")}
        className="h-10 flex-1 rounded-lg bg-white/[0.07] text-[11px] font-black uppercase tracking-[0.16em] text-white outline-none transition hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-primary"
      >
        Space
      </button>
      <button
        type="button"
        onClick={() => onChange(value.slice(0, -1))}
        aria-label="Backspace"
        className="grid h-10 w-12 place-items-center rounded-lg bg-white/[0.07] text-white outline-none transition hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Delete className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onChange("")}
        className="h-10 rounded-lg bg-white/[0.07] px-4 text-[11px] font-black uppercase tracking-[0.16em] text-white outline-none transition hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-primary"
      >
        Clear
      </button>
      <button
        type="button"
        onClick={onSearch}
        className="h-10 rounded-lg bg-primary px-5 text-[11px] font-black uppercase tracking-[0.16em] text-primary-foreground outline-none transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-primary"
      >
        Search
      </button>
    </div>
  </div>
);

export default TvKeyboard;