'use client'

import { useState } from 'react'
import { Construction } from 'lucide-react'
import { KpiCards } from './kpi-cards'
import { LaboresChart } from './labores-chart'
import { LotsMap } from './lots-map'
import { NAV_ITEMS, SidebarNav, type ViewId } from './sidebar-nav'
import { RecentActivities } from './recent-activities'
import { RenovationPlan } from './renovation-plan'
import { StatusBar } from './status-bar'
import { TopHeader } from './top-header'
import { InsumosView } from './insumos-view'
import { PersonalView } from './personal-view'
import { ConfiguracionView } from './configuracion-view'
import { AyudaView } from './ayuda-view'
import { LotesView } from './lotes-view'
import { RegistroLaboresView } from './registro-labores-view'
import { ReportesView } from './reportes-view'
import { LaboresProvider } from '@/lib/labores-store'

function HomeView() {
  return (
    <>
      <KpiCards />
      <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
        <LaboresChart />
        <LotsMap />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
        <RecentActivities />
        <RenovationPlan />
      </div>
    </>
  )
}

function PlaceholderView({ title }: { title: string }) {
  return (
    <section className="glass grid min-h-80 place-items-center p-8 text-center">
      <div>
        <Construction className="mx-auto size-12 text-gold" aria-hidden="true" />
        <h2 className="mt-3 font-display text-2xl font-medium">{title}</h2>
        <p className="mt-1 text-foreground/75">Este módulo estará disponible próximamente.</p>
      </div>
    </section>
  )
}

function renderView(view: ViewId) {
  switch (view) {
    case 'inicio':
      return <HomeView />
    case 'lotes':
      return <LotesView />
    case 'labores':
      return <RegistroLaboresView />
    case 'renovacion':
      return <RenovationPlan />
    case 'insumos':
      return <InsumosView />
    case 'personal':
      return <PersonalView />
    case 'reportes':
      return <ReportesView />
    case 'configuracion':
      return <ConfiguracionView />
    case 'ayuda':
      return <AyudaView />
    default:
      return <PlaceholderView title={NAV_ITEMS.find((i) => i.id === view)?.label ?? ''} />
  }
}

export function DashboardShell({
  userEmail,
  onSignOut,
  authError,
}: {
  userEmail?: string
  onSignOut?: () => void
  authError?: string | null
}) {
  const [view, setView] = useState<ViewId>('inicio')
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <LaboresProvider>
      <div className="relative mx-auto flex min-h-dvh max-w-[1600px] flex-col gap-4 p-4">
        <TopHeader onOpenMenu={() => setMenuOpen(true)} userEmail={userEmail} onSignOut={onSignOut} />
        {authError && <p role="alert" className="glass px-4 py-2 text-sm text-danger">{authError}</p>}
        <div className="grid flex-1 gap-4 lg:grid-cols-[15rem_1fr]">
          <SidebarNav active={view} onSelect={setView} open={menuOpen} onClose={() => setMenuOpen(false)} />
          <main className="flex min-w-0 flex-col gap-4">{renderView(view)}</main>
        </div>
        <StatusBar />
      </div>
    </LaboresProvider>
  )
}