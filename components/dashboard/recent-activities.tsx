'use client'

import { useMemo, useState } from 'react'
import { ArrowRight, CalendarCheck, CircleCheck } from 'lucide-react'
import { useLabores } from '@/lib/labores-store'

export function RecentActivities() {
  const [showAll, setShowAll] = useState(false)
  const { records } = useLabores()

  const items = useMemo(() => {
    const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date))
    return (showAll ? sorted : sorted.slice(0, 3)).map((r, i) => ({
      id: r.id || String(i),
      date: r.date,
      labor: r.labor,
      lot: r.loteName ?? `Lote ${r.loteId}`,
      by: r.obreros != null ? `${r.obreros} obreros` : '',
    }))
  }, [records, showAll])

  return (
    <section className="glass flex h-full flex-col" aria-labelledby="activities-title">
      <header className="flex items-center justify-between border-b border-border px-5 py-3">
        <h2 id="activities-title" className="flex items-center gap-2 font-display text-lg font-medium">
          <CalendarCheck className="size-5 text-gold" aria-hidden="true" />
          Actividades Recientes
        </h2>
        <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll} className="flex items-center gap-1 rounded-full border border-border bg-black/40 px-3 py-1 text-sm transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-ring outline-none">
          {showAll ? 'Ver Menos' : 'Ver Todas'}<ArrowRight className={`size-4 transition-transform ${showAll ? '-rotate-90' : ''}`} aria-hidden="true" />
        </button>
      </header>
      <ul className="flex-1 divide-y divide-border px-5">
        {items.length === 0 && <li className="py-3 text-sm text-foreground/60">Sin registros todavía. Regístralos en "Registro de Labores".</li>}
        {items.map((a) => (
          <li key={a.id} className="flex items-start gap-3 py-2.5">
            <CircleCheck className="mt-0.5 size-6 shrink-0 fill-leaf text-black" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm leading-snug sm:text-base"><time>{a.date}</time> · {a.labor} · {a.lot}</p>
              {a.by && <p className="text-sm text-foreground/70">{a.by}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}