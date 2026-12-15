'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { CalendarDays, ChevronDown, Clock, LogOut, Menu, UserRound } from 'lucide-react'

function useNow() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function TopHeader({
  onOpenMenu,
  userEmail,
  onSignOut,
}: {
  onOpenMenu: () => void
  userEmail?: string
  onSignOut?: () => void
}) {
  const now = useNow()
  const [userOpen, setUserOpen] = useState(false)

  const date = now
    ? capitalize(now.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
    : '—'
  const time = now
    ? now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
    : '—'

  return (
    <header className="flex flex-wrap items-center gap-4 lg:flex-nowrap">
      <button
        type="button"
        onClick={onOpenMenu}
        className="glass grid size-11 place-items-center lg:hidden"
        aria-label="Abrir menú"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      <div className="flex items-center gap-3">
        <Image
          src="/images/logo-beans.png"
          alt=""
          width={96}
          height={96}
          priority
          className="size-16 rounded-full object-cover shadow-[0_0_24px_rgb(0_0_0/0.6)] ring-2 ring-gold/40 sm:size-24"
        />
        <div>
          <h1 className="font-display text-3xl font-bold uppercase leading-[0.9] tracking-wide text-gold drop-shadow-[0_2px_6px_rgb(0_0_0/0.7)] sm:text-5xl">
            Café
            <br />
            Valle Verde
            <span className="ml-2 inline-block rounded-full border border-gold/50 bg-black/40 px-2 py-0.5 align-middle font-display text-sm font-semibold tracking-normal text-gold sm:text-base">
              3.0
            </span>
          </h1>
          <p className="mt-1 text-sm text-gold/90 drop-shadow sm:text-lg">Cultivando Calidad, Cosechando Futuro</p>
        </div>
      </div>

      <p className="hidden flex-1 text-center font-serif text-2xl italic text-white drop-shadow-[0_2px_6px_rgb(0_0_0/0.8)] xl:block">
        {'“Tecnología y Naturaleza'}
        <br />
        {'en Perfecta Armonía”'}
      </p>

      <div className="ml-auto flex flex-wrap items-center gap-3">
        <div className="glass hidden flex-col gap-1.5 px-5 py-3 text-sm sm:flex">
          <span className="flex items-center gap-3">
            <CalendarDays className="size-5 text-gold" aria-hidden="true" />
            {date}
          </span>
          <span className="flex items-center gap-3">
            <Clock className="size-5 text-gold" aria-hidden="true" />
            <time className="tabular-nums" aria-live="off">
              {time}
            </time>
          </span>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setUserOpen((v) => !v)}
            aria-expanded={userOpen}
            aria-haspopup="menu"
            className="glass flex items-center gap-3 py-2 pl-2 pr-4 text-left"
          >
            <span className="relative">
              <Image
                src="/images/avatar.png"
                alt="Foto de Ing. Carlos Gómez"
                width={52}
                height={52}
                className="size-12 rounded-full border-2 border-white/70 object-cover"
              />
              <span className="absolute bottom-0 left-0 size-3 rounded-full border-2 border-black bg-leaf" aria-hidden="true" />
            </span>
            <span className="hidden sm:block">
              <span className="block max-w-48 truncate font-display font-semibold">{userEmail ?? 'Ing. Carlos Gómez'}</span>
              <span className="block text-sm text-foreground/75">{userEmail ? 'Sesión activa' : 'Administrador'}</span>
            </span>
            <ChevronDown className={`size-4 transition-transform ${userOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
          {userOpen && (
            <ul role="menu" className="glass absolute right-0 z-30 mt-2 w-48 p-1.5 text-sm">
              <li role="none">
                <button role="menuitem" type="button" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/10">
                  <UserRound className="size-4" aria-hidden="true" /> Mi perfil
                </button>
              </li>
              {onSignOut && (
                <li role="none">
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setUserOpen(false)
                      onSignOut()
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/10"
                  >
                    <LogOut className="size-4" aria-hidden="true" /> Cerrar sesión
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>
      </div>
    </header>
  )
}
