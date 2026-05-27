import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  tendency?: 'up' | 'down' | 'neutral';
  tendencyLabel?: string;
  icon: LucideIcon;
  iconColorClass?: string;
  isLoading?: boolean;
}

export function MetricCard({
  title,
  value,
  subtitle,
  tendency,
  tendencyLabel,
  icon: Icon,
  iconColorClass = 'text-sky-500',
  isLoading = false,
}: MetricCardProps) {
  const isUp = tendency === 'up';
  const isDown = tendency === 'down';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900/50 p-5 backdrop-blur-md"
      id={`metric-card-${title.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {/* Decorative gradient back-glow */}
      <div className="absolute top-0 right-0 -mr-4 -mt-4 h-24 w-24 rounded-full bg-gradient-to-br from-slate-400/5 to-transparent blur-2xl pointer-events-none" />

      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          {isLoading ? (
            <div className="h-8 w-28 animate-pulse rounded bg-slate-800" />
          ) : (
            <h3 className="font-sans text-2xl font-bold tracking-tight text-white md:text-3xl">
              {value}
            </h3>
          )}
        </div>
        <div className={`rounded-lg bg-slate-900 p-2.5 border border-slate-800/80 ${iconColorClass}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
        {subtitle && (
          <span className="truncate text-slate-500 font-medium">{subtitle}</span>
        )}
        
        {tendency && tendencyLabel && (
          <div
            className={`flex items-center gap-1 font-semibold rounded-full px-2 py-0.5 ${
              isUp
                ? 'bg-emerald-500/10 text-emerald-400'
                : isDown
                ? 'bg-rose-500/10 text-rose-400'
                : 'bg-slate-500/10 text-slate-400'
            }`}
          >
            <span>
              {isUp ? '▲' : isDown ? '▼' : '●'}
            </span>
            <span>{tendencyLabel}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
