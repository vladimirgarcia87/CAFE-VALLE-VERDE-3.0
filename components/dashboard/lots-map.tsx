'use client'

import { useMemo, useState } from 'react'
import { MapPinned, Navigation, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { STATUS_META, type LotStatus } from '@/lib/farm-data'
import type { Lot } from '@/lib/labores'

const COLS = 8
const ROWS = 5
const EXCLUDED = new Set(['0-0', '1-0', '7-0', '0-4', '1-4', '6-4', '7-4', '7-3', '0-3'])
const ATTENTION = new Set([2, 5, 9, 14, 22])
const CRITICAL = new Set([17, 28])
const VARIETIES = ['Castillo', 'Caturra', 'Cenicafé 1', 'Colombia']

type MapLot = {
  id: string
  num: number
  name?: string
  points: string
  cx: number
  cy: number
  status: LotStatus
  hectares: number
  variety: string
  age: number
}

const seeded = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

function geometry(index: number) {
  const COLS_ = COLS
  const cellW = 360 / COLS_
  const cellH = 220 / ROWS
  const r = Math.floor(index / COLS_)
  const c = index % COLS_
  const vertex = (cc: number, rr: number) => {
    const edge = cc === 0 || rr === 0 || cc === COLS_ || rr === ROWS
    const j = edge ? 3 : 9
    return [20 + cc * cellW + (seeded(cc * 31 + rr * 7) - 0.5) * j, 20 + rr * cellH + (seeded(cc * 13 + rr * 17 + 3) - 0.5) * j]
  }
  const corners = [vertex(c, r), vertex(c + 1, r), vertex(c + 1, r + 1), vertex(c, r + 1)]
  return {
    points: corners.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '),
    cx: Math.round((corners.reduce((s, [x]) => s + x, 0) / 4) * 10) / 10,
    cy: Math.round((corners.reduce((s, [, y]) => s + y, 0) / 4) * 10) / 10,
  }
}

/** Genera 31 lotes sintéticos (cuando no hay datos editables). */
function buildSynthetic(): MapLot[] {
  const lots: MapLot[] = []
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (EXCLUDED.has(`${c}-${r}`)) continue
      const id = lots.length + 1
      const geo = geometry(lots.length)
      const status: LotStatus = CRITICAL.has(id) ? 'critico' : ATTENTION.has(id) ? 'atencion' : 'bueno'
      lots.push({
        id: String(id), num: id, ...geo, status,
        hectares: Math.round((5.5 + seeded(id * 5) * 5) * 10) / 10,
        variety: VARIETIES[id % VARIETIES.length],
        age: 2 + Math.floor(seeded(id * 9) * 8),
      })
    }
  }
  return lots
}

function fromEditable(lots: Lot[], synthetic: MapLot[]): MapLot[] {
  return lots.map((l, i) => {
    const synth = synthetic[i % synthetic.length] ?? synthetic[0]
    return {
      id: l.id,
      num: i + 1,
      name: l.name,
      points: synth.points,
      cx: synth.cx,
      cy: synth.cy,
      status: (l.status as LotStatus) ?? 'bueno',
      hectares: l.hectares ?? synth.hectares,
      variety: l.variedad ?? synth.variety,
      age: l.edad ?? synth.age,
    }
  })
}

const FILL: Record<LotStatus, string> = {
  bueno: 'oklch(0.62 0.2 145 / 0.55)',
  atencion: 'oklch(0.85 0.17 90 / 0.75)',
  critico: 'oklch(0.63 0.24 27 / 0.8)',
}

export function LotsMap({ lots, onSelectLot }: { lots?: Lot[]; onSelectLot?: (id: string) => void }) {
  const synthetic = useMemo(buildSynthetic, [])
  const data = useMemo(() => (lots && lots.length ? fromEditable(lots, synthetic) : synthetic), [lots, synthetic])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [filter, setFilter] = useState<LotStatus | null>(null)
  const selected = data.find((l) => l.id === selectedId) ?? null

  const counts = data.reduce<Record<LotStatus, number>>(
    (acc, l) => ({ ...acc, [l.status]: acc[l.status] + 1 }),
    { bueno: 0, atencion: 0, critico: 0 },
  )

  return (
    <section className="glass flex h-full flex-col overflow-hidden" aria-labelledby="lots-title">
      <header className="flex items-center justify-between border-b border-border px-5 py-3">
        <h2 id="lots-title" className="flex items-center gap-2 font-display text-lg font-medium">
          <MapPinned className="size-5 text-leaf" aria-hidden="true" />
          Estado de los {data.length} Lotes
        </h2>
        <span className="flex flex-col items-center text-[10px] font-semibold text-foreground/80" aria-label="Norte">N<Navigation className="size-4 fill-current" aria-hidden="true" /></span>
      </header>

      <div className="relative min-h-64 flex-1">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(/images/farm-aerial.png)' }} aria-hidden="true" />
        <div className="absolute inset-0 bg-black/25" aria-hidden="true" />

        <svg viewBox="0 0 400 260" className="relative h-full w-full pr-0 sm:pr-32" role="group" aria-label="Mapa interactivo de lotes" preserveAspectRatio="xMidYMid meet">
          {data.map((lot) => {
            const dimmed = filter !== null && filter !== lot.status
            const isSelected = lot.id === selectedId
            return (
              <g key={lot.id} role="button" tabIndex={0} aria-label={`Lote ${lot.name ?? lot.num}: ${STATUS_META[lot.status].label}`} aria-pressed={isSelected}
                className="cursor-pointer outline-none [&:focus-visible>polygon]:stroke-white [&:focus-visible>polygon]:stroke-[3]"
                onClick={() => { const next = isSelected ? null : lot.id; setSelectedId(next); if (next) onSelectLot?.(next) }}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedId(isSelected ? null : lot.id) } }}>
                <polygon points={lot.points} fill={FILL[lot.status]} stroke={isSelected ? 'white' : 'oklch(1 0 0 / 0.75)'} strokeWidth={isSelected ? 3 : 1.2} className="transition-all duration-200 hover:brightness-125" style={{ opacity: dimmed ? 0.2 : 1 }} />
                <text x={lot.cx} y={lot.cy + 4} textAnchor="middle" className="pointer-events-none fill-white font-display text-[11px] font-semibold" style={{ opacity: dimmed ? 0.3 : 0.95, paintOrder: 'stroke', stroke: 'rgb(0 0 0 / 0.5)', strokeWidth: 2 }}>{lot.num}</text>
              </g>
            )
          })}
        </svg>

        <ul className="absolute right-3 top-3 flex flex-col gap-1 rounded-xl border border-border bg-black/55 p-2 backdrop-blur-md">
          {(Object.keys(STATUS_META) as LotStatus[]).map((status) => (
            <li key={status}>
              <button type="button" onClick={() => setFilter(filter === status ? null : status)} aria-pressed={filter === status} className={cn('flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-xs leading-tight transition-colors hover:bg-white/10', filter === status && 'bg-white/15')}>
                <span className="size-3.5 shrink-0 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: STATUS_META[status].color, color: STATUS_META[status].color }} aria-hidden="true" />
                <span>{STATUS_META[status].label}<span className="block text-foreground/70">({counts[status]})</span></span>
              </button>
            </li>
          ))}
        </ul>

        {selected && (
          <div className="absolute bottom-3 left-3 w-56 rounded-xl border border-border bg-black/70 p-3 text-sm backdrop-blur-md" role="status">
            <div className="flex items-center justify-between">
              <p className="font-display text-base font-semibold">{selected.name ?? `Lote ${selected.num}`}</p>
              <button type="button" onClick={() => setSelectedId(null)} className="rounded p-0.5 hover:bg-white/10" aria-label="Cerrar detalle"><X className="size-4" aria-hidden="true" /></button>
            </div>
            <dl className="mt-1 grid grid-cols-2 gap-x-2 gap-y-0.5 text-xs">
              <dt className="text-foreground/70">Estado</dt><dd style={{ color: STATUS_META[selected.status].color }}>{STATUS_META[selected.status].label}</dd>
              <dt className="text-foreground/70">Área</dt><dd>{selected.hectares} ha</dd>
              <dt className="text-foreground/70">Variedad</dt><dd>{selected.variety}</dd>
              <dt className="text-foreground/70">Edad</dt><dd>{selected.age} años</dd>
            </dl>
          </div>
        )}
      </div>
    </section>
  )
}