'use client'

import { createContext, createElement, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { LABOR_RECORDS, type LaborRecord, type LaborCategory } from './labores'
import { getSupabase, isSupabaseConfigured } from './supabase'

export const LABOR_STORAGE_KEY = 'cvv.laborRecords.v1'

/* ==================== Persistencia (localStorage + Supabase) ==================== */
/*
 * localStorage siempre funciona sin conexión. Si hay `NEXT_PUBLIC_SUPABASE_*`
 * configurado, los registros de labor también se envían a `labor_records`.
 */

function seed(): LaborRecord[] {
  return [...LABOR_RECORDS]
}

function toRow(r: LaborRecord) {
  return {
    id: r.id, date: r.date, lote_id: r.loteId, lote_name: r.loteName ?? null, labor: r.labor,
    activity: r.activity ?? null, renovation_step_id: r.renovationStepId ?? null, product: r.product ?? null,
    quantity: r.quantity ?? null, unit: r.unit ?? null, dose: r.dose ?? null, dose_unit: r.doseUnit ?? null,
    hectares: r.hectares ?? null, obreros: r.obreros ?? null, jornales: r.jornales ?? null, notes: r.notes ?? null,
  }
}

function toUpdateRow(patch: Partial<LaborRecord>): Record<string, unknown> {
  const row: Record<string, unknown> = {}
  const fields: Array<[keyof LaborRecord, string]> = [
    ['date', 'date'],
    ['loteId', 'lote_id'],
    ['loteName', 'lote_name'],
    ['labor', 'labor'],
    ['activity', 'activity'],
    ['renovationStepId', 'renovation_step_id'],
    ['product', 'product'],
    ['quantity', 'quantity'],
    ['unit', 'unit'],
    ['dose', 'dose'],
    ['doseUnit', 'dose_unit'],
    ['hectares', 'hectares'],
    ['obreros', 'obreros'],
    ['jornales', 'jornales'],
    ['notes', 'notes'],
  ]
  for (const [key, column] of fields) {
    if (!Object.prototype.hasOwnProperty.call(patch, key)) continue
    const value = patch[key]
    if (value === undefined && (key === 'date' || key === 'loteId' || key === 'labor')) continue
    row[column] = value ?? null
  }
  return row
}

function mapRow(r: any): LaborRecord {
  return {
    id: r.id, date: r.date, loteId: r.lote_id ?? r.loteId, loteName: r.lote_name ?? r.loteName,
    labor: r.labor, activity: r.activity, renovationStepId: r.renovation_step_id ?? r.renovationStepId,
    product: r.product, quantity: r.quantity, unit: r.unit, dose: r.dose, doseUnit: r.dose_unit ?? r.doseUnit,
    hectares: r.hectares, obreros: r.obreros, jornales: r.jornales, notes: r.notes,
  }
}

export function loadLabors(): LaborRecord[] {
  if (typeof window === 'undefined') return seed()
  try {
    const raw = window.localStorage.getItem(LABOR_STORAGE_KEY)
    if (!raw) {
      window.localStorage.setItem(LABOR_STORAGE_KEY, JSON.stringify(seed()))
      return seed()
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as LaborRecord[]) : seed()
  } catch {
    return seed()
  }
}

function loadCachedLabors(): LaborRecord[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(LABOR_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed as LaborRecord[] : []
  } catch {
    return []
  }
}

export function persistLabors(records: LaborRecord[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LABOR_STORAGE_KEY, JSON.stringify(records))
  } catch {
    /* cuota llena / modo privado: no romper UI */
  }
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `r_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

/* ==================== Hook ==================== */

export type LaborInput = Omit<LaborRecord, 'id'>

type LaborSyncStatus = 'local' | 'connecting' | 'connected' | 'error'

type LaborStore = {
  records: LaborRecord[]
  ready: boolean
  syncError: string | null
  syncStatus: LaborSyncStatus
  isRemote: boolean
  addLabor: (input: LaborInput) => Promise<boolean>
  updateLabor: (id: string, patch: Partial<LaborRecord>) => Promise<boolean>
  deleteLabor: (id: string) => Promise<boolean>
  resetToSeed: () => void
  clearAll: () => void
  persist: (next: LaborRecord[]) => void
}

const LaborContext = createContext<LaborStore | null>(null)

function upsertRecord(records: LaborRecord[], record: LaborRecord): LaborRecord[] {
  return [record, ...records.filter((item) => item.id !== record.id)]
    .sort((a, b) => b.date.localeCompare(a.date))
}

function errorText(cause: unknown, fallback: string): string {
  return cause instanceof Error ? cause.message : fallback
}

function useLaboresState(): LaborStore {
  const [records, setRecords] = useState<LaborRecord[]>(() => seed())
  const [ready, setReady] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const isRemote = isSupabaseConfigured()
  const [syncStatus, setSyncStatus] = useState<LaborSyncStatus>(isRemote ? 'connecting' : 'local')

  useEffect(() => {
    let alive = true
    const sb = getSupabase()
    if (!sb || !isSupabaseConfigured()) {
      setRecords(loadLabors())
      setReady(true)
      setSyncStatus('local')
      return
    }

    let initialLoadComplete = false
    const queuedChanges: Array<{ eventType: string; new: Record<string, unknown>; old: Record<string, unknown> }> = []

    const applyChange = (change: (typeof queuedChanges)[number]) => {
      if (change.eventType === 'DELETE') {
        const id = change.old.id
        if (typeof id !== 'string') return
        setRecords((previous) => {
          const next = previous.filter((record) => record.id !== id)
          persistLabors(next)
          return next
        })
        return
      }

      const record = mapRow(change.new)
      setRecords((previous) => {
        const next = upsertRecord(previous, record)
        persistLabors(next)
        return next
      })
    }

    const channel = sb
      .channel('labor-records')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'labor_records' }, (payload) => {
        if (!alive) return
        const change = payload as (typeof queuedChanges)[number]
        if (!initialLoadComplete) {
          queuedChanges.push(change)
          return
        }
        applyChange(change)
      })
      .subscribe((status, error) => {
        if (!alive) return
        if (status === 'SUBSCRIBED') {
          setSyncStatus('connected')
          setSyncError(null)
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setSyncStatus('error')
          setSyncError(error?.message ?? 'No se pudo activar la sincronización en tiempo real.')
        }
      })

    const loadRemoteRecords = async () => {
      const { data, error } = await sb.from('labor_records').select('*').order('date', { ascending: false })
      if (!alive) return

      if (error) {
        setRecords(loadCachedLabors())
        setSyncStatus('error')
        setSyncError(`No se pudieron cargar las labores de Supabase: ${error.message}`)
      } else {
        const loaded = (data ?? []).map(mapRow)
        setRecords(loaded)
        persistLabors(loaded)
        setSyncError(null)
      }

      initialLoadComplete = true
      queuedChanges.splice(0).forEach(applyChange)
      setReady(true)
    }

    void loadRemoteRecords().catch((cause: unknown) => {
      if (!alive) return
      setRecords(loadCachedLabors())
      setSyncStatus('error')
      setSyncError(`No se pudieron cargar las labores de Supabase: ${errorText(cause, 'error desconocido')}`)
      initialLoadComplete = true
      queuedChanges.splice(0).forEach(applyChange)
      setReady(true)
    })

    return () => {
      alive = false
      void sb.removeChannel(channel)
    }
  }, [])

  const persist = useCallback((next: LaborRecord[]) => {
    setRecords(next)
    persistLabors(next)
  }, [])

  const addLabor = useCallback(async (input: LaborInput): Promise<boolean> => {
    const record: LaborRecord = { ...input, id: newId() }
    if (isSupabaseConfigured()) {
      const sb = getSupabase()
      if (!sb) {
        setSyncError('Supabase está configurado, pero no se pudo iniciar el cliente.')
        setSyncStatus('error')
        return false
      }
      try {
        const { error } = await sb.from('labor_records').insert(toRow(record))
        if (error) throw error
      } catch (cause) {
        setSyncError(`No se pudo guardar la labor en Supabase: ${errorText(cause, 'error desconocido')}`)
        setSyncStatus('error')
        return false
      }
    }

    setSyncError(null)
    setRecords((previous) => {
      const next = upsertRecord(previous, record)
      persistLabors(next)
      return next
    })
    return true
  }, [])

  const updateLabor = useCallback(async (id: string, patch: Partial<LaborRecord>): Promise<boolean> => {
    const updateRow = toUpdateRow(patch)
    if (Object.keys(updateRow).length === 0) return true

    if (isSupabaseConfigured()) {
      const sb = getSupabase()
      if (!sb) {
        setSyncError('Supabase está configurado, pero no se pudo iniciar el cliente.')
        setSyncStatus('error')
        return false
      }
      try {
        const { data, error } = await sb.from('labor_records').update(updateRow).eq('id', id).select('*').maybeSingle()
        if (error) throw error
        if (!data) throw new Error('No se encontró la labor o no tienes permiso para modificarla.')
        const updated = mapRow(data)
        setSyncError(null)
        setRecords((previous) => {
          const next = upsertRecord(previous, updated)
          persistLabors(next)
          return next
        })
        return true
      } catch (cause) {
        setSyncError(`No se pudo actualizar la labor en Supabase: ${errorText(cause, 'error desconocido')}`)
        setSyncStatus('error')
        return false
      }
    }

    setRecords((previous) => {
      const next = previous.map((record) => (record.id === id ? { ...record, ...patch, id: record.id } : record))
      persistLabors(next)
      return next
    })
    return true
  }, [])

  const deleteLabor = useCallback(async (id: string): Promise<boolean> => {
    if (isSupabaseConfigured()) {
      const sb = getSupabase()
      if (!sb) {
        setSyncError('Supabase está configurado, pero no se pudo iniciar el cliente.')
        setSyncStatus('error')
        return false
      }
      try {
        const { data, error } = await sb.from('labor_records').delete().eq('id', id).select('id').maybeSingle()
        if (error) throw error
        if (!data) throw new Error('No se encontró la labor o no tienes permiso para borrarla.')
      } catch (cause) {
        setSyncError(`No se pudo borrar la labor en Supabase: ${errorText(cause, 'error desconocido')}`)
        setSyncStatus('error')
        return false
      }
    }

    setSyncError(null)
    setRecords((previous) => {
      const next = previous.filter((record) => record.id !== id)
      persistLabors(next)
      return next
    })
    return true
  }, [])

  const resetToSeed = useCallback(() => persist(seed()), [persist])

  const clearAll = useCallback(() => persist([]), [persist])

  return { records, ready, syncError, syncStatus, isRemote, addLabor, updateLabor, deleteLabor, resetToSeed, clearAll, persist }
}

export function LaboresProvider({ children }: { children: ReactNode }) {
  const store = useLaboresState()
  return createElement(LaborContext.Provider, { value: store }, children)
}

export function useLabores(): LaborStore {
  const store = useContext(LaborContext)
  if (!store) throw new Error('useLabores must be used within a LaboresProvider')
  return store
}

/* ==================== Validación ==================== */

export const LABOR_CATEGORY_VALUES: LaborCategory[] = [
  'control_arvenses',
  'control_plagas',
  'control_enfermedades',
  'fertilizacion',
  'deschuponado',
  'aplicacion_herbicidas',
  'aplicacion_fungicidas',
  'aplicacion_fertilizantes',
  'renovacion',
  'otra',
]

export function isValidLaborCategory(v: string): v is LaborCategory {
  return (LABOR_CATEGORY_VALUES as string[]).includes(v)
}