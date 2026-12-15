'use client'

import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-3xl',
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  maxWidth?: string
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className={`glass max-h-[90vh] w-full ${maxWidth} overflow-y-auto p-5`}>
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
          <h3 className="font-display text-lg font-medium">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded p-1 hover:bg-white/10"><X className="size-5" aria-hidden="true" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}