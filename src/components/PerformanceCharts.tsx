import { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';
import { StockRecord, VolumeTrendPoint } from '../types';
import { TrendingUp, BarChart3 } from 'lucide-react';

interface PerformanceChartsProps {
  topTenStocks: StockRecord[];
  volumeTrend: VolumeTrendPoint[];
  exchange: 'NSE' | 'BSE';
}

export function PerformanceCharts({ topTenStocks, volumeTrend, exchange }: PerformanceChartsProps) {
  // Format volume numbers to standard readable scale (e.g. Millions or Lakhs as appropriate)
  const formattedBarData = useMemo(() => {
    return topTenStocks.slice(0, 10).map((s) => ({
      name: s.ticker.split(':')[1] || s.ticker,
      volume: parseFloat((s.volume / 1000000).toFixed(2)), // in Millions
      change: s.changePercent,
      rawVolume: s.volume,
    }));
  }, [topTenStocks]);

  const yAxisFormatter = (value: number) => {
    return `${value}M`;
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2" id="looker-performance-charts">
      {/* Time-Series Area Chart: Cumulative Volume Trends */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md"
        id="chart-volume-trends"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-sky-500/10 p-1.5 text-sky-400">
              <TrendingUp className="h-4.5 w-4.5" />
            </span>
            <div>
              <h4 className="font-sans text-sm font-semibold text-white">Cumulative Volume Trends Progress</h4>
              <p className="text-xs text-slate-500">Intraday liquidity profile ({exchange})</p>
            </div>
          </div>
          <span className="rounded-full bg-slate-950 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-slate-400 border border-slate-850">
            Time Series
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={volumeTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.4} vertical={false} />
              <XAxis
                dataKey="time"
                stroke="#64748b"
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#64748b"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `${val}M`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#1e293b',
                  borderRadius: '8px',
                }}
                labelStyle={{ color: '#94a3b8', fontSize: '11px', fontWeight: 'bold' }}
                itemStyle={{ color: '#f8fafc', fontSize: '12px' }}
                formatter={(value: any) => [`${value}M shares`, 'Trade Volume']}
              />
              <Area
                type="monotone"
                dataKey="volume"
                stroke="#38bdf8"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorVolume)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Bar Chart: Comparison of Top 10 Stocks by Volume */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md"
        id="chart-top-volume-stocks"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-indigo-500/10 p-1.5 text-indigo-400">
              <BarChart3 className="h-4.5 w-4.5" />
            </span>
            <div>
              <h4 className="font-sans text-sm font-semibold text-white">Top 10 Stocks Traded Volume Comparison</h4>
              <p className="text-xs text-slate-500">Highest volume drivers ({exchange})</p>
            </div>
          </div>
          <span className="rounded-full bg-slate-950 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-slate-400 border border-slate-850">
            Bar Chart Sort
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={formattedBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.4} vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#64748b"
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#64748b"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={yAxisFormatter}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#1e293b',
                  borderRadius: '8px',
                }}
                labelStyle={{ color: '#94a3b8', fontSize: '11px', fontWeight: 'bold' }}
                itemStyle={{ fontSize: '12px' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    const changeColor = data.change > 0 ? 'text-emerald-400' : 'text-rose-400';
                    return (
                      <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5 shadow-xl">
                        <p className="text-xs font-bold text-slate-300">{data.name}</p>
                        <p className="text-sm font-mono text-white mt-1">
                          Volume: <span className="font-bold">{data.volume}M shares</span>
                        </p>
                        <p className={`text-xs mt-1 font-semibold ${changeColor}`}>
                          Daily Action: {data.change > 0 ? '+' : ''}{data.change.toFixed(2)}%
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="volume" radius={[4, 4, 0, 0]}>
                {formattedBarData.map((entry, index) => {
                  const isPositive = entry.change > 0;
                  return (
                    <Cell
                      key={`cell-${index}`}
                      fill={isPositive ? '#10b981' : '#f43f5e'}
                      fillOpacity={0.85}
                  />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}
