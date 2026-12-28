import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Award, Flame, Medal, Trophy } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import { useActivity } from "@/lib/activity";
import { AWARD_TIERS, earnedAwards } from "@/lib/cinemaStats";
import { markAwardsSeen } from "@/lib/awardsSeen";

const TIER_STYLE = {
  easy: { label: "Easy", chip: "bg-emerald-500/15 text-emerald-300", Icon: Medal },
  medium: { label: "Medium", chip: "bg-amber-500/15 text-amber-300", Icon: Flame },
  hard: { label: "Hard", chip: "bg-destructive/15 text-destructive", Icon: Trophy },
};

export default function AwardsPage() {
  const events = useActivity();
  const awards = earnedAwards(events);
  const earned = awards.filter((award) => award.earned).length;

  // Opening this page clears the glow on the sidebar row.
  useEffect(() => {
    markAwardsSeen(awards.filter((award) => award.earned).map((award) => award.id));
  }, [awards]);

  return (
    <AppLayout>
      <SEO title="My Awards — Cinider" description="50 achievement badges earned from your real viewing activity." />

      <div className="pt-1">
        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-primary">Your Cinema</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-foreground md:text-5xl">My Awards</h1>
        <p className="mt-1 text-[12px] text-muted-foreground">{earned} of {awards.length} badges earned</p>
        <div className="mt-3 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-foreground/10">
          <span
            className="block h-full rounded-full bg-primary transition-all"
            style={{ width: `${Math.round((earned / awards.length) * 100)}%` }}
          />
        </div>
      </div>

      {AWARD_TIERS.map((tier) => {
        const group = awards.filter((award) => award.tier === tier);
        const tierEarned = group.filter((award) => award.earned).length;
        const { Icon } = TIER_STYLE[tier];
        return (
          <section key={tier} className="mt-6">
            <div className="mb-2 flex items-center gap-2">
              <h2 className="text-[13px] font-black uppercase tracking-[0.16em] text-foreground">{TIER_STYLE[tier].label}</h2>
              <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${TIER_STYLE[tier].chip}`}>
                {tierEarned}/{group.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {group.map((award) => (
                <div
                  key={award.id}
                  className={`rounded-2xl border p-4 text-center transition ${
                    award.earned ? "border-primary/50 bg-primary/10" : "border-white/5 bg-white/[0.02] opacity-60"
                  }`}
                >
                  <Icon className={`mx-auto h-7 w-7 ${award.earned ? "text-primary" : "text-muted-foreground"}`} />
                  <p className="mt-2 text-[13px] font-bold text-foreground">{award.name}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{award.detail}</p>
                  <p className={`mt-2 text-[10px] font-black uppercase tracking-[0.14em] ${award.earned ? "text-primary" : "text-muted-foreground"}`}>
                    {award.earned ? "Earned" : "Locked"}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      <div className="mt-6 flex flex-wrap gap-2">
        <Link to="/stats" className="rounded-full bg-white/10 px-4 py-2 text-[12px] font-semibold text-foreground hover:bg-white/20">
          <Award className="mr-1.5 inline h-3.5 w-3.5" /> My stats
        </Link>
      </div>
    </AppLayout>
  );
}