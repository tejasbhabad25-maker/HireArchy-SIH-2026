import React, { useState } from 'react'
import {
  Sparkles,
  ExternalLink,
  X,
  CheckCircle2,
  Clock,
  ChevronRight,
  ShieldAlert,
  ArrowUpRight,
  Award,
  Briefcase,
  FileCheck2,
  Radio,
} from 'lucide-react'
import {
  PORTFOLIO_ENTITIES,
  INSIGHTS_CALLOUT,
  ACTIVITY_TIMELINE,
  UPCOMING_QUEUE,
  DISTRIBUTION_METRICS,
} from '../../data/dashboardData'

interface MainGridProps {
  onNavigateAction?: (action: string) => void
}

const STATUS_CONFIG = {
  Active: {
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-400',
    border: 'border-emerald-500/30',
    dot: 'bg-emerald-400',
  },
  Warning: {
    bg: 'bg-amber-500/15',
    text: 'text-amber-400',
    border: 'border-amber-500/30',
    dot: 'bg-amber-400',
  },
  Pending: {
    bg: 'bg-sky-500/15',
    text: 'text-sky-400',
    border: 'border-sky-500/30',
    dot: 'bg-sky-400',
  },
  Error: {
    bg: 'bg-rose-500/15',
    text: 'text-rose-400',
    border: 'border-rose-500/30',
    dot: 'bg-rose-400',
  },
}

export const MainGrid: React.FC<MainGridProps> = ({ onNavigateAction }) => {
  const [insightDismissed, setInsightDismissed] = useState(false)

  return (
    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* ========================================================= */}
      {/* LEFT AREA (8 cols out of 12 = 2/3 width)                  */}
      {/* ========================================================= */}
      <div className="space-y-6 lg:col-span-8">
        {/* 1. Horizontal Portfolio Cards List */}
        <section className="rounded-xl border border-zinc-800/80 bg-zinc-900/90 p-5 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
              <h3 className="text-base font-bold text-white tracking-tight">
                Active Placement & Talent Portfolios
              </h3>
            </div>
            <span className="text-xs font-semibold text-zinc-400">
              {PORTFOLIO_ENTITIES.length} Entities Monitored
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PORTFOLIO_ENTITIES.map((entity) => {
              const statusStyle = STATUS_CONFIG[entity.status] || STATUS_CONFIG.Active
              return (
                <div
                  key={entity.id}
                  className="group relative flex flex-col justify-between rounded-lg border border-zinc-800 bg-zinc-950/60 p-4 transition-all duration-200 hover:border-zinc-700 hover:bg-zinc-950"
                >
                  <div>
                    {/* Header: Avatar + Status */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-indigo-600 text-sm font-bold text-white shadow-sm">
                          {entity.initials}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white group-hover:text-sky-400 transition-colors">
                            {entity.name}
                          </h4>
                          <p className="text-xs text-zinc-400">{entity.role}</p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                        {entity.status}
                      </span>
                    </div>

                    {/* Metadata tags */}
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {entity.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Footer: Score + Updated timestamp */}
                  <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-2.5 text-xs text-zinc-400">
                    <span>
                      Readiness Index:{' '}
                      <strong className="text-white font-bold">{entity.score}%</strong>
                    </span>
                    <span>{entity.updatedAt}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* 2. Insights / Alert Callout Box */}
        {!insightDismissed && (
          <section className="relative overflow-hidden rounded-xl border border-sky-500/30 bg-gradient-to-r from-sky-950/40 via-zinc-900/90 to-indigo-950/40 p-5 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">
                    {INSIGHTS_CALLOUT.title}
                  </h4>
                  <p className="text-xs text-zinc-300 mt-0.5">
                    {INSIGHTS_CALLOUT.summary}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setInsightDismissed(true)}
                className="text-zinc-400 hover:text-white transition-colors"
                aria-label="Dismiss insight"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="mt-3.5 space-y-2 text-xs text-zinc-300">
              {INSIGHTS_CALLOUT.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateAction && onNavigateAction('reports')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-bold text-white transition-all hover:bg-sky-500 active:scale-95 shadow-sm"
              >
                Open Full Report
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setInsightDismissed(true)}
                className="rounded-lg border border-zinc-700 bg-zinc-800/80 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white"
              >
                Dismiss
              </button>
            </div>
          </section>
        )}

        {/* 3. Activity Timeline Feed */}
        <section className="rounded-xl border border-zinc-800/80 bg-zinc-900/90 p-5 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-white tracking-tight">
              Real-Time Verification & Activity Feed
            </h3>
            <span className="text-xs text-zinc-400">Live Updates</span>
          </div>

          <div className="relative space-y-4 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-800">
            {ACTIVITY_TIMELINE.map((act) => {
              let Icon = CheckCircle2
              if (act.type === 'verification') Icon = Award
              if (act.type === 'job_match') Icon = Briefcase
              if (act.type === 'noc_approval') Icon = FileCheck2

              return (
                <div key={act.id} className="relative flex items-start gap-4 pl-1">
                  <div
                    className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-zinc-800 bg-zinc-950 shadow-sm"
                    style={{ color: act.iconColor }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>

                  <div className="flex-1 rounded-lg border border-zinc-800/70 bg-zinc-950/40 p-3 transition-colors hover:border-zinc-700 hover:bg-zinc-950/80">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white">{act.title}</h4>
                      <span className="text-[11px] font-medium text-zinc-400">
                        {act.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                      {act.summary}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      {/* ========================================================= */}
      {/* RIGHT AREA (4 cols out of 12 = 1/3 width)                 */}
      {/* ========================================================= */}
      <div className="space-y-6 lg:col-span-4">
        {/* 1. Upcoming Queue List with Dynamic Countdowns */}
        <section className="rounded-xl border border-zinc-800/80 bg-zinc-900/90 p-5 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-white tracking-tight">
              Upcoming Deadlines & Queue
            </h3>
            <Clock className="h-4 w-4 text-zinc-400" />
          </div>

          <div className="space-y-3">
            {UPCOMING_QUEUE.map((item) => (
              <div
                key={item.id}
                className="group flex items-start gap-3 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 transition-all hover:border-zinc-700 hover:bg-zinc-950"
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white shadow-xs"
                  style={{ backgroundColor: `${item.badgeColor}25`, color: item.badgeColor, border: `1px solid ${item.badgeColor}40` }}
                >
                  {item.initials}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-1">
                    <h4 className="truncate text-xs font-bold text-white group-hover:text-sky-400 transition-colors">
                      {item.title}
                    </h4>
                  </div>
                  <p className="truncate text-[11px] text-zinc-400 mt-0.5">
                    {item.subtitle}
                  </p>

                  <div className="mt-2 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-md bg-zinc-800/80 px-2 py-0.5 text-[10px] font-bold text-sky-400">
                      <Clock className="h-3 w-3" />
                      {item.countdown}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-medium">
                      {item.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Distribution / Progress Bars */}
        <section className="rounded-xl border border-zinc-800/80 bg-zinc-900/90 p-5 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-white tracking-tight">
              Domain Competency Meters
            </h3>
            <span className="text-xs text-zinc-400 font-semibold">Total Audits</span>
          </div>

          <div className="space-y-4">
            {DISTRIBUTION_METRICS.map((dist) => (
              <div key={dist.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-300 truncate max-w-[180px]">
                    {dist.category}
                  </span>
                  <span className="font-bold text-white">
                    {dist.current} / {dist.total} ({dist.percentage}%)
                  </span>
                </div>

                {/* Progress track */}
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${dist.percentage}%`,
                      backgroundColor: dist.color,
                      boxShadow: `0 0 10px ${dist.color}40`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-lg border border-zinc-800/80 bg-zinc-950/50 p-3 text-center">
            <p className="text-xs text-zinc-400">
              Average placement qualification threshold is{' '}
              <strong className="text-white font-bold">75% across domains</strong>.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

export default MainGrid
