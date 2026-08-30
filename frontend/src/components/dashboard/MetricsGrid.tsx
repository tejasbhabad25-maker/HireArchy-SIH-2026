import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { METRIC_CARDS, MetricItem } from '../../data/dashboardData'

interface MetricsGridProps {
  metrics?: MetricItem[]
}

export const MetricsGrid: React.FC<MetricsGridProps> = ({ metrics = METRIC_CARDS }) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map((item) => {
        const isPos = item.isPositive
        return (
          <div
            key={item.id}
            className="group relative overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/90 p-5 shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-500/40 hover:bg-zinc-900 hover:shadow-sky-500/5"
          >
            {/* Ambient top glow on hover */}
            <div className="pointer-events-none absolute -top-12 -right-12 h-28 w-28 rounded-full bg-sky-500/10 blur-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {item.title}
                </p>
                <h3 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
                  {item.value}
                </h3>
              </div>

              {/* Trend Badge */}
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                  isPos
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                }`}
              >
                {isPos ? (
                  <TrendingUp className="h-3.5 w-3.5 stroke-[2.5]" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5 stroke-[2.5]" />
                )}
                {item.change}
              </span>
            </div>

            {/* Bottom Row: Description + Mini Sparkline Bars */}
            <div className="mt-4 flex items-end justify-between pt-2 border-t border-zinc-800/60">
              <span className="text-xs text-zinc-400">{item.description}</span>

              {/* Decorative mini sparkline bar chart */}
              <div className="flex items-end gap-1 h-6">
                {item.sparkline.map((val, idx) => {
                  const heightPercent = Math.max(20, (val / 100) * 100)
                  return (
                    <div
                      key={idx}
                      className="w-1.5 rounded-xs transition-all duration-300 group-hover:brightness-125"
                      style={{
                        height: `${heightPercent}%`,
                        backgroundColor: isPos ? '#0284c7' : '#f43f5e',
                        opacity: 0.35 + (idx / item.sparkline.length) * 0.65,
                      }}
                    />
                  )
                })}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default MetricsGrid
