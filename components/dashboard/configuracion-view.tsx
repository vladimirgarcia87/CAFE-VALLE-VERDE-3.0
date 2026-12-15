'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Settings, Save, RotateCcw, Building2, Wallet, ThermometerSun, Database, Download, Upload } from 'lucide-react'
import { DEFAULT_SETTINGS, type FarmSettings } from '@/lib/farm-data'
import { loadSettings, persistSettings } from '@/lib/settings-store'
import { applyBackup, downloadBackup, parseBackup } from '@/lib/backup'
import { formatCurrency, formatNumber } from '@/lib/utils'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-xs text-foreground/70">{label}<div className="mt-1">{children}</div></label>
}

const inputCls = 'w-full rounded-lg border border-border bg-black/40 px-2 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

export function ConfiguracionView() {
  const [s, setS] = useState<FarmSettings>(DEFAULT_SETTINGS)
  const [saved, setSaved] = useState(false)
  const [backupMsg, setBackupMsg] = useState<{ text: string; error?: boolean } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => { setS(loadSettings()) }, [])

  const exportBackup = () => {
    downloadBackup()
    setBackupMsg({ text: 'Respaldo descargado con los datos de este dispositivo.' })
  }

  const importBackup = async (file: File) => {
    try {
      const backup = parseBackup(await file.text())
      const restored = applyBackup(backup)
      setBackupMsg({ text: `Respaldo restaurado: ${restored.join(', ') || 'sin datos'}. Recargando…` })
      window.setTimeout(() => window.location.reload(), 1200)
    } catch (cause) {
      setBackupMsg({ text: cause instanceof Error ? cause.message : 'No se pudo restaurar el respaldo.', error: true })
    }
  }

  const set = <K extends keyof FarmSettings>(k: K, v: FarmSettings[K]) => { setS((p) => ({ ...p, [k]: v })); setSaved(false) }

  const save = () => { persistSettings(s); setSaved(true) }
  const reset = () => { setS(DEFAULT_SETTINGS); persistSettings(DEFAULT_SETTINGS); setSaved(true) }

  const num = (v: string) => { const n = Number(v); return Number.isFinite(n) ? n : 0 }

  return (
    <section className="glass flex flex-col p-5" aria-labelledby="config-title">
      <header className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
        <h2 id="config-title" className="flex items-center gap-2 font-display text-lg font-medium"><Settings className="size-5 text-leaf" />Configuración</h2>
        <div className="flex gap-2">
          <button type="button" onClick={reset} className="flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs hover:bg-white/10"><RotateCcw className="size-3.5" />Restaurar</button>
          <button type="button" onClick={save} className="flex items-center gap-1 rounded-full border border-leaf/40 bg-leaf/10 px-3 py-1 text-xs text-leaf"><Save className="size-3.5" />Guardar</button>
        </div>
      </header>

      {saved && <p className="mb-3 text-xs text-leaf" role="status">Guardado en localStorage.</p>}

      <div className="mb-4">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80"><Building2 className="size-4 text-leaf" />Finca</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Nombre"><input className={inputCls} value={s.farmName} onChange={(e) => set('farmName', e.target.value)} /></Field>
          <Field label="Subtítulo"><input className={inputCls} value={s.slogan} onChange={(e) => set('slogan', e.target.value)} /></Field>
          <Field label="Administrador"><input className={inputCls} value={s.managerName} onChange={(e) => set('managerName', e.target.value)} /></Field>
          <Field label="Cargo administrador"><input className={inputCls} value={s.managerRole} onChange={(e) => set('managerRole', e.target.value)} /></Field>
          <Field label="Superficie total (ha)"><input className={inputCls} inputMode="decimal" value={s.totalHectares} onChange={(e) => set('totalHectares', num(e.target.value))} /></Field>
          <Field label="Lotes totales"><input className={inputCls} inputMode="numeric" value={s.totalLots} onChange={(e) => set('totalLots', num(e.target.value))} /></Field>
          <Field label="Producción estimada (qq)"><input className={inputCls} inputMode="decimal" value={s.estimatedProductionQq} onChange={(e) => set('estimatedProductionQq', num(e.target.value))} /></Field>
        </div>
      </div>

      <div className="mb-4">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80"><Wallet className="size-4 text-leaf" />Regional</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Moneda"><input className={inputCls} value={s.currency} onChange={(e) => set('currency', e.target.value)} /></Field>
          <Field label="Idioma"><input className={inputCls} value={s.locale} onChange={(e) => set('locale', e.target.value)} /></Field>
          <Field label="Clima"><input className={inputCls} value={s.weatherText} onChange={(e) => set('weatherText', e.target.value)} /></Field>
          <Field label="Temperatura (°C)"><input className={inputCls} inputMode="decimal" value={s.weatherTempC} onChange={(e) => set('weatherTempC', num(e.target.value))} /></Field>
        </div>
      </div>

      <div className="mb-4">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80"><Database className="size-4 text-leaf" />Respaldo de datos</h3>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={exportBackup} className="flex items-center gap-1 rounded-full border border-leaf/40 bg-leaf/10 px-3 py-1 text-xs text-leaf hover:bg-leaf/20">
            <Download className="size-3.5" />Exportar respaldo
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs hover:bg-white/10">
            <Upload className="size-3.5" />Importar respaldo
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void importBackup(file)
              event.target.value = ''
            }}
          />
        </div>
        {backupMsg && (
          <p role="status" className={`mt-2 text-xs ${backupMsg.error ? 'text-danger' : 'text-leaf'}`}>{backupMsg.text}</p>
        )}
        <p className="mt-1 text-xs text-foreground/55">Incluye labores, configuración, lotes, insumos, movimientos y personal.</p>
      </div>

      <p className="text-xs text-foreground/55">
        Café Valle Verde 3.0 · guarda en <code>localStorage</code>. Total ha {formatNumber(s.totalHectares)} · producción {formatNumber(s.estimatedProductionQq)} qq · {s.weatherTempC}°C {s.weatherText} · {formatCurrency(0, s.currency)}.
        <ThermometerSun className="mb-0.5 ml-1 inline size-3.5" />
      </p>
    </section>
  )
}