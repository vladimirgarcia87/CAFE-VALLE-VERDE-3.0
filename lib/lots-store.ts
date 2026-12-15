'use client'

import { LOTS_31, type Lot } from './labores'
import { useLocalCollection, newId } from './local-store'

export const LOTS_KEY = 'cvv.lotes.v1'

export function useLots() {
  const col = useLocalCollection<Lot>(LOTS_KEY, LOTS_31)
  return {
    lots: col.items,
    ready: col.ready,
    addLot: (input: Omit<Lot, 'id'>) => col.add({ ...input, id: newId('l') }),
    updateLot: col.update,
    deleteLot: col.remove,
    resetLots: col.reset,
  }
}