'use client'

import { useState, type FormEvent } from 'react'
import { Plus, Save, X } from 'lucide-react'
import {
  LABOR_LABELS,
  RENOVATION_LABORS,
  LOTS_31,
  type LaborCategory,
} from '@/lib/labores'
import { LABOR_CATEGORY_VALUES, type LaborInput } from '@/lib/labores-store'

const num = (v: string): number | undefined => {
  if (v.trim() === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

const empty = {
  date: new Date().toISOString().slice(0, 10),
  loteId: '01',
  labor: 'control_arvenses' as LaborCategory,
  activity: '',
  renovationStepId: '',
  product: '',
  quantity: '',
  unit: '',
  dose: '',
  doseUnit: '',
  hectares: '',
  obreros: '',
  jornales: '',
  notes: '',
}

export function RegistroLaborForm({
  onSubmit,
  initial,
  onCancel,
  submitLabel,
}: {
  onSubmit: (input: LaborInput) => Promise<boolean>
  initial?: Partial<typeof empty>
  onCancel?: () => void
  submitLabel?: string
}) {
  const [f, setF] = useState({ ...empty, ...initial })
  const [saving, setSaving] = useState(false)

  const set = <K extends keyof typeof f>(key: K, value: (typeof f)[K]) => setF((prev) => ({ ...prev, [key]: value }))

  const handle = async (e: FormEvent) => {
    e.preventDefault()
    if (!f.date || !f.loteId || saving) return
    setSaving(true)
    try {
      const saved = await onSubmit({
        date: f.date,
        loteId: f.loteId,
        loteName: LOTS_31.find((l) => l.id === f.loteId)?.name,
        labor: f.labor,
        activity: f.activity || undefined,
        renovationStepId: f.labor === 'renovacion' ? f.renovationStepId || undefined : undefined,
        product: f.product || undefined,
        quantity: num(String(f.quantity)),
        unit: f.unit || undefined,
        dose: num(String(f.dose)),
        doseUnit: f.doseUnit || undefined,
        hectares: num(String(f.hectares)),
        obreros: num(String(f.obreros)),
        jornales: num(String(f.jornales)),
        notes: f.notes || undefined,
      })
      if (saved && !initial) setF({ ...empty, date: f.date, loteId: f.loteId })
    } finally {
      setSaving(false)
    }
  }

  const inputCls =
    'w-full rounded-lg border border-border bg-black/40 px-2 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

  return (
    <form onSubmit={handle} className="rounded-xl border border-border bg-black/30 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-sm font-medium">{initial ? 'Editar registro' : 'Registrar labor diaria'}</h3>
        {onCancel && (
          <button type="button" onClick={onCancel} aria-label="Cancelar" className="rounded p-1 hover:bg-white/10">
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-xs text-foreground/70">Fecha
          <input type="date" required value={String(f.date)} onChange={(e) => set('date', e.target.value)} className={`mt-1 ${inputCls}`} />
        </label>

        <label className="text-xs text-foreground/70">Lote
          <select value={f.loteId} onChange={(e) => set('loteId', e.target.value)} className={`mt-1 ${inputCls}`}>
            {LOTS_31.map((l) => <option key={l.id} value={l.id} className="bg-neutral-900">{l.name}</option>)}
          </select>
        </label>

        <label className="text-xs text-foreground/70">Labor
          <select value={f.labor} onChange={(e) => set('labor', e.target.value as LaborCategory)} className={`mt-1 ${inputCls}`}>
            {LABOR_CATEGORY_VALUES.map((c) => <option key={c} value={c} className="bg-neutral-900">{LABOR_LABELS[c]}</option>)}
          </select>
        </label>

        {f.labor === 'renovacion' && (
          <label className="text-xs text-foreground/70">Paso de renovación
            <select value={f.renovationStepId} onChange={(e) => set('renovationStepId', e.target.value)} className={`mt-1 ${inputCls}`}>
              <option value="" className="bg-neutral-900">—</option>
              {RENOVATION_LABORS.map((s) => <option key={s.id} value={s.id} className="bg-neutral-900">{s.label}</option>)}
            </select>
          </label>
        )}

        <label className="text-xs text-foreground/70">Actividad / detalle
          <input value={f.activity} onChange={(e) => set('activity', e.target.value)} className={`mt-1 ${inputCls}`} placeholder="opcional" />
        </label>

        <label className="text-xs text-foreground/70">Producto / insumo
          <input value={f.product} onChange={(e) => set('product', e.target.value)} className={`mt-1 ${inputCls}`} placeholder="Urea, Mancozeb..." />
        </label>

        <label className="text-xs text-foreground/70">Cantidad
          <input inputMode="decimal" value={String(f.quantity)} onChange={(e) => set('quantity', e.target.value)} className={`mt-1 ${inputCls}`} />
        </label>
        <label className="text-xs text-foreground/70">Unidad
          <input value={f.unit} onChange={(e) => set('unit', e.target.value)} className={`mt-1 ${inputCls}`} placeholder="kg, L, unidad" />
        </label>

        <label className="text-xs text-foreground/70">Dosis
          <input inputMode="decimal" value={String(f.dose)} onChange={(e) => set('dose', e.target.value)} className={`mt-1 ${inputCls}`} />
        </label>
        <label className="text-xs text-foreground/70">Unidad de dosis
          <input value={f.doseUnit} onChange={(e) => set('doseUnit', e.target.value)} className={`mt-1 ${inputCls}`} placeholder="kg/ha, L/ha, cc/L" />
        </label>

        <label className="text-xs text-foreground/70">Hectáreas
          <input inputMode="decimal" value={String(f.hectares)} onChange={(e) => set('hectares', e.target.value)} className={`mt-1 ${inputCls}`} />
        </label>
        <label className="text-xs text-foreground/70">Obreros (mano de obra)
          <input inputMode="numeric" value={String(f.obreros)} onChange={(e) => set('obreros', e.target.value)} className={`mt-1 ${inputCls}`} />
        </label>
        <label className="text-xs text-foreground/70">Jornales (días-hombre)
          <input inputMode="decimal" value={String(f.jornales)} onChange={(e) => set('jornales', e.target.value)} className={`mt-1 ${inputCls}`} />
        </label>

        <label className="text-xs text-foreground/70 sm:col-span-2 lg:col-span-3">Notas
          <input value={f.notes} onChange={(e) => set('notes', e.target.value)} className={`mt-1 ${inputCls}`} />
        </label>
      </div>

      <div className="mt-3 flex justify-end gap-2">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-1 rounded-full border border-leaf/40 bg-leaf/10 px-4 py-1.5 text-sm text-leaf hover:bg-leaf/20"
        >
          {initial ? <Save className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
          {saving ? 'Guardando…' : submitLabel ?? (initial ? 'Guardar' : 'Registrar')}
        </button>
      </div>
    </form>
  )
}