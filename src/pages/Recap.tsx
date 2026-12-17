import { useState } from 'react'
import { useAuth } from '../lib/auth'
import { useFin } from '../lib/fin'
import { formatRp, geserBulan, labelBulan, todayWIB } from '../lib/format'

export default function Recap() {
  const { user } = useAuth()
  const { summaries } = useFin(user!.uid)
  const [bulan, setBulan] = useState(todayWIB().slice(0, 7))

  const cur = summaries.find((s) => s.id === bulan) ?? { totalIncome: 0, totalExpense: 0 }
  const prev = summaries.find((s) => s.id === geserBulan(bulan, -1)) ?? { totalIncome: 0, totalExpense: 0 }
  const net = cur.totalIncome - cur.totalExpense
  const saveRate = cur.totalIncome > 0 ? Math.round((net / cur.totalIncome) * 100) : 0
  const diffExp = cur.totalExpense - prev.totalExpense

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Recap Periode</h1>
        <p className="text-sm text-muted">Ringkasan arus kas bulanan & perbandingan bulan lalu.</p>
      </header>

      <div className="card flex items-center justify-between">
        <button onClick={() => setBulan((b) => geserBulan(b, -1))} className="rounded-xl border border-line px-3 py-1.5 text-sm">‹</button>
        <span className="font-semibold">{labelBulan(bulan)}</span>
        <button onClick={() => setBulan((b) => geserBulan(b, 1))} className="rounded-xl border border-line px-3 py-1.5 text-sm">›</button>
      </div>

      <div className="rounded-3xl bg-hero p-5 text-white">
        <p className="font-mono text-[11px] uppercase tracking-widest opacity-70">Arus Kas Bersih</p>
        <p className="mt-1 font-mono text-3xl font-bold">{net >= 0 ? '+' : ''}{formatRp(net)}</p>
        <p className="mt-2 text-xs opacity-80">Rasio tabungan: {saveRate}%</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="card">
          <p className="kicker">Pemasukan</p>
          <p className="mt-1 font-mono text-lg font-bold text-pos">{formatRp(cur.totalIncome)}</p>
        </div>
        <div className="card">
          <p className="kicker">Pengeluaran</p>
          <p className="mt-1 font-mono text-lg font-bold">{formatRp(cur.totalExpense)}</p>
          <p className="mt-1 text-[11px] text-muted">{diffExp >= 0 ? '+' : ''}{formatRp(diffExp)} vs bulan lalu</p>
        </div>
      </div>

      <div className="card space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted">Rata-rata pengeluaran / hari</span>
          <span className="font-mono font-semibold">{formatRp(Math.round(cur.totalExpense / 30))}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Pengeluaran bulan lalu</span>
          <span className="font-mono">{formatRp(prev.totalExpense)}</span>
        </div>
      </div>
    </div>
  )
}
