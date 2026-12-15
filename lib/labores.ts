import { RENOVATION_STEPS, type RenovationStep } from './farm-data'

/* ==================== Sistematización de Labores Agrícolas ==================== */
/* Finca Valleverde · 31 lotes de café · registro diario + totales por periodo  */

/** Categorías de labor agrícola (cubre todo lo mencionado en el audio). */
export type LaborCategory =
  | 'control_arvenses'        // control de arvenses / maleza
  | 'control_plagas'          // control de plagas
  | 'control_enfermedades'    // control de enfermedades
  | 'fertilizacion'           // fertilización
  | 'deschuponado'            // deschuponado
  | 'aplicacion_herbicidas'   // aplicación de herbicidas
  | 'aplicacion_fungicidas'   // aplicación de fungicidas
  | 'aplicacion_fertilizantes'// aplicación de fertilizantes (con dosis)
  | 'renovacion'              // paso del plan de renovación
  | 'otra'                    // otra labor

export const LABOR_LABELS: Record<LaborCategory, string> = {
  control_arvenses: 'Control de Arvenses / Maleza',
  control_plagas: 'Control de Plagas',
  control_enfermedades: 'Control de Enfermedades',
  fertilizacion: 'Fertilización',
  deschuponado: 'Deschuponado',
  aplicacion_herbicidas: 'Aplicación de Herbicidas',
  aplicacion_fungicidas: 'Aplicación de Fungicidas',
  aplicacion_fertilizantes: 'Aplicación de Fertilizantes',
  renovacion: 'Renovación de Cafetal',
  otra: 'Otra Labor',
}

export const LABOR_CATEGORIES = Object.keys(LABOR_LABELS) as LaborCategory[]

/** Labores recurrentes (no incluyen renovación). */
export const DAILY_LABORS: LaborCategory[] = [
  'control_arvenses',
  'control_plagas',
  'control_enfermedades',
  'fertilizacion',
  'deschuponado',
  'aplicacion_herbicidas',
  'aplicacion_fungicidas',
  'aplicacion_fertilizantes',
  'otra',
]

/** Pasos del plan de renovación (del repo + audio). */
export const RENOVATION_LABORS: { id: string; label: string; weight: number }[] =
  RENOVATION_STEPS.map((s) => ({ id: s.id, label: s.label, weight: s.weight }))

/* ==================== Lotes (31) ==================== */

export const LOT_COUNT = 31

export type Lot = {
  id: string
  name: string
  hectares?: number
  status?: 'bueno' | 'atencion' | 'critico'
  /** variedad de café (Caturra, Castillo, Cenicafé 1, Colombia...). */
  variedad?: string
  /** edad del cafetal en años. */
  edad?: number
}

export const LOTS_31: Lot[] = Array.from({ length: LOT_COUNT }, (_, i) => {
  const id = String(i + 1).padStart(2, '0')
  return { id, name: `Lote ${id}` }
})

export function lotName(loteId: string): string {
  return LOTS_31.find((l) => l.id === loteId)?.name ?? `Lote ${loteId}`
}

/* ==================== Registro diario ==================== */

export type LaborRecord = {
  id: string
  date: string                 // ISO YYYY-MM-DD (día de la labor)
  loteId: string               // '01'..'31'
  loteName?: string
  labor: LaborCategory
  /** sub-actividad / detalle libre (ej. producto aplicado). */
  activity?: string
  /** paso del plan de renovación cuando labor==='renovacion'. */
  renovationStepId?: string
  /** producto / insumo aplicado. */
  product?: string
  /** cantidad de producto/labor. */
  quantity?: number
  unit?: string
  /** dosis aplicada (ej. kg/ha, L/ha, cc/L). */
  dose?: number
  doseUnit?: string
  /** área intervenida (ha). */
  hectares?: number
  /** mano de obra: número de obreros / personas por actividad. */
  obreros?: number
  /** jornales (días-hombre) de la actividad. */
  jornales?: number
  notes?: string
}

/** Registros de ejemplo (demo). Reemplaza con datos reales / Supabase. */
export const LABOR_RECORDS: LaborRecord[] = [
  { id: 'r1', date: '2025-04-21', loteId: '01', labor: 'control_arvenses', obreros: 2, jornales: 1, hectares: 5.5 },
  { id: 'r2', date: '2025-04-22', loteId: '12', labor: 'aplicacion_fertilizantes', product: 'Urea', dose: 120, doseUnit: 'kg/ha', quantity: 6.6, unit: 'kg', hectares: 5.5, obreros: 3, jornales: 1.5 },
  { id: 'r3', date: '2025-04-22', loteId: '12', labor: 'fertilizacion', product: 'Fosfato diamónico', dose: 100, doseUnit: 'kg/ha', obreros: 3, jornales: 1.5 },
  { id: 'r4', date: '2025-04-23', loteId: '07', labor: 'aplicacion_fungicidas', product: 'Mancozeb', dose: 2, doseUnit: 'kg/ha', quantity: 11, unit: 'kg', obreros: 4, jornales: 2 },
  { id: 'r5', date: '2025-04-24', loteId: '21', labor: 'control_plagas', obreros: 2, jornales: 1 },
  { id: 'r6', date: '2025-04-24', loteId: '21', labor: 'control_enfermedades', obreros: 2, jornales: 1 },
  { id: 'r7', date: '2025-04-25', loteId: '03', labor: 'deschuponado', obreros: 4, jornales: 2, hectares: 6 },
  { id: 'r8', date: '2025-04-25', loteId: '03', labor: 'aplicacion_herbicidas', product: 'Glifosato', dose: 2, doseUnit: 'L/ha', obreros: 3, jornales: 1.5 },
  { id: 'r9', date: '2025-04-26', loteId: '15', labor: 'control_arvenses', obreros: 2, jornales: 1 },
  // Renovación de cafetal en Lote 04
  { id: 'n1', date: '2025-04-18', loteId: '04', labor: 'renovacion', renovationStepId: 'arvenses', obreros: 2, jornales: 1 },
  { id: 'n2', date: '2025-04-19', loteId: '04', labor: 'renovacion', renovationStepId: 'derramado', obreros: 3, jornales: 1.5 },
  { id: 'n3', date: '2025-04-20', loteId: '04', labor: 'renovacion', renovationStepId: 'destronconado', obreros: 3, jornales: 1.5 },
  { id: 'n4', date: '2025-04-21', loteId: '04', labor: 'renovacion', renovationStepId: 'trazado', obreros: 2, jornales: 1 },
  { id: 'n5', date: '2025-04-22', loteId: '04', labor: 'renovacion', renovationStepId: 'hoyos', obreros: 4, jornales: 2 },
  { id: 'n6', date: '2025-04-23', loteId: '04', labor: 'renovacion', renovationStepId: 'siembra', obreros: 4, jornales: 2 },
  { id: 'n7', date: '2025-04-24', loteId: '04', labor: 'renovacion', renovationStepId: 'encalado', obreros: 3, jornales: 1.5 },
]

/* ==================== Periodos ==================== */

export type LaborPeriod = 'semana' | 'mes' | 'trimestre' | 'año' | 'todo'

export const LABOR_PERIOD_LABELS: Record<LaborPeriod, string> = {
  semana: 'Semanal',
  mes: 'Mensual',
  trimestre: 'Trimestral',
  año: 'Fin de año',
  todo: 'Todo',
}

export function startOfPeriod(period: LaborPeriod, now = new Date()): Date | null {
  if (period === 'todo') return null
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (period === 'año') return new Date(d.getFullYear(), 0, 1)
  if (period === 'mes') return new Date(d.getFullYear(), d.getMonth(), 1)
  if (period === 'trimestre') {
    const q = Math.floor(d.getMonth() / 3) * 3
    return new Date(d.getFullYear(), q, 1)
  }
  // semana: lunes
  const day = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - day)
  return d
}

export function inPeriod(dateISO: string, period: LaborPeriod, now = new Date()): boolean {
  if (period === 'todo') return true
  const d = new Date(dateISO + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return false
  const start = startOfPeriod(period, now)
  if (!start) return true
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999)
  return d >= start && d <= end
}

export function filterLaborsByPeriod(
  records: LaborRecord[],
  period: LaborPeriod = 'todo',
  now = new Date(),
): LaborRecord[] {
  return records.filter((r) => inPeriod(r.date, period, now))
}

/* ==================== Totales ==================== */

export type LaborTotals = {
  labor: LaborCategory
  label: string
  count: number                 // nº de registros/actividades
  obreros: number               // total obreros (suma por actividad)
  jornales: number              // total jornales / días-hombre
  quantity: number              // total cantidad de producto
  hectares: number              // total ha intervenidas
  doseTotal: number             // suma de dosis registradas
  lotesAfectados: number        // nº de lotes distintos
}

function emptyTotals(labor: LaborCategory): LaborTotals {
  return { labor, label: LABOR_LABELS[labor], count: 0, obreros: 0, jornales: 0, quantity: 0, hectares: 0, doseTotal: 0, lotesAfectados: 0 }
}

/** Totales por actividad (semanal/mensual/fin de año/todo). */
export function totalsByActivity(
  records: LaborRecord[],
  period: LaborPeriod = 'todo',
  now = new Date(),
  labors: LaborCategory[] = LABOR_CATEGORIES,
): LaborTotals[] {
  const filtered = filterLaborsByPeriod(records, period, now)
  return labors.map((labor) => {
    const rows = filtered.filter((r) => r.labor === labor)
    const lotes = new Set(rows.map((r) => r.loteId))
    return {
      ...emptyTotals(labor),
      count: rows.length,
      obreros: rows.reduce((s, r) => s + (r.obreros ?? 0), 0),
      jornales: rows.reduce((s, r) => s + (r.jornales ?? 0), 0),
      quantity: rows.reduce((s, r) => s + (r.quantity ?? 0), 0),
      hectares: rows.reduce((s, r) => s + (r.hectares ?? 0), 0),
      doseTotal: rows.reduce((s, r) => s + (r.dose ?? 0), 0),
      lotesAfectados: lotes.size,
    }
  })
}

export type LotTotals = {
  loteId: string
  loteName: string
  total: number                 // total de labores en el lote
  obreros: number
  jornales: number
  /** total por actividad dentro del lote. */
  porActividad: Record<LaborCategory, number>
}

function emptyLotPorActividad(): Record<LaborCategory, number> {
  return LABOR_CATEGORIES.reduce(
    (acc, l) => ({ ...acc, [l]: 0 }),
    {} as Record<LaborCategory, number>,
  )
}

/** Total de cada actividad por lote (los 31 lotes). */
export function totalsByLot(
  records: LaborRecord[],
  period: LaborPeriod = 'todo',
  now = new Date(),
): LotTotals[] {
  const filtered = filterLaborsByPeriod(records, period, now)
  return LOTS_31.map((lot) => {
    const rows = filtered.filter((r) => r.loteId === lot.id)
    const porActividad = emptyLotPorActividad()
    rows.forEach((r) => { porActividad[r.labor] = (porActividad[r.labor] ?? 0) + 1 })
    return {
      loteId: lot.id,
      loteName: lot.name,
      total: rows.length,
      obreros: rows.reduce((s, r) => s + (r.obreros ?? 0), 0),
      jornales: rows.reduce((s, r) => s + (r.jornales ?? 0), 0),
      porActividad,
    }
  })
}

/** Mano de obra total (obreros + jornales) por periodo. */
export function totalManoObra(
  records: LaborRecord[],
  period: LaborPeriod = 'todo',
  now = new Date(),
): { obreros: number; jornales: number } {
  const filtered = filterLaborsByPeriod(records, period, now)
  return {
    obreros: filtered.reduce((s, r) => s + (r.obreros ?? 0), 0),
    jornales: filtered.reduce((s, r) => s + (r.jornales ?? 0), 0),
  }
}

/* ==================== Renovación ==================== */

export type RenovationStepTotals = {
  id: string
  label: string
  weight: number
  count: number                 // registros de ese paso
  lotes: number                 // lotes donde se hizo
  obreros: number
  jornales: number
  porLote: Record<string, number> // loteId -> nº de veces
}

/** Total por paso de renovación, y por lote. */
export function renovationTotals(
  records: LaborRecord[],
  period: LaborPeriod = 'todo',
  now = new Date(),
): RenovationStepTotals[] {
  const filtered = filterLaborsByPeriod(records, period, now).filter((r) => r.labor === 'renovacion')
  return RENOVATION_LABORS.map((step) => {
    const rows = filtered.filter((r) => r.renovationStepId === step.id)
    const porLote: Record<string, number> = {}
    rows.forEach((r) => { porLote[r.loteId] = (porLote[r.loteId] ?? 0) + 1 })
    return {
      id: step.id,
      label: step.label,
      weight: step.weight,
      count: rows.length,
      lotes: Object.keys(porLote).length,
      obreros: rows.reduce((s, r) => s + (r.obreros ?? 0), 0),
      jornales: rows.reduce((s, r) => s + (r.jornales ?? 0), 0),
      porLote,
    }
  })
}

/* ==================== Exportación ==================== */

/** CSV de registros (para semanal/mensual/fin de año). */
export function laborsToCSV(records: LaborRecord[]): string {
  const headers = [
    'id', 'date', 'loteId', 'loteName', 'labor', 'activity', 'renovationStepId',
    'product', 'quantity', 'unit', 'dose', 'doseUnit', 'hectares', 'obreros', 'jornales', 'notes',
  ]
  const esc = (v: unknown) => {
    const s = v == null ? '' : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const lines = records.map((r) =>
    [
      r.id, r.date, r.loteId, r.loteName ?? lotName(r.loteId), LABOR_LABELS[r.labor], r.activity ?? '',
      r.renovationStepId ?? '', r.product ?? '', r.quantity ?? '', r.unit ?? '', r.dose ?? '', r.doseUnit ?? '',
      r.hectares ?? '', r.obreros ?? '', r.jornales ?? '', r.notes ?? '',
    ].map(esc).join(','),
  )
  return [headers.join(','), ...lines].join('\n')
}

export type { RenovationStep }
