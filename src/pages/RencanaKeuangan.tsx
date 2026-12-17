import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useData } from '../lib/data'
import { useFin } from '../lib/fin'
import { hitungNW, rataBulanan } from '../lib/skor'
import { formatRp } from '../lib/format'
import { monthsUntil, pmtAnnuity, requiredMonthlySaving, simpanRencana, useExtras, type PlanState } from '../lib/extras'

type Tab = keyof PlanState
const TABS: { id: Tab; label: string }[] = [
  { id: 'fire', label: 'Kebebasan Finansial' },
  { id: 'emergency', label: 'Dana Darurat' },
  { id: 'house', label: 'Beli Rumah' },
  { id: 'car', label: 'Beli Mobil' },
  { id: 'education', label: 'Pendidikan Anak' },
  { id: 'wedding', label: 'Pernikahan' },
  { id: 'vacation', label: 'Liburan' },
  { id: 'retirement', label: 'Pensiun' },
]

export default function RencanaKeuangan() {
  const { user } = useAuth()
  const { wallets } = useData()
  const { assets, liabilities, summaries } = useFin(user!.uid)
  const { plans } = useExtras(user!.uid)
  const [params, setParams] = useSearchParams()
  const rawTab = params.get('tab') as Tab | null
  const tab: Tab = rawTab && TABS.some((t) => t.id === rawTab) ? rawTab : 'fire'
  const setTab = (next: Tab) => setParams({ tab: next })
  const [draft, setDraft] = useState<PlanState | null>(null)

  const state = draft ?? plans
  const nw = hitungNW(wallets, assets, liabilities).nw
  const avgExp = rataBulanan(summaries).avgExp || 4000000

  function update<K extends Tab>(k: K, val: PlanState[K]) {
    setDraft({ ...state, [k]: val })
  }
  async function save() {
    await simpanRencana(user!.uid, state)
    setDraft(null)
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Rencana Keuangan</h1>
        <p className="text-sm text-muted">8 kalkulator finansial pribadi dalam satu tempat.</p>
      </header>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${tab === t.id ? 'border-ink bg-hero text-white' : 'border-line bg-surface text-muted'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'fire' && (() => {
        const p = state.fire
        const target = (p.monthlyExpense * 12) / Math.max(0.01, p.withdrawalRate / 100)
        return (
          <div className="card space-y-3">
            <p className="kicker">Target Angka FIRE</p>
            <p className="font-mono text-2xl font-bold">{formatRp(target)}</p>
            <p className="text-xs text-muted">Progres dari Net Worth: {target > 0 ? Math.min(100, Math.round((Math.max(0, nw) / target) * 100)) : 0}%</p>
            <input type="number" value={p.monthlyExpense} onChange={(e) => update('fire', { ...p, monthlyExpense: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" placeholder="Pengeluaran/bln" />
            <input type="number" value={p.monthlyInvest} onChange={(e) => update('fire', { ...p, monthlyInvest: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" placeholder="Investasi/bln" />
            <button onClick={save} className="w-full rounded-2xl bg-accent py-2.5 text-sm font-semibold text-on-accent">Simpan</button>
          </div>
        )
      })()}

      {tab === 'emergency' && (() => {
        const p = state.emergency
        const base = p.monthlyExpense > 0 ? p.monthlyExpense : avgExp
        const target = base * p.multiplier
        return (
          <div className="card space-y-3">
            <p className="kicker">Target Dana Darurat ({p.multiplier}×)</p>
            <p className="font-mono text-2xl font-bold">{formatRp(target)}</p>
            <div className="grid grid-cols-3 gap-2">
              {[6, 9, 12].map((m) => (
                <button key={m} onClick={() => update('emergency', { ...p, multiplier: m })} className={`rounded-xl border py-2 text-xs font-semibold ${p.multiplier === m ? 'bg-accent text-on-accent border-transparent' : 'border-line text-muted'}`}>
                  {m}× Bulan
                </button>
              ))}
            </div>
            <input type="number" value={p.monthlyExpense} onChange={(e) => update('emergency', { ...p, monthlyExpense: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" placeholder="0 = otomatis dari rata-rata" />
            <button onClick={save} className="w-full rounded-2xl bg-accent py-2.5 text-sm font-semibold text-on-accent">Simpan</button>
          </div>
        )
      })()}

      {(tab === 'house' || tab === 'car') && (() => {
        const p = state[tab]
        const dp = Math.round(p.price * (p.dpPercent / 100))
        const cicilan = pmtAnnuity(Math.max(0, p.price - dp), p.interestRate, p.tenorYears)
        const nabungDp = Math.ceil(Math.max(0, dp - p.currentSaved) / monthsUntil(p.targetDate))
        return (
          <div className="card space-y-3">
            <p className="kicker">DP {p.dpPercent}%: {formatRp(dp)}</p>
            <p className="font-mono text-2xl font-bold">Cicilan {formatRp(cicilan)}/bln</p>
            <p className="text-xs text-muted">Saran nabung DP: {formatRp(nabungDp)}/bln</p>
            <input type="number" value={p.price} onChange={(e) => update(tab, { ...p, price: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" placeholder="Harga" />
            <div className="grid grid-cols-3 gap-2">
              <input type="number" value={p.dpPercent} onChange={(e) => update(tab, { ...p, dpPercent: Number(e.target.value) })} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" placeholder="DP%" />
              <input type="number" step="0.1" value={p.interestRate} onChange={(e) => update(tab, { ...p, interestRate: Number(e.target.value) })} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" placeholder="Bunga%" />
              <input type="number" value={p.tenorYears} onChange={(e) => update(tab, { ...p, tenorYears: Number(e.target.value) })} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" placeholder="Thn" />
            </div>
            <button onClick={save} className="w-full rounded-2xl bg-accent py-2.5 text-sm font-semibold text-on-accent">Simpan</button>
          </div>
        )
      })()}

      {tab === 'education' && (() => {
        const p = state.education
        const yrs = Math.max(1, p.targetAge - p.childAge)
        const future = p.costToday * (1 + p.inflation / 100) ** yrs
        const monthly = requiredMonthlySaving(Math.max(0, future - p.currentSaved * (1 + p.returnRate / 100) ** yrs), p.returnRate, yrs * 12)
        return (
          <div className="card space-y-3">
            <p className="kicker">Biaya {yrs} tahun lagi</p>
            <p className="font-mono text-2xl font-bold">{formatRp(future)}</p>
            <p className="text-xs text-muted">Investasi ideal: {formatRp(monthly)}/bln</p>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={p.childAge} onChange={(e) => update('education', { ...p, childAge: Number(e.target.value) })} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" placeholder="Usia anak" />
              <input type="number" value={p.targetAge} onChange={(e) => update('education', { ...p, targetAge: Number(e.target.value) })} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" placeholder="Usia masuk" />
            </div>
            <input type="number" value={p.costToday} onChange={(e) => update('education', { ...p, costToday: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" placeholder="Biaya saat ini" />
            <button onClick={save} className="w-full rounded-2xl bg-accent py-2.5 text-sm font-semibold text-on-accent">Simpan</button>
          </div>
        )
      })()}

      {(tab === 'wedding' || tab === 'vacation') && (() => {
        const p = state[tab]
        const total = p.items.reduce((a, b) => a + b.cost, 0)
        const nabung = Math.ceil(Math.max(0, total - p.currentSaved) / monthsUntil(p.targetDate))
        return (
          <div className="card space-y-3">
            <p className="kicker">Total Estimasi</p>
            <p className="font-mono text-2xl font-bold">{formatRp(total)}</p>
            <p className="text-xs text-muted">Saran nabung: {formatRp(nabung)}/bln hingga {p.targetDate}</p>
            <div className="space-y-1.5 text-sm">
              {p.items.map((it) => (
                <div key={it.id} className="flex justify-between border-b border-line py-1.5">
                  <span>{it.name}</span>
                  <span className="font-mono">{formatRp(it.cost)}</span>
                </div>
              ))}
            </div>
            <input type="number" value={p.currentSaved} onChange={(e) => update(tab, { ...p, currentSaved: Number(e.target.value) } as PlanState['wedding'] & PlanState['vacation'])} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" placeholder="Dana terkumpul" />
            <button onClick={save} className="w-full rounded-2xl bg-accent py-2.5 text-sm font-semibold text-on-accent">Simpan</button>
          </div>
        )
      })()}

      {tab === 'retirement' && (() => {
        const p = state.retirement
        const yTo = Math.max(1, p.retireAge - p.currentAge)
        const yIn = Math.max(1, p.lifeExpectancy - p.retireAge)
        const futureM = p.monthlyExpenseToday * (1 + p.inflation / 100) ** yTo
        const realR = Math.max(0, (1 + p.returnRate / 100) / (1 + p.inflation / 100) - 1)
        const need = realR > 0 ? futureM * 12 * ((1 - (1 + realR) ** -yIn) / realR) : futureM * 12 * yIn
        const monthly = requiredMonthlySaving(Math.max(0, need - p.currentInvested * (1 + p.returnRate / 100) ** yTo), p.returnRate, yTo * 12)
        return (
          <div className="card space-y-3">
            <p className="kicker">Dana Pensiun Dibutuhkan</p>
            <p className="font-mono text-2xl font-bold">{formatRp(need)}</p>
            <p className="text-xs text-muted">Investasi ideal: {formatRp(monthly)}/bln ({yTo} thn lagi)</p>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" value={p.currentAge} onChange={(e) => update('retirement', { ...p, currentAge: Number(e.target.value) })} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" />
              <input type="number" value={p.retireAge} onChange={(e) => update('retirement', { ...p, retireAge: Number(e.target.value) })} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" />
              <input type="number" value={p.lifeExpectancy} onChange={(e) => update('retirement', { ...p, lifeExpectancy: Number(e.target.value) })} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" />
            </div>
            <input type="number" value={p.monthlyExpenseToday} onChange={(e) => update('retirement', { ...p, monthlyExpenseToday: Number(e.target.value) })} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" placeholder="Pengeluaran/bln hari ini" />
            <button onClick={save} className="w-full rounded-2xl bg-accent py-2.5 text-sm font-semibold text-on-accent">Simpan</button>
          </div>
        )
      })()}
    </div>
  )
}
