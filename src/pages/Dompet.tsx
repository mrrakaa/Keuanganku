import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useData } from '../lib/data'
import { useFin } from '../lib/fin'
import { formatRp } from '../lib/format'
import { KIND_LABEL, type WalletKind } from '../lib/types'
import { Judul } from './Pages'

const ICON: Record<WalletKind | 'vault', string> = {
  cash: '💵',
  bank: '🏦',
  ewallet: '📱',
  vault: '🎯',
}

export default function Dompet() {
  const { user } = useAuth()
  const { wallets, error } = useData()
  const fin = useFin(user?.uid ?? '')
  const [openId, setOpenId] = useState<string | null>(null)
  const aktif = wallets.filter((w) => w.active)
  const total = aktif.reduce((s, w) => s + w.balance, 0)

  return (
    <>
      <Judul t="Dompet" s="Ketuk kartu dompet untuk detail & aksi cepat." />
      {error && <p role="alert" className="card mb-3 text-bahaya">{error}</p>}
      <section className="mb-4 rounded-[28px] bg-hero p-5 text-white">
        <p className="kicker !text-white/70">Total saldo</p>
        <p className="mt-1 font-mono text-3xl font-bold tracking-tight">{formatRp(total)}</p>
        <p className="mt-1 text-xs text-white/70">{aktif.length} dompet & kantong aktif</p>
      </section>
      {aktif.length === 0 && (
        <p className="card text-muted">Belum ada wallet. <Link to="/pengaturan" className="font-bold text-ink underline">Tambah di sini</Link>.</p>
      )}
      {([...(Object.keys(KIND_LABEL) as WalletKind[]), 'vault'] as const).map((k) => {
        const list = k === 'vault' ? aktif.filter((w) => w.jenis === 'vault') : aktif.filter((w) => w.kind === k && w.jenis !== 'vault')
        if (!list.length) return null
        return (
          <section key={k} className="mb-4">
            <div className="mx-1 mb-1.5 flex items-center justify-between gap-2">
              <span className="kicker">{k === 'vault' ? 'Kantong goal' : KIND_LABEL[k]}</span>
              <span className="kicker font-mono">{formatRp(list.reduce((s, w) => s + w.balance, 0))}</span>
            </div>
            <div className="space-y-2">
              {list.map((w) => {
                const isOpen = openId === w.id
                const goal = fin.goals.find((g) => g.walletId === w.id)
                const pct = goal && goal.targetAmount > 0 ? Math.min(100, Math.round((Math.max(0, w.balance) / goal.targetAmount) * 100)) : null
                return (
                  <div
                    key={w.id}
                    onClick={() => setOpenId(isOpen ? null : w.id)}
                    className={`card cursor-pointer !p-3.5 transition-all duration-200 active:scale-[0.985] ${isOpen ? 'ring-2 ring-accent shadow-md' : 'hover:border-muted/40'}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className={`flex size-10 shrink-0 items-center justify-center rounded-2xl bg-bg text-lg transition-transform duration-300 ${isOpen ? 'scale-110 rotate-3' : ''}`}>
                          {ICON[k]}
                        </div>
                        <div className="min-w-0 flex-1">
                          <b className="block truncate leading-snug">{w.name}</b>
                          <small className="block truncate text-xs text-muted">
                            {w.balance < 0 ? <span className="text-bahaya">Saldo minus, cek transaksi</span> : goal ? `Target ${formatRp(goal.targetAmount)} (${pct}%)` : k === 'vault' ? 'Kantong tabungan' : KIND_LABEL[w.kind]}
                          </small>
                        </div>
                      </div>
                      <div className="shrink-0 pl-2 text-right">
                        <b className={`block font-mono text-sm ${w.balance < 0 ? 'text-bahaya' : ''}`}>{formatRp(w.balance)}</b>
                        <small className="text-[10px] text-muted">{isOpen ? 'Tutup ▲' : 'Detail ▼'}</small>
                      </div>
                    </div>

                    {pct !== null && (
                      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-line">
                        <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${pct}%` }} />
                      </div>
                    )}

                    <div className={`grid transition-all duration-300 ${isOpen ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                      <div className="overflow-hidden">
                        <div className="flex gap-2 border-t border-line pt-3" onClick={(e) => e.stopPropagation()}>
                          <Link to={`/tambah?tipe=transfer&ke=${w.id}`} className="flex-1 rounded-xl bg-accent py-2 text-center text-xs font-bold text-on-accent">+ Setor / Transfer</Link>
                          <Link to="/pengaturan" className="rounded-xl border border-line bg-bg px-3.5 py-2 text-xs font-bold">Kelola</Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
      <Link to="/pengaturan" className="mt-2 block text-center text-sm text-muted underline">Kelola wallet & kategori</Link>
    </>
  )
}
