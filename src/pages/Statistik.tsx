import { useState } from 'react'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAuth } from '../lib/auth'
import { useData } from '../lib/data'
import { useFin } from '../lib/fin'
import { useMonthTx } from '../lib/useTx'
import { hitung } from '../lib/budget'
import { formatRp, geserBulan, kompak, labelBulan, todayWIB } from '../lib/format'
import { Judul } from './Pages'

const PIE_COLORS = ['#B9A6F5', '#FDB36C', '#A4E636', '#6C9BFF', '#E5484D']

export default function Statistik() {
  const { user } = useAuth()
  const uid = user?.uid ?? ''
  const { categories } = useData()
  const fin = useFin(uid)
  const [bulan, setBulan] = useState(() => todayWIB().slice(0, 7))
  const { items, loading } = useMonthTx(uid, bulan)
  const h = hitung(items, categories)

  const totalMasuk = items.filter((t) => t.status === 'final' && t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalKeluar = items.filter((t) => t.status === 'final' && t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const surplus = totalMasuk - totalKeluar

  const topKat = categories
    .filter((c) => c.type === 'expense')
    .map((c) => ({ name: c.name, value: h.used.get(c.id) ?? 0 }))
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)

  const trenData = [...fin.summaries]
    .sort((a, b) => a.id.localeCompare(b.id))
    .slice(-6)
    .map((s) => ({
      bulan: s.id.slice(5),
      Masuk: s.totalIncome,
      Keluar: s.totalExpense,
    }))

  if (!trenData.some((d) => d.bulan === bulan.slice(5)) && (totalMasuk > 0 || totalKeluar > 0)) {
    trenData.push({ bulan: bulan.slice(5), Masuk: totalMasuk, Keluar: totalKeluar })
  }

  return (
    <>
      <Judul t="Statistik" s="Pola pemasukan dan pengeluaran bulanan." />
      <div className="mb-3 flex items-center justify-between">
        <button aria-label="Bulan sebelumnya" onClick={() => setBulan(geserBulan(bulan, -1))} className="size-11 rounded-full border border-line bg-surface font-bold">‹</button>
        <b className="capitalize">{labelBulan(bulan)}</b>
        <button aria-label="Bulan berikutnya" onClick={() => setBulan(geserBulan(bulan, 1))} className="size-11 rounded-full border border-line bg-surface font-bold">›</button>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2.5">
        <section className="card">
          <p className="kicker">Masuk</p>
          <p className="mt-1 font-mono text-lg font-bold text-pos">{loading ? '…' : formatRp(totalMasuk)}</p>
        </section>
        <section className="card">
          <p className="kicker">Keluar</p>
          <p className="mt-1 font-mono text-lg font-bold text-bahaya">{loading ? '…' : formatRp(totalKeluar)}</p>
        </section>
      </div>

      <section className="card mb-3">
        <div className="mb-2 flex items-center justify-between">
          <b className="text-base">Tren Bulanan</b>
          <span className={`font-mono text-xs font-bold ${surplus >= 0 ? 'text-pos' : 'text-bahaya'}`}>
            {surplus >= 0 ? `Surplus ${formatRp(surplus)}` : `Defisit ${formatRp(Math.abs(surplus))}`}
          </span>
        </div>
        {trenData.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">Belum ada data riwayat bulanan.</p>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trenData}>
                <XAxis dataKey="bulan" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={(v: number) => kompak(v)} tick={{ fontSize: 10 }} width={44} />
                <Tooltip formatter={(v: unknown) => formatRp(Number(v ?? 0))} />
                <Bar dataKey="Masuk" fill="#A4E636" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Keluar" fill="#E5484D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="card">
        <b className="text-base">Top 5 Pengeluaran</b>
        <p className="mb-2 text-xs text-muted capitalize">{labelBulan(bulan)}</p>
        {topKat.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">Belum ada pengeluaran di bulan ini.</p>
        ) : (
          <>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={topKat} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                    {topKat.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: unknown) => formatRp(Number(v ?? 0))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 divide-y divide-line">
              {topKat.map((item, idx) => {
                const pct = totalKeluar > 0 ? Math.round((item.value / totalKeluar) * 100) : 0
                return (
                  <div key={item.name} className="flex items-center justify-between gap-2 py-2 text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <i className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="shrink-0 font-mono font-bold">{formatRp(item.value)} <small className="font-normal text-muted">({pct}%)</small></span>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </section>
    </>
  )
}
