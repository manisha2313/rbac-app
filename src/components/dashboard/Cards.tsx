import type { LucideIcon } from "lucide-react";

export interface DashboardStat {
  label: string;
  value: string | number;
  hint: string;
  icon: LucideIcon;
  tone?: "primary" | "accent" | "success" | "info";
}

interface CardsProps {
  stats: DashboardStat[];
  loading?: boolean;
}

const FADE_BY_TONE: Record<NonNullable<DashboardStat["tone"]>, string> = {
  primary: "",
  accent: "fade-accent",
  success: "fade-success",
  info: "fade-info",
};

function Cards({ stats, loading = false }: CardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        const tone = stat.tone ?? "primary";
        const value =
          typeof stat.value === "number"
            ? stat.value.toLocaleString()
            : stat.value;

        return (
          <article
            key={stat.label}
            className={`app-card stat-card animate-rise ${FADE_BY_TONE[tone]}`}
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div>
                <p className="whitespace-nowrap text-[0.66rem] font-bold uppercase tracking-[0.12em] text-muted">
                  {stat.label}
                </p>
                {loading ? (
                  <span className="skeleton mt-3 block h-8 w-16" />
                ) : (
                  <p className="mt-2.5 text-[2.1rem] font-bold leading-none tracking-tight text-ink">
                    {value}
                  </p>
                )}
              </div>
              <span className={`icon-tile tone-${tone}`}>
                <Icon aria-hidden="true" />
              </span>
            </div>

            {loading ? (
              <span className="skeleton relative z-10 block h-3 w-36" />
            ) : (
              <p className="relative z-10 mt-auto text-xs leading-relaxed text-muted">
                {stat.hint}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}

export default Cards;
