import { Heart, Play } from "lucide-react";

const Logo = ({ channel }) => (
  <span className="grid h-8 w-12 shrink-0 place-items-center overflow-hidden rounded bg-white p-0.5">
    {channel.logo ? (
      <img src={channel.logo} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
    ) : (
      <span className="text-[9px] font-black text-black/70">{channel.name.slice(0, 4).toUpperCase()}</span>
    )}
  </span>
);

/** Channels as bars: number, logo, name, group. */
export default function ChannelList({ title, channels, current, onSelect, onLike, isLiked, empty }) {
  return (
    <section>
      <div className="mb-1 flex items-center justify-between px-1">
        <h2 className="text-[10px] font-black uppercase tracking-[0.14em] text-primary">{title}</h2>
        <span className="text-[10px] font-semibold text-muted-foreground">{channels.length}</span>
      </div>

      {channels.length === 0 ? (
        <p className="rounded-lg border border-border px-3 py-4 text-center text-[12px] text-muted-foreground">{empty}</p>
      ) : (
        <div className="flex flex-col gap-0.5">
          {channels.map((channel) => {
            const active = current?.id === channel.id;
            return (
              <div
                key={channel.id}
                className={`group flex items-center gap-2 rounded-lg px-1.5 py-1 transition ${
                  active ? "bg-primary/15 ring-1 ring-primary/40" : "hover:bg-foreground/[0.06]"
                }`}
              >
                <span className="w-7 shrink-0 text-[10px] font-black text-muted-foreground">{channel.number}</span>
                <button
                  onClick={() => onSelect(channel)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Logo channel={channel} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-semibold text-foreground">{channel.name}</span>
                    <span className="block truncate text-[10px] text-muted-foreground">{channel.group || "Live"}</span>
                  </span>
                  <Play className={`h-3 w-3 shrink-0 ${active ? "text-primary" : "text-muted-foreground"}`} />
                </button>
                <button
                  onClick={() => onLike(channel.id)}
                  aria-label={isLiked(channel.id) ? `Unlike ${channel.name}` : `Like ${channel.name}`}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted-foreground outline-none transition hover:bg-foreground/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Heart className={`h-3 w-3 ${isLiked(channel.id) ? "fill-primary text-primary" : ""}`} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}