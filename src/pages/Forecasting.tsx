import { useMemo, useState } from 'react'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAuth } from '../lib/auth'
import { useData } from '../lib/data'
import { useFin } from '../lib/fin'
import { hitungNW, rataBulanan } from '../lib/skor'
import { formatRp, kompak } from '../lib/format'

export default function Forecasting() {
  const { user } = useAuth()
  const { wallets } = useData()
  const { assets, liabilities, summaries } = useFin(user!.uid)
  const nw = useMemo(() => hitungNW(wallets, assets, liabilities).nw, [wallets, assets, liabilities])
  const avg = useMemo(() => rataBulanan(summaries), [summaries])

  const [months, setMonths] = useState(36)
  const [returnRate, setReturnRate] = useState(8)
  const [incomeGrowth, setIncomeGrowth] = useState(5)

  const data = useMemo(() => {
    const netMonthly = avg.n > 0 ? avg.avgNet : 1500000
    const rows = []
    let base = nw, opt = nw, cons = nw
    for (let i = 0; i <= months; i++) {
      rows.push({ bln: i === 0 ? 'Skrg' : `B${i}`, moderat: Math.round(base), optimis: Math.round(opt), konservatif: Math.round(cons) })
      const growth = (1 + incomeGrowth / 100) ** (i / 12)
      base = base * (1 + returnRate / 100 / 12) + netMonthly * growth
      opt = opt * (1 + (returnRate + 3) / 100 / 12) + netMonthly * 1.15 * growth
      cons = cons * (1 + Math.max(0, returnRate - 3) / 100 / 12) + netMonthly * 0.85
    }
    return rows
  }, [nw, avg, months, returnRate, incomeGrowth])

  const last = data[data.length - 1]

  return (
    <div className="space-y-4">
      <header>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Forecasting</h1>
          <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-on-accent">Baru</span>
        </div>
        <p className="text-sm text-muted">Proyeksi kekayaan bersih dari arus kas terakhirmu.</p>
      </header>

      <div className="rounded-3xl bg-hero p-5 text-white">
        <p className="font-mono text-[11px] uppercase tracking-widest opacity-70">Proyeksi Moderat ({months} bln)</p>
        <p className="mt-1 font-mono text-3xl font-bold">{formatRp(last?.moderat ?? 0)}</p>
        <div className="mt-2 flex gap-4 text-xs opacity-80">
          <span>Optimis: {kompak(last?.optimis ?? 0)}</span>
          <span>Konservatif: {kompak(last?.konservatif ?? 0)}</span>
        </div>
      </div>

      <div className="card h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <XAxis dataKey="bln" tick={{ fontSize: 10 }} interval={Math.max(1, Math.floor(months / 6))} />
            <YAxis tickFormatter={kompak} tick={{ fontSize: 10 }} width={48} />
            <Tooltip formatter={(v) => formatRp(Number(v))} />
            <Line type="monotone" dataKey="optimis" stroke="#5BD58A" dot={false} strokeDasharray="4 4" />
            <Line type="monotone" dataKey="moderat" stroke="#C8F000" dot={false} strokeWidth={2.5} />
            <Line type="monotone" dataKey="konservatif" stroke="#FDB36C" dot={false} strokeDasharray="4 4" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="card space-y-3 text-sm">
        <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="w-full rounded-xl border border-line bg-bg px-3 py-2">
          <option value={12}>12 Bulan (1 Tahun)</option>
          <option value={36}>36 Bulan (3 Tahun)</option>
          <option value={60}>60 Bulan (5 Tahun)</option>
          <option value={120}>120 Bulan (10 Tahun)</option>
        </select>
        <label className="block">
          <span className="flex justify-between text-xs text-muted"><span>Return Investasi / thn</span><span>{returnRate}%</span></span>
          <input type="range" min={0} max={20} step={0.5} value={returnRate} onChange={(e) => setReturnRate(Number(e.target.value))} className="w-full" />
        </label>
        <label className="block">
          <span className="flex justify-between text-xs text-muted"><span>Kenaikan Nabung / thn</span><span>{incomeGrowth}%</span></span>
          <input type="range" min={0} max={20} step={0.5} value={incomeGrowth} onChange={(e) => setIncomeGrowth(Number(e.target.value))} className="w-full" />
        </label>
      </div>
    </div>
  )
}
