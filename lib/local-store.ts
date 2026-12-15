'use client'

import { useCallback, useEffect, useState } from 'react'

/* Persistencia localStorage genérica para cualquier módulo (CRUD + sobrevive recargas). */

function seedCopy<T>(seed: T[]): T[] {
  return [...seed]
}

export function loadCollection<T>(key: string, seed: T[]): T[] {
  if (typeof window === 'undefined') return seedCopy(seed)
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(seedCopy(seed)))
      return seedCopy(seed)
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : seedCopy(seed)
  } catch {
    return seedCopy(seed)
  }
}

export function persistCollection<T>(key: string, items: T[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(items))
  } catch {
    /* no romper UI */
  }
}

export function useLocalCollection<T>(key: string, seed: T[], idOf: (x: T) => string = (x) => (x as { id: string }).id) {
  const [items, setItems] = useState<T[]>(() => seedCopy(seed))
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setItems(loadCollection(key, seed))
    setReady(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const persist = useCallback(
    (next: T[]) => {
      setItems(next)
      persistCollection(key, next)
    },
    [key],
  )

  const add = useCallback(
    (item: T) => {
      setItems((prev) => {
        const next = [item, ...prev]
        persistCollection(key, next)
        return next
      })
    },
    [key],
  )

  const update = useCallback(
    (id: string, patch: Partial<T>) => {
      setItems((prev) => {
        const next = prev.map((x) => (idOf(x) === id ? { ...x, ...patch } : x))
        persistCollection(key, next)
        return next
      })
    },
    [key, idOf],
  )

  const remove = useCallback(
    (id: string) => {
      setItems((prev) => {
        const next = prev.filter((x) => idOf(x) !== id)
        persistCollection(key, next)
        return next
      })
    },
    [key, idOf],
  )

  const reset = useCallback(() => persist(seedCopy(seed)), [persist, seed])

  return { items, ready, add, update, remove, reset, persist }
}

export function newId(prefix = 'x'): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}