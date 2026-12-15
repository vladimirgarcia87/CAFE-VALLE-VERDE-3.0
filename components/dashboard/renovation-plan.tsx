'use client'

import { useEffect, useState } from 'react'
import { BadgeCheck, Circle, CircleCheck, CircleDot } from 'lucide-react'
import { IN_PROGRESS_FACTOR, RENOVATION_STEPS, type StepState } from '@/lib/farm-data'

const NEXT_STATE: Record<StepState, StepState> = {
  pendiente: 'en-progreso',
  'en-progreso': 'completado',
  completado: 'pendiente',
}

const STATE_LABEL: Record<StepState, string> = {
  pendiente: 'Pendiente',
  'en-progreso': 'En progreso',
  completado: 'Completado',
}

export function RenovationPlan() {
  const [steps, setSteps] = useState(RENOVATION_STEPS)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('cvv.renovationSteps')
      if (raw) setSteps(JSON.parse(raw))
    } catch {}
  }, [])

  const percent = Math.round(
    steps.reduce(
      (s, step) =>
        s + (step.state === 'completado' ? step.weight : step.state === 'en-progreso' ? step.weight * IN_PROGRESS_FACTOR : 0),
      0,
    ),
  )

  const radius = 52
  const circumference = 2 * Math.PI * radius

  const toggle = (id: string) =>
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, state: NEXT_STATE[s.state] } : s)))

  return (
    <section className="glass flex h-full flex-col" aria-labelledby="renovation-title">
      <header className="flex items-center gap-2 border-b border-border px-5 py-3">
        <BadgeCheck className="size-5 text-gold" aria-hidden="true" />
        <h2 id="renovation-title" className="font-display text-lg font-medium">
          Avance del Plan de Renovación
        </h2>
      </header>

      <div className="flex flex-1 flex-col items-center gap-4 p-4 sm:flex-row sm:gap-6">
        <div className="relative size-36 shrink-0" role="img" aria-label={`Avance ${percent}%`}>
          <svg viewBox="0 0 128 128" className="size-full -rotate-90">
            <defs>
              <linearGradient id="progress-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="oklch(0.75 0.14 190)" />
                <stop offset="100%" stopColor="oklch(0.78 0.23 140)" />
              </linearGradient>
            </defs>
            <circle cx="64" cy="64" r={radius} fill="none" stroke="oklch(1 0 0 / 0.1)" strokeWidth="12" />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="url(#progress-gradient)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - percent / 100)}
              className="drop-shadow-[0_0_8px_oklch(0.78_0.23_140/0.6)] transition-[stroke-dashoffset] duration-700 ease-out"
            />
          </svg>
          <span className="absolute inset-0 grid place-items-center font-display text-4xl font-semibold tabular-nums">
            {percent}%
          </span>
        </div>

        <ul className="w-full flex-1 border-border sm:border-l sm:pl-5">
          {steps.map((step) => (
            <li key={step.id}>
              <button
                type="button"
                onClick={() => toggle(step.id)}
                className="flex w-full items-center gap-2 rounded-md px-1.5 py-0.5 text-left text-sm transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-ring outline-none"
                aria-label={`${step.label}: ${STATE_LABEL[step.state]}. Cambiar estado`}
              >
                {step.state === 'completado' && <CircleCheck className="size-4.5 shrink-0 fill-leaf text-black" aria-hidden="true" />}
                {step.state === 'en-progreso' && <CircleDot className="size-4.5 shrink-0 fill-warn text-black" aria-hidden="true" />}
                {step.state === 'pendiente' && <Circle className="size-4.5 shrink-0 text-foreground/60" aria-hidden="true" />}
                <span className={step.state === 'pendiente' ? 'text-foreground/75' : ''}>{step.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
