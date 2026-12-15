'use client'

import { LABOR_STORAGE_KEY } from './labores-store'
import { SETTINGS_KEY } from './settings-store'
import { LOTS_KEY } from './lots-store'
import { INSUMOS_KEY, MOVIMIENTOS_KEY } from './insumos-store'
import { PERSONAL_KEY } from './personal-store'

/* ==================== Respaldo y restauración (JSON) ==================== */
/*
 * Exporta e importa todo lo que vive en localStorage: labores, configuración,
 * lotes, insumos, movimientos de insumo y personal. Sirve para cambiar de
 * dispositivo o recuperar datos antes de limpiar el navegador.
 */

export const BACKUP_APP = 'cafe-valle-verde'
export const BACKUP_VERSION = 3

export const BACKUP_KEYS = {
  labores: LABOR_STORAGE_KEY,
  configuracion: SETTINGS_KEY,
  lotes: LOTS_KEY,
  insumos: INSUMOS_KEY,
  movimientos: MOVIMIENTOS_KEY,
  personal: PERSONAL_KEY,
} as const

export type BackupKey = keyof typeof BACKUP_KEYS

export type BackupFile = {
  app: typeof BACKUP_APP
  version: number
  exportedAt: string
  data: Partial<Record<BackupKey, unknown>>
}

const KEY_LABELS: Record<BackupKey, string> = {
  labores: 'labores',
  configuracion: 'configuración',
  lotes: 'lotes',
  insumos: 'insumos',
  movimientos: 'movimientos de insumo',
  personal: 'personal',
}

export function createBackup(): BackupFile {
  const data: BackupFile['data'] = {}

  if (typeof window !== 'undefined') {
    for (const [name, storageKey] of Object.entries(BACKUP_KEYS) as Array<[BackupKey, string]>) {
      const raw = window.localStorage.getItem(storageKey)
      if (!raw) continue
      try {
        data[name] = JSON.parse(raw)
      } catch {
        /* ignora entradas corruptas en vez de romper el respaldo */
      }
    }
  }

  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data }
}

export function backupFilename(date = new Date()): string {
  const stamp = date.toISOString().slice(0, 10)
  return `cafe-valle-verde-3.0-respaldo-${stamp}.json`
}

export function downloadBackup(): void {
  const backup = createBackup()
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = backupFilename()
  anchor.click()
  URL.revokeObjectURL(url)
}

export function parseBackup(text: string): BackupFile {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('El archivo no es un JSON válido.')
  }

  if (!parsed || typeof parsed !== 'object') throw new Error('El archivo de respaldo está vacío o es inválido.')
  const candidate = parsed as Partial<BackupFile>

  if (candidate.app !== BACKUP_APP) {
    throw new Error('El archivo no es un respaldo de Café Valle Verde.')
  }
  if (typeof candidate.version !== 'number' || candidate.version > BACKUP_VERSION) {
    throw new Error(`Versión de respaldo no compatible (máximo ${BACKUP_VERSION}).`)
  }
  if (!candidate.data || typeof candidate.data !== 'object' || Array.isArray(candidate.data)) {
    throw new Error('El respaldo no contiene datos reconocibles.')
  }

  return {
    app: BACKUP_APP,
    version: candidate.version,
    exportedAt: typeof candidate.exportedAt === 'string' ? candidate.exportedAt : '',
    data: candidate.data as BackupFile['data'],
  }
}

export function applyBackup(backup: BackupFile): string[] {
  if (typeof window === 'undefined') return []
  const restored: string[] = []

  for (const [name, value] of Object.entries(backup.data) as Array<[BackupKey, unknown]>) {
    const storageKey = BACKUP_KEYS[name]
    if (!storageKey || value === undefined) continue
    window.localStorage.setItem(storageKey, JSON.stringify(value))
    restored.push(KEY_LABELS[name])
  }

  return restored
}

export function backupSummary(backup: BackupFile): string {
  const parts = (Object.entries(backup.data) as Array<[BackupKey, unknown]>)
    .filter(([, value]) => Array.isArray(value))
    .map(([name, value]) => `${(value as unknown[]).length} ${KEY_LABELS[name]}`)
  return parts.length > 0 ? parts.join(' · ') : 'sin registros'
}
