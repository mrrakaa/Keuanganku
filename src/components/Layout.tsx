import { useState, type ReactNode } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { DataProvider } from '../lib/data'
import { useExtras } from '../lib/extras'
import BottomNav from './BottomNav'

const PLAN_ITEMS = [
  { tab: 'fire', label: 'Kebebasan Finansial' },
  { tab: 'emergency', label: 'Dana Darurat' },
  { tab: 'house', label: 'Beli Rumah' },
  { tab: 'car', label: 'Beli Mobil' },
  { tab: 'education', label: 'Pendidikan Anak' },
  { tab: 'wedding', label: 'Pernikahan' },
  { tab: 'vacation', label: 'Liburan' },
  { tab: 'retirement', label: 'Pensiun' },
]

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0">
      {children}
    </svg>
  )
}

function SidebarContent({ uid, email, displayName, onNavigate }: { uid: string; email: string; displayName: string; onNavigate?: () => void }) {
  const { reminders } = useExtras(uid)
  const location = useLocation()
  const [plansOpen, setPlansOpen] = useState(true)
  const pendingCount = reminders.filter((r) => !r.done).length
  const activeTab = new URLSearchParams(location.search).get('tab') || 'fire'

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium transition ${
      isActive ? 'bg-[#1E1E22] text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
    }`

  const initials = (displayName || email || 'KU').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="flex h-full flex-col justify-between bg-[#111113] p-3.5">
      <div className="flex-1 space-y-4 overflow-y-auto pr-1">
        <div className="flex items-center justify-between px-1.5 pt-0.5">
          <Link to="/" onClick={onNavigate} className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-900 text-white">
              <Icon><path d="M3 3v18h18" /><path d="M7 16v-4" /><path d="M12 16V8" /><path d="M17 16v-6" /></Icon>
            </div>
            <div>
              <p className="text-[16px] font-bold leading-none tracking-tight text-white">
                keuangan<span className="text-teal-400">ku</span>
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-zinc-500">Pencatatan Pribadi</p>
            </div>
          </Link>
        </div>

        <Link to="/profil" onClick={onNavigate} className="flex items-center justify-between gap-2.5 rounded-xl border border-zinc-800/90 bg-zinc-900/70 px-2.5 py-2 transition hover:border-zinc-700">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-600 text-[11px] font-bold text-white">
              {initials}
            </div>
            <p className="truncate text-[12.5px] font-medium text-zinc-100">{displayName || email}</p>
          </div>
          <span className="text-xs text-zinc-500">▾</span>
        </Link>

        <nav className="space-y-4">
          <div>
            <NavLink to="/" end onClick={onNavigate} className={linkCls}>
              <span className="flex items-center gap-2.5">
                <Icon><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></Icon>
                <span>Dashboard</span>
              </span>
            </NavLink>
          </div>

          <div className="space-y-0.5">
            <p className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-500">Uang</p>
            <NavLink to="/transaksi" onClick={onNavigate} className={linkCls}>
              <span className="flex items-center gap-2.5"><Icon><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z" /><path d="M8 8h8M8 12h8M8 16h5" /></Icon><span>Transaksi</span></span>
            </NavLink>
            <NavLink to="/dompet" onClick={onNavigate} className={linkCls}>
              <span className="flex items-center gap-2.5"><Icon><path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" /><path d="M16 12h5v4h-5a2 2 0 1 1 0-4z" /></Icon><span>Dompet</span></span>
            </NavLink>
            <NavLink to="/budget" onClick={onNavigate} className={linkCls}>
              <span className="flex items-center gap-2.5"><Icon><path d="M12 2H2v10l9.3 9.3a2 2 0 0 0 2.8 0l7.2-7.2a2 2 0 0 0 0-2.8L12 2z" /><circle cx="7.5" cy="7.5" r="1" /></Icon><span>Budget</span></span>
            </NavLink>
            <NavLink to="/berulang" onClick={onNavigate} className={linkCls}>
              <span className="flex items-center gap-2.5"><Icon><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /><circle cx="15" cy="16" r="3" /></Icon><span>Transaksi Berulang</span></span>
            </NavLink>
            <NavLink to="/tag" onClick={onNavigate} className={linkCls}>
              <span className="flex items-center gap-2.5"><Icon><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><path d="M4 22v-7" /></Icon><span>Tag</span></span>
            </NavLink>
          </div>

          <div className="space-y-0.5">
            <p className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-500">Insight</p>
            <NavLink to="/aset" onClick={onNavigate} className={linkCls}>
              <span className="flex items-center gap-2.5"><Icon><path d="M21.2 15.9A10 10 0 1 1 8 2.8" /><path d="M22 12A10 10 0 0 0 12 2v10z" /></Icon><span>Kekayaan Bersih</span></span>
            </NavLink>
            <NavLink to="/skor" onClick={onNavigate} className={linkCls}>
              <span className="flex items-center gap-2.5"><Icon><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></Icon><span>Kesehatan Finansial</span></span>
            </NavLink>
            <NavLink to="/recap" onClick={onNavigate} className={linkCls}>
              <span className="flex items-center gap-2.5"><Icon><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" /></Icon><span>Recap Periode</span></span>
            </NavLink>
          </div>

          <div className="space-y-0.5">
            <p className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-500">Rencana</p>
            <NavLink to="/goals" onClick={onNavigate} className={linkCls}>
              <span className="flex items-center gap-2.5"><Icon><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></Icon><span>Goal</span></span>
            </NavLink>
            <NavLink to="/forecasting" onClick={onNavigate} className={linkCls}>
              <span className="flex items-center gap-2.5"><Icon><path d="m22 7-8.5 8.5-5-5L2 17" /><path d="M16 7h6v6" /></Icon><span>Forecasting</span></span>
              <span className="rounded-md border border-indigo-500/30 bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300">Baru</span>
            </NavLink>

            <button
              type="button"
              onClick={() => setPlansOpen((o) => !o)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13.5px] font-medium text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
            >
              <span className="flex items-center gap-2.5">
                <Icon><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></Icon>
                <span>Rencana Keuangan</span>
              </span>
              <span className={`text-xs text-zinc-500 transition-transform ${plansOpen ? '' : '-rotate-90'}`}>▾</span>
            </button>

            {plansOpen && (
              <div className="space-y-0.5 pl-8">
                {PLAN_ITEMS.map((item) => {
                  const isActive = location.pathname === '/rencana' && activeTab === item.tab
                  return (
                    <Link
                      key={item.tab}
                      to={`/rencana?tab=${item.tab}`}
                      onClick={onNavigate}
                      className={`block rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition ${
                        isActive ? 'bg-[#1B1B1F] text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            )}

            <NavLink to="/pengingat" onClick={onNavigate} className={linkCls}>
              <span className="flex items-center gap-2.5"><Icon><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></Icon><span>Pengingat</span></span>
              {pendingCount > 0 && (
                <span className="rounded-full bg-teal-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-teal-300">{pendingCount}</span>
              )}
            </NavLink>
          </div>
        </nav>
      </div>

      <div className="mt-3 space-y-2 border-t border-zinc-800 pt-3">
        <Link to="/profil" onClick={onNavigate} className="flex items-center justify-between gap-2.5 rounded-xl border border-zinc-800/80 bg-zinc-900/70 px-2.5 py-2 hover:border-zinc-700">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-600 text-[11px] font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-zinc-100">{displayName || 'Akun Saya'}</p>
              <p className="text-[10.5px] font-medium text-teal-400">Firebase · Sinkron</p>
            </div>
          </div>
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
        </Link>
        <div className="flex justify-around text-[11px] text-zinc-500">
          <Link to="/pengaturan" onClick={onNavigate} className="hover:text-zinc-200">Pengaturan</Link>
          <Link to="/cadangan" onClick={onNavigate} className="hover:text-zinc-200">Cadangan</Link>
          <Link to="/impor" onClick={onNavigate} className="hover:text-zinc-200">Impor</Link>
        </div>
      </div>
    </div>
  )
}

export default function Layout() {
  const { user, loading } = useAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)

  if (loading) return <div className="flex min-h-dvh items-center justify-center bg-[#0A0A0B] text-sm text-zinc-400">Memuat Keuanganku…</div>
  if (!user) return <Navigate to="/masuk" replace />

  return (
    <div className="flex min-h-dvh bg-[#0A0A0B] text-zinc-100">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r border-[#232327] md:block">
        <SidebarContent uid={user.uid} email={user.email ?? ''} displayName={user.displayName ?? ''} />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] border-r border-[#232327] shadow-2xl">
            <SidebarContent
              uid={user.uid}
              email={user.email ?? ''}
              displayName={user.displayName ?? ''}
              onNavigate={() => setDrawerOpen(false)}
            />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#232327] bg-[#0A0A0B]/90 px-4 py-3 backdrop-blur-md md:hidden">
          <button type="button" onClick={() => setDrawerOpen(true)} className="rounded-lg p-1.5 text-zinc-300 hover:bg-zinc-800" aria-label="Buka menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <span className="text-[15px] font-bold text-white">keuangan<span className="text-teal-400">ku</span></span>
          <Link to="/tambah" className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#0A0A0B]">+ Catat</Link>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-5 pb-28 sm:px-6 lg:px-8 md:py-7 md:pb-12">
          <DataProvider uid={user.uid}>
            <Outlet />
          </DataProvider>
        </main>
      </div>

      <BottomNav onOpenMenu={() => setDrawerOpen(true)} />
    </div>
  )
}
