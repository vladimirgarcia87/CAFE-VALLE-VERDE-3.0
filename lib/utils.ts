import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Limita un número entre min y max. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Formatea número según locale (por defecto español Colombia). */
export function formatNumber(value: number, locale = 'es-CO', options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(locale, options).format(value)
}

/** Formatea como moneda (por defecto COP). */
export function formatCurrency(value: number, currency = 'COP', locale = 'es-CO'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(value)
}

/** Formatea porcentaje 0-100. */
export function formatPercent(value: number, locale = 'es-CO'): string {
  return `${formatNumber(value, locale, { maximumFractionDigits: 1 })}%`
}

/** Formatea fecha ISO/string a día-mes-año. */
export function formatDate(value: string | Date, locale = 'es-CO'): string {
  const d = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' })
}

/** Capitaliza primera letra. */
export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
