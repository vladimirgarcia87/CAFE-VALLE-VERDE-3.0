'use client'

import { useMemo, useState } from 'react'
import { ClipboardList, Users, Sprout, Layers, Pencil, Trash2, RotateCcw, Download } from 'lucide-react'
import { formatNumber } from '@/lib/utils'
import {
  LABOR_PERIOD_LABELS,
  totalsByActivity,
  totalsByLot,
  totalManoObra,
  filterLaborsByPeriod,
  renovationTotals,
  laborsToCSV,
  type LaborPeriod,
  type LaborRecord,
} from '@/lib/labores'
import { useLabores } from '@/lib/labores-store'
import { RegistroLaborForm } from './registro-labor-form'
import { Modal } from './modal'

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

export function RegistroLaboresView() {
  const [period, setPeriod] = useState<LaborPeriod>('mes')
  const [editing, setEditing] = useState<LaborRecord | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const { records, addLabor, updateLabor, deleteLabor, resetToSeed, clearAll, syncError, isRemote } = useLabores()

  const filtered = useMemo(() => filterLaborsByPeriod(records, period), [records, period])
  const activity = useMemo(() => totalsByActivity(records, period).filter((t) => t.count > 0), [records, period])
  const porLote = useMemo(() => totalsByLot(records, period).filter((t) => t.total > 0), [records, period])
  const manoObra = useMemo(() => totalManoObra(records, period), [records, period])
  const renovacion = useMemo(() => renovationTotals(records, period).filter((t) => t.count > 0), [records, period])
  const totalRegistros = filtered.length

  const handleUpdate = async (input: Parameters<typeof updateLabor>[1]) => {
    if (!editing) return false
    const saved = await updateLabor(editing.id, input)
    if (saved) setEditing(null)
    return saved
  }

  const handleAdd = async (input: Parameters<typeof addLabor>[0]) => {
    const saved = await addLabor(input)
    if (saved) setAddOpen(false)
    return saved
  }

  return (
    <section className="glass flex flex-col p-5" aria-labelledby="labores-title">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <h2 id="labores-title" className="flex items-center gap-2 font-display text-lg font-medium">
          <ClipboardList className="size-5 text-leaf" aria-hidden="true" />
          Registro de Labores · 31 lotes
        </h2>
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only">Periodo</span>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as LaborPeriod)}
            className="rounded-full border border-border bg-black/40 px-3 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {PERIODS.map((p) => <option key={p} value={p} className="bg-neutral-900">{LABOR_PERIOD_LABELS[p]}</option>)}
          </select>
        </label>
      </header>

      {syncError && <p role="alert" className="mb-4 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">{syncError}</p>}

      {/* ===== Registrar / Editar ===== */}
      {editing ? (
        <div className="mb-4">
          <RegistroLaborForm
            initial={{
              date: editing.date,
              loteId: editing.loteId,
              labor: editing.labor,
              activity: editing.activity ?? '',
              renovationStepId: editing.renovationStepId ?? '',
              product: editing.product ?? '',
              quantity: editing.quantity != null ? String(editing.quantity) : '',
              unit: editing.unit ?? '',
              dose: editing.dose != null ? String(editing.dose) : '',
              doseUnit: editing.doseUnit ?? '',
              hectares: editing.hectares != null ? String(editing.hectares) : '',
              obreros: editing.obreros != null ? String(editing.obreros) : '',
              jornales: editing.jornales != null ? String(editing.jornales) : '',
              notes: editing.notes ?? '',
            }}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        </div>
      ) : (
        <div className="mb-4">
          <button type="button" onClick={() => setAddOpen(true)} className="rounded-full border border-leaf/40 bg-leaf/10 px-4 py-1.5 text-sm text-leaf">Registrar labor</button>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full border border-border bg-black/40 px-3 py-1">{formatNumber(totalRegistros)} registros</span>
        <span className="flex items-center gap-1 rounded-full border border-border bg-black/40 px-3 py-1">
          <Layers className="size-3.5" aria-hidden="true" /> {LABOR_PERIOD_LABELS[period]}
        </span>
        <span className="flex items-center gap-1 rounded-full border border-leaf/40 bg-leaf/10 px-3 py-1 text-leaf">
          <Users className="size-3.5" aria-hidden="true" /> {formatNumber(manoObra.obreros)} obreros · {formatNumber(manoObra.jornales)} jornales
        </span>
        <button type="button" onClick={() => downloadCSV(`labores-${period}.csv`, laborsToCSV(filtered))} className="flex items-center gap-1 rounded-full border border-border px-3 py-1 hover:bg-white/10">
          <Download className="size-3.5" aria-hidden="true" /> CSV
        </button>
        {!isRemote && (
          <>
            <button type="button" onClick={resetToSeed} className="flex items-center gap-1 rounded-full border border-border px-3 py-1 hover:bg-white/10" title="Restaurar datos de ejemplo">
              <RotateCcw className="size-3.5" aria-hidden="true" /> Restaurar
            </button>
            <button type="button" onClick={clearAll} className="rounded-full border border-danger/40 px-3 py-1 text-danger hover:bg-danger/10" title="Borrar todos los registros guardados">
              Vaciar
            </button>
          </>
        )}
      </div>

      {/* Totales por actividad */}
      <h3 className="mb-2 text-sm font-medium text-foreground/80">Total por actividad ({LABOR_PERIOD_LABELS[period]})</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-foreground/70">
              <th className="py-2 pr-3 font-medium">Actividad</th>
              <th className="py-2 pr-3 font-medium text-right">Registros</th>
              <th className="py-2 pr-3 font-medium text-right">Obreros</th>
              <th className="py-2 pr-3 font-medium text-right">Jornales</th>
              <th className="py-2 pr-3 font-medium text-right">Cantidad</th>
              <th className="py-2 pr-3 font-medium text-right">Dosis total</th>
              <th className="py-2 font-medium text-right">Lotes</th>
            </tr>
          </thead>
          <tbody>
            {activity.length === 0 && (
              <tr><td colSpan={7} className="py-3 text-center text-foreground/55">Sin registros en este periodo.</td></tr>
            )}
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

      {/* Registros recientes con editar/borrar */}
      <h3 className="mb-2 mt-5 text-sm font-medium text-foreground/80">Registros ({LABOR_PERIOD_LABELS[period]})</h3>
      <div className="max-h-72 space-y-1 overflow-auto">
        {filtered.length === 0 && <p className="text-xs text-foreground/55">Sin registros. Registra la primera labor arriba.</p>}
        {filtered.map((r) => (
          <div key={r.id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-black/30 px-3 py-2 text-sm">
            <div className="min-w-0">
              <p className="truncate"><span className="text-foreground/60">{r.date}</span> · {r.loteName ?? `Lote ${r.loteId}`} · <strong>{r.labor}</strong>{r.product ? ` · ${r.product}` : ''}{r.dose != null ? ` · ${r.dose}${r.doseUnit ?? ''}` : ''}</p>
              <p className="text-xs text-foreground/60">{r.obreros ?? 0} obreros · {r.jornales ?? 0} jornales{r.renovationStepId ? ` · ${r.renovationStepId}` : ''}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              <button type="button" onClick={() => setEditing(r)} aria-label="Editar" className="rounded p-1 hover:bg-white/10"><Pencil className="size-4" aria-hidden="true" /></button>
              <button type="button" onClick={() => { void deleteLabor(r.id) }} aria-label="Borrar" className="rounded p-1 hover:bg-danger/20"><Trash2 className="size-4 text-danger" aria-hidden="true" /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Total por lote */}
      <h3 className="mb-2 mt-5 text-sm font-medium text-foreground/80">Total por lote (31 lotes)</h3>
      <div className="max-h-72 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-neutral-900/80">
            <tr className="text-left text-foreground/70">
              <th className="py-2 pr-3 font-medium">Lote</th>
              <th className="py-2 pr-3 font-medium text-right">Total labores</th>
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

      {/* Renovación */}
      <h3 className="mb-2 mt-5 flex items-center gap-2 text-sm font-medium text-foreground/80">
        <Sprout className="size-4 text-leaf" aria-hidden="true" /> Total por paso de renovación
      </h3>
      {renovacion.length === 0 ? (
        <p className="text-xs text-foreground/55">Sin pasos de renovación registrados en este periodo. Registra labor "Renovación de Cafetal".</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {renovacion.map((s) => (
            <li key={s.id} className="flex items-center justify-between rounded-lg border border-border bg-black/30 px-3 py-2">
              <span>{s.label}</span>
              <span className="text-foreground/75">{s.count} reg. · {s.lotes} lotes · {formatNumber(s.obreros)} obreros · {formatNumber(s.jornales)} jornales</span>
            </li>
          ))}
        </ul>
      )}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Registrar labor">
        <RegistroLaborForm onSubmit={handleAdd} onCancel={() => setAddOpen(false)} />
      </Modal>
    </section>
  )
}
