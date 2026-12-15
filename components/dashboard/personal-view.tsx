'use client'

import { useState } from 'react'
import { Users, HardHat, Pencil, Trash2, RotateCcw } from 'lucide-react'
import { payrollEstimate, totalJornales, type Worker } from '@/lib/farm-data'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { usePersonal } from '@/lib/personal-store'
import { PersonalForm } from './personal-form'
import { Modal } from './modal'

export function PersonalView() {
  const { personal, addWorker, updateWorker, deleteWorker, resetPersonal } = usePersonal()
  const [editing, setEditing] = useState<Worker | null>(null)
  const [addOpen, setAddOpen] = useState(false)

  const active = personal.filter((w) => w.active)
  const jornales = totalJornales(active)
  const nomina = payrollEstimate(active)

  return (
    <section className="glass flex flex-col p-5" aria-labelledby="personal-title">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <h2 id="personal-title" className="flex items-center gap-2 font-display text-lg font-medium"><Users className="size-5 text-leaf" />Personal</h2>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border border-border bg-black/40 px-3 py-1">{active.length} activos</span>
          <span className="flex items-center gap-1 rounded-full border border-border bg-black/40 px-3 py-1"><HardHat className="size-3.5" />{formatNumber(jornales)} jornales/mes</span>
          <span className="rounded-full border border-leaf/40 bg-leaf/10 px-3 py-1 text-leaf">Nómina est. {formatCurrency(nomina)}</span>
        </div>
      </header>

      <div className="mb-4">
        {editing ? (
          <PersonalForm
            initial={{ name: editing.name, role: editing.role, jornalesMes: String(editing.jornalesMes), tarifaDiaria: String(editing.tarifaDiaria), active: editing.active, telefono: editing.telefono ?? '' }}
            onSubmit={(x) => { updateWorker(editing.id, x); setEditing(null) }}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <button type="button" onClick={() => setAddOpen(true)} className="rounded-full border border-leaf/40 bg-leaf/10 px-4 py-1.5 text-sm text-leaf">Registrar persona</button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-foreground/70">
            <th className="py-2 pr-3 font-medium">Nombre</th><th className="py-2 pr-3 font-medium">Cargo</th><th className="py-2 pr-3 font-medium text-right">Jornales/mes</th><th className="py-2 pr-3 font-medium text-right">Tarifa/día</th><th className="py-2 pr-3 font-medium text-right">Nómina est.</th><th className="py-2 pr-3 font-medium">Teléfono</th><th className="py-2 font-medium text-right">Acciones</th>
          </tr></thead>
          <tbody>
            {personal.map((w) => (
              <tr key={w.id} className="border-t border-border">
                <td className="py-2 pr-3">{w.name}{!w.active && <span className="text-xs text-foreground/50"> (inactivo)</span>}</td>
                <td className="py-2 pr-3 text-foreground/70">{w.role}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatNumber(w.jornalesMes)}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatCurrency(w.tarifaDiaria)}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatCurrency(w.jornalesMes * w.tarifaDiaria)}</td>
                <td className="py-2 pr-3 text-foreground/70">{w.telefono ?? '—'}</td>
                <td className="py-2 text-right">
                  <div className="flex justify-end gap-1">
                    <button type="button" onClick={() => setEditing(w)} aria-label="Editar" className="rounded p-1 hover:bg-white/10"><Pencil className="size-4" /></button>
                    <button type="button" onClick={() => deleteWorker(w.id)} aria-label="Borrar" className="rounded p-1 hover:bg-danger/20"><Trash2 className="size-4 text-danger" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4">
        <button type="button" onClick={resetPersonal} className="flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs hover:bg-white/10"><RotateCcw className="size-3.5" />Restaurar personal</button>
      </div>
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Registrar persona">
        <PersonalForm onSubmit={(x) => { addWorker(x); setAddOpen(false) }} onCancel={() => setAddOpen(false)} />
      </Modal>
    </section>
  )
}