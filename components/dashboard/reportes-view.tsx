'use client'

import { useMemo, useState } from 'react'
import { ChartColumn, Download, Users } from 'lucide-react'
import { KpiCards } from './kpi-cards'
import { formatNumber } from '@/lib/utils'
import {
  LABOR_PERIOD_LABELS,
  totalsByActivity,
  totalsByLot,
  totalManoObra,
  renovationTotals,
  filterLaborsByPeriod,
  laborsToCSV,
  type LaborPeriod,
} from '@/lib/labores'
import { useLabores } from '@/lib/labores-store'

const PERIODS: LaborPeriod[] = ['semana', 'mes', 'trimestre', 'año', 'todo']

function downloadCSV(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function ReportesView() {
  const [period, setPeriod] = useState<LaborPeriod>('año')
  const { records } = useLabores()

  const filtered = useMemo(() => filterLaborsByPeriod(records, period), [records, period])
  const activity = useMemo(() => totalsByActivity(records, period).filter((t) => t.count > 0), [records, period])
  const porLote = useMemo(() => totalsByLot(records, period).filter((t) => t.total > 0), [records, period])
  const renovacion = useMemo(() => renovationTotals(records, period).filter((t) => t.count > 0), [records, period])
  const manoObra = useMemo(() => totalManoObra(records, period), [records, period])

  return (
    <section className="glass flex flex-col p-5" aria-labelledby="reportes-title">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <h2 id="reportes-title" className="flex items-center gap-2 font-display text-lg font-medium">
          <ChartColumn className="size-5 text-leaf" aria-hidden="true" />
          Reportes y Estadísticas
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as LaborPeriod)}
            className="rounded-full border border-border bg-black/40 px-3 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {PERIODS.map((p) => <option key={p} value={p} className="bg-neutral-900">{LABOR_PERIOD_LABELS[p]}</option>)}
          </select>
          <button
            type="button"
            onClick={() => downloadCSV(`labores-valleverde-${period}.csv`, laborsToCSV(filtered))}
            className="flex items-center gap-1 rounded-full border border-leaf/40 bg-leaf/10 px-3 py-1 text-xs text-leaf hover:bg-leaf/20"
          >
            <Download className="size-3.5" aria-hidden="true" /> CSV
          </button>
        </div>
      </header>

      <div className="mb-4">
        <KpiCards />
      </div>

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full border border-border bg-black/40 px-3 py-1">{LABOR_PERIOD_LABELS[period]}</span>
        <span className="rounded-full border border-border bg-black/40 px-3 py-1">{formatNumber(filtered.length)} registros</span>
        <span className="flex items-center gap-1 rounded-full border border-border bg-black/40 px-3 py-1">
          <Users className="size-3.5" aria-hidden="true" /> {formatNumber(manoObra.obreros)} obreros · {formatNumber(manoObra.jornales)} jornales
        </span>
      </div>

      <h3 className="mb-2 text-sm font-medium text-foreground/80">Total por actividad</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-foreground/70">
              <th className="py-2 pr-3 font-medium">Actividad</th>
              <th className="py-2 pr-3 font-medium text-right">Registros</th>
              <th className="py-2 pr-3 font-medium text-right">Obreros</th>
              <th className="py-2 pr-3 font-medium text-right">Jornales</th>
              <th className="py-2 pr-3 font-medium text-right">Cantidad</th>
              <th className="py-2 pr-3 font-medium text-right">Dosis</th>
              <th className="py-2 font-medium text-right">Lotes</th>
            </tr>
          </thead>
          <tbody>
            {activity.map((t) => (
              <tr key={t.labor} className="border-t border-border">
                <td className="py-2 pr-3">{t.label}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{t.count}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatNumber(t.obreros)}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatNumber(t.jornales)}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatNumber(t.quantity)}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatNumber(t.doseTotal)}</td>
                <td className="py-2 text-right tabular-nums">{t.lotesAfectados}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="mb-2 mt-5 text-sm font-medium text-foreground/80">Total por lote</h3>
      <div className="max-h-64 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-neutral-900/80">
            <tr className="text-left text-foreground/70">
              <th className="py-2 pr-3 font-medium">Lote</th>
              <th className="py-2 pr-3 font-medium text-right">Labores</th>
              <th className="py-2 pr-3 font-medium text-right">Obreros</th>
              <th className="py-2 font-medium text-right">Jornales</th>
            </tr>
          </thead>
          <tbody>
            {porLote.map((l) => (
              <tr key={l.loteId} className="border-t border-border">
                <td className="py-2 pr-3">{l.loteName}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{l.total}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatNumber(l.obreros)}</td>
                <td className="py-2 text-right tabular-nums">{formatNumber(l.jornales)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="mb-2 mt-5 text-sm font-medium text-foreground/80">Total por paso de renovación</h3>
      <ul className="space-y-1 text-sm">
        {renovacion.length === 0 && <li className="text-xs text-foreground/55">Sin renovación en este periodo.</li>}
        {renovacion.map((s) => (
          <li key={s.id} className="flex items-center justify-between rounded-lg border border-border bg-black/30 px-3 py-2">
            <span>{s.label}</span>
            <span className="text-foreground/75">{s.count} reg. · {s.lotes} lotes · {formatNumber(s.jornales)} jornales</span>
          </li>
        ))}
      </ul>
    </section>
  )
}