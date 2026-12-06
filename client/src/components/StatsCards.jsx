import { Link2, CheckCircle2, MousePointerClick } from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';

export const StatsCards = ({ stats, loading }) => {
  const cards = [
    {
      index: '01',
      label: 'Total URLs',
      value: stats?.totalUrls ?? 0,
      icon: Link2,
      liveDot: false,
    },
    {
      index: '02',
      label: 'Active URLs',
      value: stats?.activeUrls ?? 0,
      icon: CheckCircle2,
      liveDot: true,
    },
    {
      index: '03',
      label: 'Total Clicks',
      value: stats?.totalClicks ?? 0,
      icon: MousePointerClick,
      liveDot: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            style={{ animationDelay: `${90 + idx * 70}ms` }}
            className="group nothing-panel-strong rounded-3xl p-5 hover:-translate-y-0.5 transition-all duration-200 animate-panel-in"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#DBE0EB]/60 group-hover:text-[#DBE0EB]/85 transition-colors">
                {card.liveDot ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D71921] animate-pulse-red" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DBE0EB]/50" />
                )}
                <span>
                  {card.index} // {card.label}
                </span>
              </div>

              <div className="liquid-glass-subtle w-8 h-8 rounded-xl flex items-center justify-center group-hover:border-white/35 transition-colors">
                <Icon className="w-4 h-4 text-[#DBE0EB]/85" />
              </div>
            </div>

            {loading ? (
              <div className="h-11 w-20 rounded-lg bg-[#DBE0EB]/10 animate-pulse" />
            ) : (
              <p className="font-dot text-4xl sm:text-5xl font-bold tracking-tight text-[#DBE0EB]">
                <AnimatedNumber value={card.value} />
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
};
