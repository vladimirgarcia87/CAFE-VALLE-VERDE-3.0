'use client'

import { useState } from 'react'
import { Package, AlertTriangle, TrendingUp, TrendingDown, Pencil, Trash2, Plus, RotateCcw } from 'lucide-react'
import { insumosValorTotal, insumosBajoStock, type Insumo, type InsumoCategoria, type MovimientoInsumo } from '@/lib/farm-data'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { useInsumos, useMovimientos } from '@/lib/insumos-store'
import { InsumoForm } from './insumo-form'
import { Modal } from './modal'

const CATEGORY_LABEL: Record<InsumoCategoria, string> = {
  fertilizante: 'Fertilizante', fungicida: 'Fungicida', herbicida: 'Herbicida', insecticida: 'Insecticida', herramienta: 'Herramienta', otro: 'Otro',
}

export function InsumosView() {
  const { insumos, addInsumo, updateInsumo, deleteInsumo, resetInsumos } = useInsumos()
  const { movimientos, addMovimiento, deleteMovimiento, resetMovimientos } = useMovimientos()
  const [editing, setEditing] = useState<Insumo | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [mov, setMov] = useState<{ insumoId: string; type: MovimientoInsumo['type']; qty: string }>({ insumoId: '', type: 'entrada', qty: '1' })

  const low = insumosBajoStock(insumos)
  const value = insumosValorTotal(insumos)

  function registerMovimiento() {
    const qty = Number(mov.qty)
    if (!mov.insumoId || !Number.isFinite(qty) || qty <= 0) return
    const ins = insumos.find((i) => i.id === mov.insumoId)
    if (!ins) return
    const newStock = Math.max(0, ins.stock + (mov.type === 'entrada' ? qty : -qty))
    updateInsumo(ins.id, { stock: newStock })
    addMovimiento({ id: Date.now(), insumoId: ins.id, type: mov.type, quantity: qty, date: new Date().toISOString().slice(0, 10), note: 'Manual' })
  }

  return (
    <section className="glass flex flex-col p-5" aria-labelledby="insumos-title">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <h2 id="insumos-title" className="flex items-center gap-2 font-display text-lg font-medium"><Package className="size-5 text-leaf" />Insumos y Productos</h2>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border border-border bg-black/40 px-3 py-1">{formatNumber(insumos.length)} productos</span>
          <span className="rounded-full border border-leaf/40 bg-leaf/10 px-3 py-1 text-leaf">Inventario {formatCurrency(value)}</span>
          {low.length > 0 && <span className="flex items-center gap-1 rounded-full border border-warn/50 bg-warn/10 px-3 py-1 text-warn"><AlertTriangle className="size-3.5" />{low.length} bajo stock</span>}
        </div>
      </header>

      {/* Registrar / editar insumo */}
      <div className="mb-4">
        {editing ? (
          <InsumoForm
            initial={{ name: editing.name, category: editing.category, stock: String(editing.stock), unit: editing.unit, minStock: String(editing.minStock), costPerUnit: String(editing.costPerUnit), supplier: editing.supplier ?? '' }}
            onSubmit={(x) => { updateInsumo(editing.id, x); setEditing(null) }}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <button type="button" onClick={() => setAddOpen(true)} className="rounded-full border border-leaf/40 bg-leaf/10 px-4 py-1.5 text-sm text-leaf">Registrar insumo</button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-foreground/70">
            <th className="py-2 pr-3 font-medium">Producto</th><th className="py-2 pr-3 font-medium">Categoría</th><th className="py-2 pr-3 font-medium text-right">Stock</th><th className="py-2 pr-3 font-medium">Unidad</th><th className="py-2 pr-3 font-medium text-right">Mín.</th><th className="py-2 pr-3 font-medium text-right">Costo/u</th><th className="py-2 pr-3 font-medium text-right">Valor</th><th className="py-2 font-medium text-right">Acciones</th>
          </tr></thead>
          <tbody>
            {insumos.map((i) => {
              const lowStock = i.stock <= i.minStock
              return (
                <tr key={i.id} className="border-t border-border">
                  <td className="py-2 pr-3">{i.name}</td>
                  <td className="py-2 pr-3 text-foreground/70">{CATEGORY_LABEL[i.category]}</td>
                  <td className={`py-2 pr-3 text-right tabular-nums ${lowStock ? 'text-warn' : ''}`}>{formatNumber(i.stock)}{lowStock && ' ⚠'}</td>
                  <td className="py-2 pr-3 text-foreground/70">{i.unit}</td>
                  <td className="py-2 pr-3 text-right tabular-nums text-foreground/70">{formatNumber(i.minStock)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{formatCurrency(i.costPerUnit)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{formatCurrency(i.stock * i.costPerUnit)}</td>
                  <td className="py-2 text-right">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => setEditing(i)} aria-label="Editar" className="rounded p-1 hover:bg-white/10"><Pencil className="size-4" /></button>
                      <button type="button" onClick={() => deleteInsumo(i.id)} aria-label="Borrar" className="rounded p-1 hover:bg-danger/20"><Trash2 className="size-4 text-danger" /></button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Movimientos */}
      <h3 className="mb-2 mt-5 flex items-center gap-2 text-sm font-medium text-foreground/80"><TrendingUp className="size-4 text-leaf" />Movimientos</h3>
      <div className="mb-3 flex flex-wrap items-end gap-2 rounded-xl border border-border bg-black/30 p-3">
        <label className="text-xs text-foreground/70">Insumo
          <select value={mov.insumoId} onChange={(e) => setMov({ ...mov, insumoId: e.target.value })} className="mt-1 block rounded-lg border border-border bg-black/40 px-2 py-1.5 text-sm">
            <option value="" className="bg-neutral-900">—</option>
            {insumos.map((i) => <option key={i.id} value={i.id} className="bg-neutral-900">{i.name}</option>)}
          </select>
        </label>
        <label className="text-xs text-foreground/70">Tipo
          <select value={mov.type} onChange={(e) => setMov({ ...mov, type: e.target.value as MovimientoInsumo['type'] })} className="mt-1 block rounded-lg border border-border bg-black/40 px-2 py-1.5 text-sm">
            <option value="entrada" className="bg-neutral-900">entrada</option><option value="salida" className="bg-neutral-900">salida</option>
          </select>
        </label>
        <label className="text-xs text-foreground/70">Cantidad<input inputMode="decimal" value={mov.qty} onChange={(e) => setMov({ ...mov, qty: e.target.value })} className="mt-1 block w-24 rounded-lg border border-border bg-black/40 px-2 py-1.5 text-sm" /></label>
        <button type="button" onClick={registerMovimiento} className="flex items-center gap-1 rounded-full border border-leaf/40 bg-leaf/10 px-3 py-1.5 text-xs text-leaf"><Plus className="size-3.5" />Registrar</button>
      </div>
      <ul className="space-y-1 text-xs text-foreground/75">
        {movimientos.slice(0, 8).map((m) => (
          <li key={m.id} className="flex items-center gap-2">
            {m.type === 'entrada' ? <TrendingUp className="size-3.5 text-leaf" /> : <TrendingDown className="size-3.5 text-danger" />}
            <span className="capitalize">{m.type}</span> {formatNumber(m.quantity)} · {m.date}{m.note ? ` · ${m.note}` : ''}
            <button type="button" onClick={() => deleteMovimiento(String(m.id))} aria-label="Borrar movimiento" className="ml-auto rounded p-0.5 hover:bg-danger/20"><Trash2 className="size-3 text-danger" /></button>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex gap-2 text-xs">
        <button type="button" onClick={resetInsumos} className="flex items-center gap-1 rounded-full border border-border px-3 py-1 hover:bg-white/10"><RotateCcw className="size-3.5" />Restaurar insumos</button>
        <button type="button" onClick={resetMovimientos} className="rounded-full border border-border px-3 py-1 hover:bg-white/10">Restaurar movimientos</button>
      </div>
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Registrar insumo">
        <InsumoForm onSubmit={(x) => { addInsumo(x); setAddOpen(false) }} onCancel={() => setAddOpen(false)} />
      </Modal>
    </section>
  )
}
