'use client'

import { ChartColumn, CircleHelp, ClipboardList, House, Map, Package, Settings, Sprout, Users, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export const NAV_ITEMS = [
  { id: 'inicio', label: 'Inicio', icon: House },
  { id: 'lotes', label: 'Lotes (31)', icon: Map },
  { id: 'labores', label: 'Registro de Labores', icon: ClipboardList },
  { id: 'renovacion', label: 'Renovación de Cafetales', icon: Sprout },
  { id: 'insumos', label: 'Insumos y Productos', icon: Package },
  { id: 'personal', label: 'Personal', icon: Users },
  { id: 'reportes', label: 'Reportes y Estadísticas', icon: ChartColumn },
  { id: 'configuracion', label: 'Configuración', icon: Settings },
  { id: 'ayuda', label: 'Ayuda', icon: CircleHelp },
] as const

export type ViewId = (typeof NAV_ITEMS)[number]['id']

type Props = {
  active: ViewId
  onSelect: (id: ViewId) => void
  open: boolean
  onClose: () => void
}

export function SidebarNav({ active, onSelect, open, onClose }: Props) {
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <nav
        aria-label="Menú principal"
        className={cn(
          'glass fixed inset-y-4 left-4 z-50 flex w-64 flex-col p-3 transition-transform lg:static lg:inset-auto lg:z-auto lg:w-auto lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-[120%]',
        )}
      >
        <button
          type="button"
          onClick={onClose}
          className="mb-2 self-end rounded-lg p-1.5 hover:bg-white/10 lg:hidden"
          aria-label="Cerrar menú"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
        <ul className="flex flex-col gap-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = id === active
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(id)
                    onClose()
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isActive
                      ? 'bg-gradient-to-r from-green-500 to-green-700 font-semibold text-white shadow-[0_0_20px_oklch(0.72_0.21_145/0.55)]'
                      : 'hover:bg-white/10',
                  )}
                >
                  <Icon className={cn('size-6 shrink-0', isActive ? 'text-white' : 'text-gold')} aria-hidden="true" />
                  {label}
                </button>
              </li>
            )
          })}
        </ul>
        <p className="mt-auto pt-6 text-center font-serif text-xl italic text-white/90">{'“Café de Calidad”'}</p>
      </nav>
    </>
  )
}
