export type Period = 'semana' | 'mes' | 'trimestre'

export type Labor = {
  key: string
  label: string
  color: string
  values: Record<Period, number>
}

export const LABORES: Labor[] = [
  { key: 'arvenses', label: 'Control de Arvenses', color: 'var(--chart-1)', values: { semana: 22, mes: 85, trimestre: 241 } },
  { key: 'fertilizacion', label: 'Fertilización', color: 'var(--chart-2)', values: { semana: 14, mes: 62, trimestre: 170 } },
  { key: 'plagas', label: 'Control de Plagas', color: 'var(--chart-3)', values: { semana: 11, mes: 48, trimestre: 139 } },
  { key: 'fungicidas', label: 'Aplicación de Fungicidas', color: 'var(--chart-4)', values: { semana: 9, mes: 40, trimestre: 118 } },
  { key: 'deschuponado', label: 'Deschuponado', color: 'var(--chart-5)', values: { semana: 8, mes: 35, trimestre: 96 } },
  { key: 'otras', label: 'Otras Labores', color: 'var(--chart-6)', values: { semana: 6, mes: 28, trimestre: 81 } },
]

export const PERIOD_LABELS: Record<Period, string> = {
  semana: 'Última Semana',
  mes: 'Último Mes',
  trimestre: 'Último Trimestre',
}

export type LotStatus = 'bueno' | 'atencion' | 'critico'

export const STATUS_META: Record<LotStatus, { label: string; color: string }> = {
  bueno: { label: 'En Buen Estado', color: 'var(--leaf)' },
  atencion: { label: 'En Atención', color: 'var(--warn)' },
  critico: { label: 'Crítico', color: 'var(--danger)' },
}

export type Activity = {
  id: number
  date: string
  time: string
  labor: string
  lot: string
  by: string
}

export const ACTIVITIES: Activity[] = [
  { id: 1, date: '26/04/2025', time: '08:20 AM', labor: 'Control de Arvenses', lot: 'Lote 12', by: 'Juan Pérez' },
  { id: 2, date: '26/04/2025', time: '07:50 AM', labor: 'Fertilización', lot: 'Lote 08', by: 'María López' },
  { id: 3, date: '26/04/2025', time: '07:30 AM', labor: 'Aplicación de Fungicida', lot: 'Lote 15', by: 'Carlos Ramírez' },
  { id: 4, date: '25/04/2025', time: '04:10 PM', labor: 'Deschuponado', lot: 'Lote 03', by: 'Ana Gutiérrez' },
  { id: 5, date: '25/04/2025', time: '02:45 PM', labor: 'Control de Plagas', lot: 'Lote 21', by: 'Pedro Martínez' },
  { id: 6, date: '25/04/2025', time: '10:15 AM', labor: 'Fertilización', lot: 'Lote 27', by: 'María López' },
]

export type StepState = 'pendiente' | 'en-progreso' | 'completado'

export type RenovationStep = {
  id: string
  label: string
  weight: number
  state: StepState
}

export const RENOVATION_STEPS: RenovationStep[] = [
  { id: 'arvenses', label: 'Control de Arvenses', weight: 15, state: 'completado' },
  { id: 'derramado', label: 'Derramado de Planta', weight: 15, state: 'completado' },
  { id: 'destronconado', label: 'Destronconado', weight: 15, state: 'completado' },
  { id: 'trazado', label: 'Trazado', weight: 15, state: 'completado' },
  { id: 'hoyos', label: 'Apertura de Hoyos', weight: 20, state: 'en-progreso' },
  { id: 'siembra', label: 'Siembra', weight: 10, state: 'pendiente' },
  { id: 'encalado', label: 'Encalado', weight: 10, state: 'pendiente' },
]

export const IN_PROGRESS_FACTOR = 0.6

/* ==================== Funciones y datos adicionales ==================== */

/** Total de labores registradas en un periodo. */
export function laborTotal(period: Period): number {
  return LABORES.reduce((sum, labor) => sum + labor.values[period], 0)
}

/** Valor máximo de una labor en un periodo (para escalar gráficos). */
export function laborMax(period: Period): number {
  return Math.max(0, ...LABORES.map((labor) => labor.values[period]))
}

export type LotCounts = Record<LotStatus, number>

/** Cuenta lotes por estado. */
export function lotCounts(lots: { status: LotStatus }[]): LotCounts {
  return lots.reduce<LotCounts>(
    (acc, lot) => ({ ...acc, [lot.status]: acc[lot.status] + 1 }),
    { bueno: 0, atencion: 0, critico: 0 },
  )
}

/** Avance del plan de renovación (0-100) ponderado por peso. */
export function renovationProgress(steps: RenovationStep[] = RENOVATION_STEPS): number {
  const totalWeight = steps.reduce((sum, step) => sum + step.weight, 0)
  if (totalWeight === 0) return 0
  const done = steps.reduce((sum, step) => {
    if (step.state === 'completado') return sum + step.weight
    if (step.state === 'en-progreso') return sum + step.weight * IN_PROGRESS_FACTOR
    return sum
  }, 0)
  return Math.round((done / totalWeight) * 100)
}

/* ==================== Insumos y Productos ==================== */

export type InsumoCategoria = 'fertilizante' | 'fungicida' | 'herbicida' | 'insecticida' | 'herramienta' | 'otro'

export type Insumo = {
  id: string
  name: string
  category: InsumoCategoria
  stock: number
  unit: string
  minStock: number
  costPerUnit: number
  supplier?: string
}

export const INSUMOS: Insumo[] = [
  { id: 'i1', name: 'Urea', category: 'fertilizante', stock: 120, unit: 'kg', minStock: 50, costPerUnit: 1.2, supplier: 'AgroSumin' },
  { id: 'i2', name: 'Fosfato diamónico', category: 'fertilizante', stock: 80, unit: 'kg', minStock: 40, costPerUnit: 1.5, supplier: 'AgroSumin' },
  { id: 'i3', name: 'Mancozeb', category: 'fungicida', stock: 45, unit: 'L', minStock: 20, costPerUnit: 3.8, supplier: 'CaféQuim' },
  { id: 'i4', name: 'Glifosato', category: 'herbicida', stock: 60, unit: 'L', minStock: 25, costPerUnit: 4.2, supplier: 'CaféQuim' },
  { id: 'i5', name: 'Caldo sulfocálcico', category: 'fungicida', stock: 30, unit: 'L', minStock: 10, costPerUnit: 2.5 },
  { id: 'i6', name: 'Motosierra', category: 'herramienta', stock: 3, unit: 'unidad', minStock: 1, costPerUnit: 250 },
  { id: 'i7', name: 'Guantes', category: 'herramienta', stock: 24, unit: 'unidad', minStock: 6, costPerUnit: 4.5 },
  { id: 'i8', name: 'Carbonato de calcio', category: 'otro', stock: 100, unit: 'kg', minStock: 30, costPerUnit: 0.9, supplier: 'CalMiner' },
]

export type MovimientoInsumoTipo = 'entrada' | 'salida'

export type MovimientoInsumo = {
  id: number
  insumoId: string
  type: MovimientoInsumoTipo
  quantity: number
  date: string
  note?: string
}

export const MOVIMIENTOS_INSUMO: MovimientoInsumo[] = [
  { id: 1, insumoId: 'i1', type: 'entrada', quantity: 50, date: '2025-04-20', note: 'Compra' },
  { id: 2, insumoId: 'i1', type: 'salida', quantity: 12, date: '2025-04-25', note: 'Fertilización Lote 12' },
  { id: 3, insumoId: 'i3', type: 'salida', quantity: 5, date: '2025-04-26', note: 'Control fungoso' },
  { id: 4, insumoId: 'i4', type: 'entrada', quantity: 20, date: '2025-04-22', note: 'Compra' },
]

/** Valor total del inventario. */
export function insumosValorTotal(insumos: Insumo[] = INSUMOS): number {
  return insumos.reduce((sum, i) => sum + i.stock * i.costPerUnit, 0)
}

/** Insumos por debajo del stock mínimo. */
export function insumosBajoStock(insumos: Insumo[] = INSUMOS): Insumo[] {
  return insumos.filter((i) => i.stock <= i.minStock)
}

/* ==================== Personal ==================== */

export type Worker = {
  id: string
  name: string
  role: string
  jornalesMes: number
  tarifaDiaria: number
  active: boolean
  telefono?: string
}

export const PERSONAL: Worker[] = [
  { id: 'w1', name: 'Juan Pérez', role: 'Jornalero', jornalesMes: 24, tarifaDiaria: 45, active: true, telefono: '3001112233' },
  { id: 'w2', name: 'María López', role: 'Jornalera', jornalesMes: 22, tarifaDiaria: 45, active: true, telefono: '3004445566' },
  { id: 'w3', name: 'Carlos Ramírez', role: 'Operario de aplicación', jornalesMes: 20, tarifaDiaria: 50, active: true },
  { id: 'w4', name: 'Ana Gutiérrez', role: 'Jornalera', jornalesMes: 18, tarifaDiaria: 45, active: true },
  { id: 'w5', name: 'Pedro Martínez', role: 'Supervisor', jornalesMes: 22, tarifaDiaria: 60, active: true },
  { id: 'w6', name: 'Ing. Carlos Gómez', role: 'Administrador', jornalesMes: 22, tarifaDiaria: 90, active: true },
]

/** Nómina estimada del mes (jornales × tarifa). */
export function payrollEstimate(workers: Worker[] = PERSONAL): number {
  return workers.filter((w) => w.active).reduce((sum, w) => sum + w.jornalesMes * w.tarifaDiaria, 0)
}

/** Total de jornales del mes. */
export function totalJornales(workers: Worker[] = PERSONAL): number {
  return workers.filter((w) => w.active).reduce((sum, w) => sum + w.jornalesMes, 0)
}

/* ==================== Configuración de finca ==================== */

export type FarmSettings = {
  farmName: string
  slogan: string
  managerName: string
  managerRole: string
  totalHectares: number
  totalLots: number
  estimatedProductionQq: number
  weatherText: string
  weatherTempC: number
  currency: string
  locale: string
}

export const DEFAULT_SETTINGS: FarmSettings = {
  farmName: 'CAFÉ VALLE VERDE',
  slogan: 'Cultivando Calidad, Cosechando Futuro',
  managerName: 'Ing. Carlos Gómez',
  managerRole: 'Administrador',
  totalHectares: 245.5,
  totalLots: 31,
  estimatedProductionQq: 125,
  weatherText: 'Soleado',
  weatherTempC: 24,
  currency: 'COP',
  locale: 'es-CO',
}
