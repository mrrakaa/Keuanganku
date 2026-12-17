import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAuth } from '../lib/auth'
import { useData } from '../lib/data'
import { useFin } from '../lib/fin'
import { useMonthTx } from '../lib/useTx'
import { hitung } from '../lib/budget'
import { hitungNW } from '../lib/skor'
import { formatRp, geserBulan, kompak, labelBulan, todayWIB } from '../lib/format'

const PIE_COLORS = ['#14B8A6', '#38BDF8', '#A78BFA', '#FB923C', '#F472B6', '#34D399', '#FACC15', '#71717A']

export default function Beranda() {
  const { user } = useAuth()
  const uid = user?.uid ?? ''
  const { wallets, categories } = useData()
  const { assets, liabilities, summaries, goals } = useFin(uid)

  const today = todayWIB()
  const bulan = today.slice(0, 7)
  const { items: monthTx } = useMonthTx(uid, bulan)
  const h = useMemo(() => hitung(monthTx, categories), [monthTx, categories])
  const nw = useMemo(() => hitungNW(wallets, assets, liabilities), [wallets, assets, liabilities])

  const curSum = summaries.find((s) => s.id === bulan)
  const inc = curSum ? curSum.totalIncome : monthTx.filter((t) => t.status === 'final' && t.type === 'income').reduce((a, b) => a + b.amount, 0)
  const exp = curSum ? curSum.totalExpense : monthTx.filter((t) => t.status === 'final' && t.type === 'expense').reduce((a, b) => a + b.amount, 0)
  const net = inc - exp
  const saveRate = inc > 0 ? Math.round((net / inc) * 100) : 0

  const barData = useMemo(() => {
    return [-5, -4, -3, -2, -1, 0].map((d) => {
      const m = geserBulan(bulan, d)
      const s = summaries.find((x) => x.id === m)
      return {
        bulan: labelBulan(m).slice(0, 3),
        Pemasukan: s?.totalIncome ?? 0,
        Pengeluaran: s?.totalExpense ?? 0,
      }
    })
  }, [bulan, summaries])

  const pieData = useMemo(() => {
    const map = new Map<string, number>()
    for (const t of monthTx) {
      if (t.status !== 'final' || t.type !== 'expense') continue
      const cName = categories.find((c) => c.id === t.categoryId)?.name ?? 'Lainnya'
      map.set(cName, (map.get(cName) ?? 0) + t.amount)
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, value]) => ({ name, value }))
  }, [monthTx, categories])

  const activeBudgets = useMemo(() => {
    return categories
      .filter((c) => c.active && c.type === 'expense' && (c.budgetNominal ?? 0) > 0)
      .map((c) => {
        const used = monthTx.filter((t) => t.status === 'final' && t.type === 'expense' && t.categoryId === c.id).reduce((a, b) => a + b.amount, 0)
        const lim = c.budgetNominal ?? 1
        return { id: c.id, name: c.name, pct: Math.min(100, Math.round((used / lim) * 100)) }
      })
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 3)
  }, [categories, monthTx])

  const recent = monthTx.slice(0, 6)

  return (
    <div className="space-y-5">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[26px]">Dashboard</h1>
          <p className="mt-0.5 text-xs text-zinc-400 sm:text-sm">Pantau arus kas & saldo · {labelBulan(bulan)} (WIB)</p>
        </div>
        <Link to="/tambah" className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0A0A0B] transition hover:bg-zinc-200">
          + Catat Transaksi
        </Link>
      </header>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#232327] bg-[#131316] p-4">
          <p className="text-xs text-zinc-400">Kekayaan Bersih</p>
          <p className="mt-2 font-mono text-2xl font-bold text-white">{formatRp(nw.nw)}</p>
          <p className="mt-1 text-[11px] text-zinc-500">Aset {kompak(nw.totalAset)} · Utang {kompak(nw.totalLiab)}</p>
        </div>
        <div className="rounded-2xl border border-[#232327] bg-[#131316] p-4">
          <p className="text-xs text-zinc-400">Pemasukan Bulan Ini</p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-400">{formatRp(inc)}</p>
          <p className="mt-1 text-[11px] text-zinc-500">{labelBulan(bulan)}</p>
        </div>
        <div className="rounded-2xl border border-[#232327] bg-[#131316] p-4">
          <p className="text-xs text-zinc-400">Pengeluaran Bulan Ini</p>
          <p className="mt-2 font-mono text-2xl font-bold text-rose-400">{formatRp(exp)}</p>
          <p className="mt-1 text-[11px] text-zinc-500">Sisa arus kas {kompak(net)}</p>
        </div>
        <div className="rounded-2xl border border-[#232327] bg-[#131316] p-4">
          <p className="text-xs text-zinc-400">Rasio Tabungan</p>
          <p className="mt-2 font-mono text-2xl font-bold text-white">{saveRate}%</p>
          <p className={`mt-1 text-[11px] ${saveRate >= 20 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {saveRate >= 20 ? 'Sehat (target ≥ 20%)' : 'Coba tekan pengeluaran'}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#232327] bg-[#131316] p-5 lg:col-span-2">
          <p className="text-sm font-semibold text-white">Arus Kas 6 Bulan Terakhir</p>
          <p className="mb-4 text-[11.5px] text-zinc-500">Perbandingan pemasukan & pengeluaran</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis dataKey="bulan" tick={{ fill: '#71717A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={kompak} tick={{ fill: '#71717A', fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
                <Tooltip formatter={(v) => formatRp(Number(v))} contentStyle={{ background: '#161618', border: '1px solid #262629', borderRadius: 12, color: '#fff' }} />
                <Bar dataKey="Pemasukan" fill="#14B8A6" radius={[6, 6, 0, 0]} maxBarSize={28} />
                <Bar dataKey="Pengeluaran" fill="#3F3F46" radius={[6, 6, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#232327] bg-[#131316] p-5">
          <p className="text-sm font-semibold text-white">Pengeluaran per Kategori</p>
          <p className="mb-3 text-[11.5px] text-zinc-500">{labelBulan(bulan)}</p>
          {pieData.length > 0 ? (
            <>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={2} strokeWidth={0}>
                      {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => formatRp(Number(v))} contentStyle={{ background: '#161618', border: '1px solid #262629', borderRadius: 12, color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-zinc-400">
                {pieData.map((d, i) => (
                  <span key={d.name} className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    {d.name}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="flex h-48 items-center justify-center text-xs text-zinc-500">Belum ada pengeluaran bulan ini</div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-[#232327] bg-[#131316] lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#232327] px-4 py-3.5">
            <p className="text-sm font-semibold text-white">Transaksi Terbaru</p>
            <Link to="/transaksi" className="text-xs font-medium text-teal-400 hover:text-teal-300">Lihat semua →</Link>
          </div>
          {recent.length > 0 ? recent.map((tx) => {
            const catName = categories.find((c) => c.id === tx.categoryId)?.name ?? (tx.type === 'transfer' ? 'Transfer' : 'Lainnya')
            const wName = wallets.find((w) => w.id === (tx.walletFromId || tx.walletToId))?.name ?? 'Dompet'
            const isInc = tx.type === 'income'
            return (
              <Link key={tx.id} to={`/transaksi/${tx.id}`} className="flex items-center justify-between gap-3 border-b border-[#232327]/70 px-4 py-3 transition last:border-b-0 hover:bg-white/5">
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-zinc-100">{tx.description || catName}</p>
                  <p className="mt-0.5 text-[11.5px] text-zinc-500">{catName} · {wName} · {tx.date}</p>
                </div>
                <p className={`shrink-0 font-mono text-[13.5px] font-semibold ${isInc ? 'text-emerald-400' : tx.type === 'transfer' ? 'text-sky-400' : 'text-zinc-100'}`}>
                  {isInc ? '+' : tx.type === 'transfer' ? '' : '-'}{formatRp(tx.amount)}
                </p>
              </Link>
            )
          }) : (
            <div className="p-8 text-center text-xs text-zinc-500">Belum ada transaksi bulan ini.</div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#232327] bg-[#131316] p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-white">Anggaran Aktif</p>
              <Link to="/budget" className="text-xs text-teal-400 hover:text-teal-300">Atur</Link>
            </div>
            <div className="space-y-3">
              {activeBudgets.map((b) => (
                <div key={b.id}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="truncate text-zinc-300">{b.name}</span>
                    <span className="font-mono text-zinc-400">{b.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div className={`h-full rounded-full ${b.pct >= 100 ? 'bg-rose-500' : b.pct >= 75 ? 'bg-amber-400' : 'bg-teal-500'}`} style={{ width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
              {!activeBudgets.length && <p className="text-xs text-zinc-500">Belum ada budget aktif ({h.totalBudget > 0 ? `${formatRp(h.totalBudget)}` : 'atur di menu Budget'}).</p>}
            </div>
          </div>

          <div className="rounded-2xl border border-[#232327] bg-[#131316] p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-white">Goal</p>
              <Link to="/goals" className="text-xs text-teal-400 hover:text-teal-300">Lihat</Link>
            </div>
            <div className="space-y-3">
              {goals.slice(0, 2).map((g) => {
                const cur = wallets.find((w) => w.id === g.walletId)?.balance ?? 0
                const pct = g.targetAmount > 0 ? Math.min(100, Math.round((cur / g.targetAmount) * 100)) : 0
                return (
                  <div key={g.id}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="truncate font-medium text-zinc-200">{g.name}</span>
                      <span className="font-mono text-teal-400">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div className="h-full rounded-full bg-teal-500" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-1 text-[11px] text-zinc-500">{kompak(cur)} / {kompak(g.targetAmount)}</p>
                  </div>
                )
              })}
              {!goals.length && <p className="text-xs text-zinc-500">Belum ada goal.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
