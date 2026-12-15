'use client'

import { INSUMOS, MOVIMIENTOS_INSUMO, type Insumo, type MovimientoInsumo } from './farm-data'
import { useLocalCollection, newId } from './local-store'

export const INSUMOS_KEY = 'cvv.insumos.v1'
export const MOVIMIENTOS_KEY = 'cvv.movimientos_insumo.v1'

export function useInsumos() {
  const col = useLocalCollection<Insumo>(INSUMOS_KEY, INSUMOS)
  return {
    insumos: col.items,
    ready: col.ready,
    addInsumo: (input: Omit<Insumo, 'id'>) => col.add({ ...input, id: newId('i') }),
    updateInsumo: col.update,
    deleteInsumo: col.remove,
    resetInsumos: col.reset,
  }
}

export function useMovimientos() {
  const col = useLocalCollection<MovimientoInsumo>(MOVIMIENTOS_KEY, MOVIMIENTOS_INSUMO, (m) => String(m.id))
  return {
    movimientos: col.items,
    ready: col.ready,
    addMovimiento: col.add,
    deleteMovimiento: col.remove,
    resetMovimientos: col.reset,
  }
}

/** Aplica un movimiento al stock del insumo. */
export function applyMovimiento(
  insumos: Insumo[],
  insumoId: string,
  type: MovimientoInsumo['type'],
  quantity: number,
): Insumo[] {
  return insumos.map((i) => {
    if (i.id !== insumoId) return i
    const delta = type === 'entrada' ? quantity : -quantity
    return { ...i, stock: Math.max(0, i.stock + delta) }
  })
}