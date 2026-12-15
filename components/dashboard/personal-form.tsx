'use client'

import { useState, type FormEvent } from 'react'
import { Plus, Save, X } from 'lucide-react'
import type { Worker } from '@/lib/farm-data'

type F = { name: string; role: string; jornalesMes: string; tarifaDiaria: string; active: boolean; telefono: string }
const empty: F = { name: '', role: '', jornalesMes: '0', tarifaDiaria: '0', active: true, telefono: '' }
const num = (v: string) => { const n = Number(v); return Number.isFinite(n) ? n : 0 }

export function PersonalForm({ onSubmit, initial, onCancel, submitLabel }: { onSubmit: (x: Omit<Worker, 'id'>) => void; initial?: Partial<F>; onCancel?: () => void; submitLabel?: string }) {
  const [f, setF] = useState<F>({ ...empty, ...initial })
  const set = <K extends keyof F>(k: K, v: F[K]) => setF((p) => ({ ...p, [k]: v }))
  const cls = 'mt-1 w-full rounded-lg border border-border bg-black/40 px-2 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

  const handle = (e: FormEvent) => {
    e.preventDefault()
    if (!f.name.trim()) return
    onSubmit({ name: f.name.trim(), role: f.role, jornalesMes: num(f.jornalesMes), tarifaDiaria: num(f.tarifaDiaria), active: f.active, telefono: f.telefono || undefined })
    if (!initial) setF(empty)
  }

  return (
    <form onSubmit={handle} className="rounded-xl border border-border bg-black/30 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-sm font-medium">{initial ? 'Editar persona' : 'Registrar persona'}</h3>
        {onCancel && <button type="button" onClick={onCancel} aria-label="Cancelar" className="rounded p-1 hover:bg-white/10"><X className="size-4" /></button>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-xs text-foreground/70">Nombre<input required value={f.name} onChange={(e) => set('name', e.target.value)} className={cls} /></label>
        <label className="text-xs text-foreground/70">Cargo<input value={f.role} onChange={(e) => set('role', e.target.value)} className={cls} /></label>
        <label className="text-xs text-foreground/70">Teléfono<input value={f.telefono} onChange={(e) => set('telefono', e.target.value)} className={cls} /></label>
        <label className="text-xs text-foreground/70">Jornales/mes<input inputMode="decimal" value={f.jornalesMes} onChange={(e) => set('jornalesMes', e.target.value)} className={cls} /></label>
        <label className="text-xs text-foreground/70">Tarifa/día<input inputMode="decimal" value={f.tarifaDiaria} onChange={(e) => set('tarifaDiaria', e.target.value)} className={cls} /></label>
        <label className="flex items-center gap-2 self-end text-xs text-foreground/70"><input type="checkbox" checked={f.active} onChange={(e) => set('active', e.target.checked)} />Activo</label>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button type="submit" className="flex items-center gap-1 rounded-full border border-leaf/40 bg-leaf/10 px-4 py-1.5 text-sm text-leaf hover:bg-leaf/20">{initial ? <Save className="size-4" /> : <Plus className="size-4" />}{submitLabel ?? (initial ? 'Guardar' : 'Registrar')}</button>
      </div>
    </form>
  )
}