'use client'

import { useState } from 'react'
import { ChartColumn } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LABORES, PERIOD_LABELS, type Period } from '@/lib/farm-data'

export function LaboresChart() {
  const [period, setPeriod] = useState<Period>('mes')
  const [active, setActive] = useState<string | null>(null)
  const max = Math.max(...LABORES.map((l) => l.values[period]))
  const total = LABORES.reduce((s, l) => s + l.values[period], 0)
  const activeLabor = LABORES.find((l) => l.key === active)

  return (
    <section className="glass flex h-full flex-col" aria-labelledby="labores-title">
      <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
        <h2 id="labores-title" className="flex items-center gap-2 font-display text-lg font-medium">
          <ChartColumn className="size-5 text-leaf" aria-hidden="true" />
          Resumen de Labores Agrícolas
        </h2>
        <label className="sr-only" htmlFor="period-select">
          Periodo
        </label>
        <select
          id="period-select"
          value={period}
          onChange={(e) => setPeriod(e.target.value as Period)}
          className="rounded-full border border-border bg-black/40 px-3 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {(Object.keys(PERIOD_LABELS) as Period[]).map((p) => (
            <option key={p} value={p} className="bg-neutral-900">
              {PERIOD_LABELS[p]}
            </option>
          ))}
        </select>
      </header>

      <p className="px-5 pt-2 text-xs text-foreground/70" aria-live="polite">
        {activeLabor
          ? `${activeLabor.label}: ${activeLabor.values[period]} labores (${Math.round((activeLabor.values[period] / total) * 100)}% del total)`
          : `Total: ${total} labores registradas`}
      </p>

      <div className="flex flex-1 items-end gap-2 px-4 pb-4 pt-2 sm:gap-4">
        {LABORES.map((labor) => {
          const value = labor.values[period]
          const isActive = active === labor.key
          return (
            <button
              key={labor.key}
              type="button"
              onMouseEnter={() => setActive(labor.key)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(labor.key)}
              onBlur={() => setActive(null)}
              aria-label={`${labor.label}: ${value}`}
              className="group flex h-full min-h-52 flex-1 flex-col items-center justify-end gap-1 outline-none"
            >
              <span className="font-display text-lg font-semibold tabular-nums">{value}</span>
              <span className="relative flex w-full max-w-14 flex-1 items-end">
                <span
                  className={cn(
                    'w-full rounded-t-md transition-all duration-500 ease-out group-focus-visible:ring-2 group-focus-visible:ring-white',
                    active && !isActive && 'opacity-40',
                  )}
                  style={{
                    height: `${(value / max) * 100}%`,
                    background: `linear-gradient(180deg, color-mix(in oklch, ${labor.color} 80%, white) 0%, ${labor.color} 40%, color-mix(in oklch, ${labor.color} 60%, black) 100%)`,
                    boxShadow: isActive ? `0 0 24px ${labor.color}` : `0 0 12px color-mix(in oklch, ${labor.color} 40%, transparent)`,
                  }}
                />
              </span>
              <span className="mt-1 min-h-8 text-center text-[11px] leading-tight text-foreground/90 sm:text-xs">
                {labor.label}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
