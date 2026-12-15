'use client'

import { useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'

export function AuthGate() {
  const configured = isSupabaseConfigured()
  const [supabase, setSupabase] = useState<ReturnType<typeof getSupabase>>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(!configured)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!configured) return

    let active = true
    let client: ReturnType<typeof getSupabase> = null
    try {
      client = getSupabase()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo conectar con Supabase.')
      setReady(true)
      return () => {
        active = false
      }
    }

    if (!client) {
      setError('La configuración de Supabase está incompleta.')
      setReady(true)
      return () => {
        active = false
      }
    }

    setSupabase(client)
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      setError(null)
      setReady(true)
    })

    client.auth.getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) return
        if (sessionError) setError(sessionError.message)
        else setSession(data.session)
        setReady(true)
      })
      .catch((cause: unknown) => {
        if (!active) return
        setError(cause instanceof Error ? cause.message : 'No se pudo comprobar la sesión.')
        setReady(true)
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [configured])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return

    setPending(true)
    setError(null)
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (signInError) setError(signInError.message)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo iniciar sesión.')
    } finally {
      setPending(false)
    }
  }

  async function signOut() {
    if (!supabase) return
    setError(null)
    try {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) setError(signOutError.message)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo cerrar la sesión.')
    }
  }

  if (!configured) return <DashboardShell />

  if (ready && session) {
    return (
      <DashboardShell
        userEmail={session.user.email}
        onSignOut={signOut}
        authError={error}
      />
    )
  }

  if (!ready) {
    return (
      <div className="glass mx-auto mt-16 w-full max-w-md p-6 text-center" role="status">
        Comprobando sesión…
      </div>
    )
  }

  return (
    <main className="glass mx-auto mt-12 w-full max-w-md p-6 sm:mt-20 sm:p-8">
      <h1 className="font-display text-2xl font-semibold text-gold">Iniciar sesión</h1>
      <p className="mt-2 text-sm text-foreground/75">Ingresa con la cuenta autorizada para acceder al panel.</p>
      <form onSubmit={signIn} className="mt-6 space-y-4">
        <label className="block text-sm text-foreground/80">
          Correo electrónico
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-black/40 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <label className="block text-sm text-foreground/80">
          Contraseña
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-black/40 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button
          type="submit"
          disabled={pending || !supabase}
          className="w-full rounded-lg border border-leaf/40 bg-leaf/10 px-4 py-2 font-medium text-leaf transition hover:bg-leaf/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </main>
  )
}
