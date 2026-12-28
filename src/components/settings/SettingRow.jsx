import { Check } from "lucide-react";
import { useT } from "@/lib/i18n";

const Toggle = ({ on, onClick, label }) => (
  <button
    onClick={onClick}
    role="switch"
    aria-checked={on}
    aria-label={label}
    className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-primary" : "bg-foreground/20"}`}
  >
    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
  </button>
);

/** One settings line: toggle, select, chips or an action button. */
export default function SettingRow({ label, hint, type = "toggle", value, onChange, options = [], action, actionLabel }) {
  const t = useT();

  return (
    <div className="flex items-center gap-3 border-b border-border/60 py-3 last:border-0">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-foreground">{t(label)}</p>
        {hint && <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{hint}</p>}
      </div>

      {type === "toggle" && <Toggle on={!!value} onClick={() => onChange(!value)} label={label} />}

      {type === "select" && (
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label={label}
          className="h-9 shrink-0 rounded-lg border border-border bg-card px-2.5 text-[12px] font-semibold text-foreground outline-none [&>option]:bg-card [&>option]:text-foreground"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {t(option)}
            </option>
          ))}
        </select>
      )}

      {type === "chips" && (
        <div className="flex max-w-[55%] flex-wrap justify-end gap-1.5">
          {options.map((option) => {
            const active = (value || []).includes(option);
            return (
              <button
                key={option}
                onClick={() => {
                  const current = value || [];
                  onChange(active ? current.filter((v) => v !== option) : [...current, option]);
                }}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  active ? "bg-primary text-primary-foreground" : "bg-foreground/10 text-foreground/80 hover:bg-foreground/20"
                }`}
              >
                {t(option)}
              </button>
            );
          })}
        </div>
      )}

      {type === "action" && (
        <button
          onClick={action}
          className="shrink-0 rounded-full bg-foreground/10 px-3 py-1.5 text-[12px] font-semibold text-foreground transition hover:bg-foreground/20"
        >
          {t(actionLabel || "Open")}
        </button>
      )}

      {type === "link" && (
        <a
          href={action}
          className="shrink-0 rounded-full bg-foreground/10 px-3 py-1.5 text-[12px] font-semibold text-foreground transition hover:bg-foreground/20"
        >
          {t(actionLabel || "Open")}
        </a>
      )}

      {type === "info" && (
        <span className="shrink-0 text-[12px] font-semibold text-muted-foreground">{value}</span>
      )}

      {type === "done" && <Check className="h-4 w-4 shrink-0 text-primary" />}
    </div>
  );
}