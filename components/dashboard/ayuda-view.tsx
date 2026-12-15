'use client'

import { CircleHelp, BookOpen, Sprout, ClipboardList, ShieldCheck, LifeBuoy } from 'lucide-react'

const FAQ: { q: string; a: string }[] = [
  { q: '¿Cómo registro una labor agrícola?', a: 'Ve a "Registro de Labores", elige lote, actividad, fecha y responsable. La labor actualiza el resumen y las actividades recientes.' },
  { q: '¿Qué significa "Avance de Renovación"?', a: 'Es el porcentaje ponderado del plan de renovación de cafetales. Puedes cambiar el estado de cada etapa en "Renovación de Cafetales".' },
  { q: '¿Cómo leo el mapa de lotes?', a: 'Cada lote se colorea por estado: verde = En Buen Estado, amarillo = En Atención, rojo = Crítico. Haz clic para ver área, variedad y edad.' },
  { q: '¿Dónde veo insumos y stock?', a: 'En "Insumos y Productos". Los productos bajo stock mínimo se marcan como "bajo stock".' },
  { q: '¿Qué es la nómina estimada?', a: 'Jornales del mes × tarifa diaria por trabajador activo. Ver "Personal".' },
  { q: '¿Dónde se guardan los datos?', a: 'Los datos se guardan en localStorage del navegador. Las labores también se envían a Supabase si están configuradas NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; revisa la tabla labor_records, RLS y auth antes de producción.' },
]

const SHORTCUTS = [
  'Ctrl/Cmd + K — buscar (próximamente)',
  'Esc — cerrar menú/módulos',
  'Enter / Espacio — activar lote o etapa enfocada',
  'Tab — navegar con teclado; foco visible',
]

export function AyudaView() {
  return (
    <section className="glass flex flex-col p-5" aria-labelledby="ayuda-title">
      <header className="mb-4 flex items-center gap-2 border-b border-border pb-3">
        <CircleHelp className="size-5 text-leaf" aria-hidden="true" />
        <h2 id="ayuda-title" className="font-display text-lg font-medium">Ayuda</h2>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
            <BookOpen className="size-4 text-leaf" aria-hidden="true" /> Preguntas frecuentes
          </h3>
          <ul className="space-y-3">
            {FAQ.map((item) => (
              <li key={item.q} className="rounded-xl border border-border bg-black/30 p-3">
                <p className="flex items-center gap-2 text-sm font-medium"><LifeBuoy className="size-4 text-gold" aria-hidden="true" />{item.q}</p>
                <p className="mt-1 text-xs text-foreground/70">{item.a}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground/80">
            <ShieldCheck className="size-4 text-leaf" aria-hidden="true" /> Atajos de teclado
          </h3>
          <ul className="space-y-2 text-xs text-foreground/75">
            {SHORTCUTS.map((s) => (
              <li key={s} className="rounded-lg border border-border bg-black/30 px-3 py-2">{s}</li>
            ))}
          </ul>
          <h3 className="mb-2 mt-4 flex items-center gap-2 text-sm font-medium text-foreground/80">
            <Sprout className="size-4 text-leaf" aria-hidden="true" /> CAFÉ VALLE VERDE
          </h3>
          <p className="text-xs text-foreground/70">Cultivando Calidad, Cosechando Futuro.</p>
        </div>
      </div>
    </section>
  )
}