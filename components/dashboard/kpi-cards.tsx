import { HardHat, Package, Sprout, Bean } from 'lucide-react'

const KPIS = [
  { value: '31', label: 'Lotes', icon: Bean, tint: 'from-amber-700/70 to-amber-950/70 text-amber-200' },
  { value: '245.5', label: 'Hectáreas', icon: Sprout, tint: 'from-lime-500/60 to-green-900/70 text-lime-100' },
  { value: '128', label: 'Jornales (Mes)', icon: HardHat, tint: 'from-yellow-500/60 to-blue-900/70 text-yellow-100' },
  { value: '98%', label: 'Avance Renovación', icon: Package, tint: 'from-orange-300/50 to-amber-900/70 text-orange-100' },
]

export function KpiCards() {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4" aria-label="Indicadores clave">
      {KPIS.map(({ value, label, icon: Icon, tint }) => (
        <li key={label} className="glass flex items-center gap-4 px-4 py-4 transition-transform hover:-translate-y-0.5">
          <span
            className={`grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br shadow-lg sm:size-16 ${tint}`}
            aria-hidden="true"
          >
            <Icon className="size-8 sm:size-9" strokeWidth={1.6} />
          </span>
          <div className="min-w-0">
            <p className="font-display text-3xl font-semibold leading-none tabular-nums sm:text-4xl">{value}</p>
            <p className="mt-1 truncate text-sm text-foreground/90 sm:text-base">{label}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
