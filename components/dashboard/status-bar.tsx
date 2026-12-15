'use client'

import { useSyncExternalStore } from 'react'
import { ChartColumn, CircleCheck, CloudSun, Flame, Sprout, WifiOff } from 'lucide-react'
import { useLabores } from '@/lib/labores-store'

const subscribe = (cb: () => void) => {
  window.addEventListener('online', cb)
  window.addEventListener('offline', cb)
  return () => {
    window.removeEventListener('online', cb)
    window.removeEventListener('offline', cb)
  }
}

/** Estado de conexión real (navigator.onLine). No implica Supabase. */
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true)
}

export type StatusBarProps = {
  productividad?: string
  produccionQq?: number
  tempC?: number
  clima?: string
}

export function StatusBar({
  productividad = '+32%',
  produccionQq = 125,
  tempC = 24,
  clima = 'Soleado',
}: StatusBarProps) {
  const online = useOnlineStatus()
  const { syncStatus } = useLabores()
  const label = !online
    ? 'Sin conexión'
    : syncStatus === 'connected'
      ? 'Sincronizado en tiempo real'
      : syncStatus === 'connecting'
        ? 'Conectando con Supabase'
        : syncStatus === 'error'
          ? 'Error de sincronización'
          : 'Solo en este dispositivo'
  const hasError = !online || syncStatus === 'error'
  const isReady = online && (syncStatus === 'connected' || syncStatus === 'local')

  return (
    <footer className="glass flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm sm:text-base">
        <p className="flex items-center gap-2">
          <ChartColumn className="size-6 text-gold" aria-hidden="true" />
          Productividad <strong className="font-semibold text-leaf">{productividad}</strong>
        </p>
        <p className="flex items-center gap-2">
          <Sprout className="size-6 text-leaf" aria-hidden="true" />
          Producción Estimada <strong className="font-semibold">{produccionQq} qq</strong>
        </p>
        <p className="flex items-center gap-2">
          <CloudSun className="size-6 text-gold" aria-hidden="true" />
          <strong className="font-semibold">{tempC}°C</strong> {clima}
        </p>
      </div>

      <p
        role="status"
        className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm ${
          hasError ? 'border-danger/60 bg-danger/10' : isReady ? 'border-leaf/60 bg-leaf/10' : 'border-gold/60 bg-gold/10'
        }`}
      >
        {!hasError ? (
          <CircleCheck className={`size-5 ${isReady ? 'fill-leaf text-black' : 'text-gold'}`} aria-hidden="true" />
        ) : (
          <WifiOff className="size-5 text-danger" aria-hidden="true" />
        )}
        {label}
        <span className="relative flex size-2.5" aria-hidden="true">
          {isReady && <span className="absolute inline-flex size-full animate-ping rounded-full bg-leaf opacity-75" />}
          <span className={`relative inline-flex size-2.5 rounded-full ${hasError ? 'bg-danger' : isReady ? 'bg-leaf' : 'bg-gold'}`} />
        </span>
        <Flame className="size-5 fill-amber-400 text-orange-500" aria-hidden="true" />
      </p>
    </footer>
  )
}