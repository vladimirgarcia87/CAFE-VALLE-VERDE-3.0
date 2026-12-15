'use client'

import { PERSONAL, type Worker } from './farm-data'
import { useLocalCollection, newId } from './local-store'

export const PERSONAL_KEY = 'cvv.personal.v1'

export function usePersonal() {
  const col = useLocalCollection<Worker>(PERSONAL_KEY, PERSONAL)
  return {
    personal: col.items,
    ready: col.ready,
    addWorker: (input: Omit<Worker, 'id'>) => col.add({ ...input, id: newId('w') }),
    updateWorker: col.update,
    deleteWorker: col.remove,
    resetPersonal: col.reset,
  }
}