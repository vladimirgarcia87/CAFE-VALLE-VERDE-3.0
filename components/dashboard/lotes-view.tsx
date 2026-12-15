'use client'

import { useState } from 'react'
import { Map, Pencil, Trash2, Plus, Save, RotateCcw } from 'lucide-react'
import { STATUS_META, type LotStatus } from '@/lib/farm-data'
import type { Lot } from '@/lib/labores'
import { formatNumber } from '@/lib/utils'
import { useLots } from '@/lib/lots-store'
import { LotsMap } from './lots-map'
import { Modal } from './modal'

const STATUSES: LotStatus[] = ['bueno', 'atencion', 'critico']
const VARIETIES = ['Caturra', 'Castillo', 'Cenicafé 1', 'Colombia', 'Otra']

export function LotesView() {
  const { lots, addLot, updateLot, deleteLot, resetLots } = useLots()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Lot | null>(null)
  const [name, setName] = useState('')
  const [ha, setHa] = useState('')
  const [status, setStatus] = useState<LotStatus>('bueno')
  const [variedad, setVariedad] = useState('Caturra')
  const [edad, setEdad] = useState('')

  const cls = 'mt-1 w-full rounded-lg border border-border bg-black/40 px-2 py-1.5 text-sm outline-none'

  function resetFields() {
    setName('')
    setHa('')
    setStatus('bueno')
    setVariedad('Caturra')
    setEdad('')
  }

  function close() {
    setOpen(false)
    setEditing(null)
    resetFields()
  }

  function startEdit(l: Lot | null) {
    setEditing(l)
    setName(l?.name ?? '')
    setHa(l?.hectares != null ? String(l.hectares) : '')
    setStatus((l?.status as LotStatus) ?? 'bueno')
    setVariedad(l?.variedad ?? 'Caturra')
    setEdad(l?.edad != null ? String(l.edad) : '')
    setOpen(true)
  }

  function submit() {
    if (!name.trim()) return
    const payload = {
      name: name.trim(),
      hectares: ha ? Number(ha) : undefined,
      status,
      variedad: variedad || undefined,
      edad: edad ? Number(edad) : undefined,
    }
    if (editing) updateLot(editing.id, payload)
    else addLot(payload)
    close()
  }

  return (
    <section className="glass flex flex-col p-5" aria-labelledby="lotes-title">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <h2 id="lotes-title" className="flex items-center gap-2 font-display text-lg font-medium"><Map className="size-5 text-leaf" />Lotes ({lots.length})</h2>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => resetLots()} className="flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs hover:bg-white/10"><RotateCcw className="size-3.5" />Restaurar</button>
          <button type="button" onClick={() => startEdit(null)} className="flex items-center gap-1 rounded-full border border-leaf/40 bg-leaf/10 px-3 py-1 text-xs text-leaf"><Plus className="size-3.5" />Registrar lote</button>
        </div>
      </header>

      <Modal open={open} onClose={close} title={editing ? 'Editar lote' : 'Registrar lote'} maxWidth="max-w-4xl">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <label className="text-xs text-foreground/70">Nombre<input value={name} onChange={(e) => setName(e.target.value)} className={cls} placeholder="Lote 01" /></label>
          <label className="text-xs text-foreground/70">Estado
            <select value={status} onChange={(e) => setStatus(e.target.value as LotStatus)} className={cls}>
              {STATUSES.map((s) => <option key={s} value={s} className="bg-neutral-900">{STATUS_META[s].label}</option>)}
            </select>
          </label>
          <label className="text-xs text-foreground/70">Área (ha)<input inputMode="decimal" value={ha} onChange={(e) => setHa(e.target.value)} className={cls} placeholder="7.8" /></label>
          <label className="text-xs text-foreground/70">Variedad
            <select value={variedad} onChange={(e) => setVariedad(e.target.value)} className={cls}>
              {VARIETIES.map((v) => <option key={v} value={v} className="bg-neutral-900">{v}</option>)}
            </select>
          </label>
          <label className="text-xs text-foreground/70">Edad (años)<input inputMode="numeric" value={edad} onChange={(e) => setEdad(e.target.value)} className={cls} placeholder="6" /></label>
          <div className="flex items-end gap-2">
            <button type="button" onClick={submit} className="flex items-center gap-1 rounded-full border border-leaf/40 bg-leaf/10 px-3 py-1.5 text-xs text-leaf">
              {editing ? <Save className="size-3.5" /> : <Plus className="size-3.5" />}{editing ? 'Guardar' : 'Registrar'}
            </button>
            <button type="button" onClick={close} className="rounded-full border border-border px-3 py-1.5 text-xs">Cancelar</button>
          </div>
        </div>
      </Modal>

      <div className="mb-4 h-[28rem]">
        <LotsMap lots={lots} />
      </div>

      <div className="max-h-72 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-neutral-900/80"><tr className="text-left text-foreground/70">
            <th className="py-2 pr-3 font-medium">Lote</th>
            <th className="py-2 pr-3 font-medium">Estado</th>
            <th className="py-2 pr-3 font-medium text-right">Área</th>
            <th className="py-2 pr-3 font-medium">Variedad</th>
            <th className="py-2 pr-3 font-medium text-right">Edad</th>
            <th className="py-2 font-medium text-right">Acciones</th>
          </tr></thead>
          <tbody>
            {lots.map((l) => (
              <tr key={l.id} className="border-t border-border">
                <td className="py-2 pr-3">{l.name}</td>
                <td className="py-2 pr-3" style={{ color: STATUS_META[(l.status as LotStatus) ?? 'bueno'].color }}>{STATUS_META[(l.status as LotStatus) ?? 'bueno'].label}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{l.hectares != null ? `${formatNumber(l.hectares)} ha` : '—'}</td>
                <td className="py-2 pr-3">{l.variedad ?? '—'}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{l.edad != null ? `${l.edad} años` : '—'}</td>
                <td className="py-2 text-right">
                  <div className="flex justify-end gap-1">
                    <button type="button" onClick={() => startEdit(l)} aria-label="Editar" className="rounded p-1 hover:bg-white/10"><Pencil className="size-4" /></button>
                    <button type="button" onClick={() => deleteLot(l.id)} aria-label="Borrar" className="rounded p-1 hover:bg-danger/20"><Trash2 className="size-4 text-danger" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
