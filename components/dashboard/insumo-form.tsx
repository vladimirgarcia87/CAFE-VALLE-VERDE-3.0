'use client'

import { useState, type FormEvent } from 'react'
import { Plus, Save, X } from 'lucide-react'
import type { Insumo, InsumoCategoria } from '@/lib/farm-data'

const CATEGORIES: InsumoCategoria[] = ['fertilizante', 'fungicida', 'herbicida', 'insecticida', 'herramienta', 'otro']

type F = { name: string; category: InsumoCategoria; stock: string; unit: string; minStock: string; costPerUnit: string; supplier: string }

const empty: F = { name: '', category: 'fertilizante', stock: '0', unit: '', minStock: '0', costPerUnit: '0', supplier: '' }

const num = (v: string) => { const n = Number(v); return Number.isFinite(n) ? n : 0 }

export function InsumoForm({ onSubmit, initial, onCancel, submitLabel }: { onSubmit: (x: Omit<Insumo, 'id'>) => void; initial?: Partial<F>; onCancel?: () => void; submitLabel?: string }) {
  const [f, setF] = useState<F>({ ...empty, ...initial })
  const set = <K extends keyof F>(k: K, v: F[K]) => setF((p) => ({ ...p, [k]: v }))
  const cls = 'mt-1 w-full rounded-lg border border-border bg-black/40 px-2 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

  const handle = (e: FormEvent) => {
    e.preventDefault()
    if (!f.name.trim()) return
    onSubmit({ name: f.name.trim(), category: f.category, stock: num(f.stock), unit: f.unit, minStock: num(f.minStock), costPerUnit: num(f.costPerUnit), supplier: f.supplier || undefined })
    if (!initial) setF(empty)
  }

  return (
    <form onSubmit={handle} className="rounded-xl border border-border bg-black/30 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-sm font-medium">{initial ? 'Editar insumo' : 'Registrar insumo/producto'}</h3>
        {onCancel && <button type="button" onClick={onCancel} aria-label="Cancelar" className="rounded p-1 hover:bg-white/10"><X className="size-4" /></button>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-xs text-foreground/70">Nombre<input required value={f.name} onChange={(e) => set('name', e.target.value)} className={cls} /></label>
        <label className="text-xs text-foreground/70">Categoría
          <select value={f.category} onChange={(e) => set('category', e.target.value as InsumoCategoria)} className={cls}>
            {CATEGORIES.map((c) => <option key={c} value={c} className="bg-neutral-900">{c}</option>)}
          </select>
        </label>
        <label className="text-xs text-foreground/70">Proveedor<input value={f.supplier} onChange={(e) => set('supplier', e.target.value)} className={cls} /></label>
        <label className="text-xs text-foreground/70">Stock<input inputMode="decimal" value={f.stock} onChange={(e) => set('stock', e.target.value)} className={cls} /></label>
        <label className="text-xs text-foreground/70">Unidad<input value={f.unit} onChange={(e) => set('unit', e.target.value)} className={cls} placeholder="kg, L, unidad" /></label>
        <label className="text-xs text-foreground/70">Stock mínimo<input inputMode="decimal" value={f.minStock} onChange={(e) => set('minStock', e.target.value)} className={cls} /></label>
        <label className="text-xs text-foreground/70">Costo/unidad<input inputMode="decimal" value={f.costPerUnit} onChange={(e) => set('costPerUnit', e.target.value)} className={cls} /></label>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button type="submit" className="flex items-center gap-1 rounded-full border border-leaf/40 bg-leaf/10 px-4 py-1.5 text-sm text-leaf hover:bg-leaf/20">
          {initial ? <Save className="size-4" /> : <Plus className="size-4" />}{submitLabel ?? (initial ? 'Guardar' : 'Registrar')}
        </button>
      </div>
    </form>
  )
}