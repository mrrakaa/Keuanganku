import { useState } from 'react'
import { useAuth } from '../lib/auth'
import { useData } from '../lib/data'
import { useMonthTx } from '../lib/useTx'
import { hitung } from '../lib/budget'
import { formatRp, geserBulan, labelBulan, todayWIB } from '../lib/format'
import { ubahDoc } from '../lib/tx'
import { GROUP_LABEL, type Group } from '../lib/types'
import { Judul } from './Pages'

const WARNA: Record<Group, string> = { kebutuhan: 'bg-kebutuhan', keinginan: 'bg-keinginan', tabungan: 'bg-tabungan' }
type FilterKey = 'all' | 'over' | 'exact' | 'safe'

function getStatus(used: number, budget: number) {
  if (budget <= 0) return { key: 'safe' as const, bar: 'bg-muted/40', label: 'Tanpa budget', tone: 'text-muted' }
  if (used > budget) return { key: 'over' as const, bar: 'bg-bahaya', label: `Melebihi batas (+${formatRp(used - budget)})`, tone: 'font-bold text-bahaya' }
  if (used === budget) return { key: 'exact' as const, bar: 'bg-[#6C9BFF]', label: 'Budget pas · 100%', tone: 'font-bold text-[#3B6FD8]' }
  const pct = (used / budget) * 100
  if (pct >= 85) return { key: 'safe' as const, bar: 'bg-keinginan', label: `Hampir habis · Sisa ${formatRp(budget - used)}`, tone: 'font-semibold text-keinginan' }
  return { key: 'safe' as const, bar: 'bg-pos', label: `Aman · Sisa ${formatRp(budget - used)}`, tone: 'text-muted' }
}

function Baris(p: { nama: string; used: number; budget: number; grup: Group }) {
  const pct = p.budget > 0 ? (p.used / p.budget) * 100 : 0
  const st = getStatus(p.used, p.budget)
  const barClass = p.budget > 0 && p.used < p.budget && pct < 85 ? WARNA[p.grup] : st.bar
  return (
    <div className="py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 flex-1 truncate font-medium">{p.nama}</span>
        <b className="shrink-0 font-mono">{formatRp(p.used)}</b>
      </div>
      <div role="progressbar" aria-label={p.nama} aria-valuenow={Math.round(Math.min(pct, 100))} aria-valuemin={0} aria-valuemax={100} className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full transition-all ${barClass}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
        <span className={st.tone}>{st.label}</span>
        <span className="shrink-0 font-mono text-muted">dari {formatRp(p.budget)}</span>
      </div>
    </div>
  )
}

export default function Budget() {
  const { user } = useAuth()
  const uid = user?.uid ?? ''
  const { categories } = useData()
  const [bulan, setBulan] = useState(() => todayWIB().slice(0, 7))
  const [atur, setAtur] = useState(false)
  const [filter, setFilter] = useState<FilterKey>('all')
  const { items, loading } = useMonthTx(uid, bulan)
  const h = hitung(items, categories)
  const exp = categories.filter((c) => c.type === 'expense' && (c.active || (h.used.get(c.id) ?? 0) > 0))
  const sisa = h.totalBudget - h.totalUsed
  const pctTotal = h.totalBudget > 0 ? (h.totalUsed / h.totalBudget) * 100 : 0

  return (
    <>
      <Judul t="Budget" s="Batas pengeluaran per kategori." />
      <div className="mb-3 flex items-center justify-between">
        <button aria-label="Bulan sebelumnya" onClick={() => setBulan(geserBulan(bulan, -1))} className="size-11 rounded-full border border-line bg-surface font-bold">‹</button>
        <b className="capitalize">{labelBulan(bulan)}</b>
        <button aria-label="Bulan berikutnya" onClick={() => setBulan(geserBulan(bulan, 1))} className="size-11 rounded-full border border-line bg-surface font-bold">›</button>
      </div>
      <section className="mb-3 rounded-[28px] bg-hero p-5 text-white">
        <p className="kicker !text-white/70">{sisa >= 0 ? 'Sisa budget' : 'Melebihi budget'}</p>
        <p className="mt-1 font-mono text-3xl font-bold tracking-tight">{loading ? '…' : formatRp(Math.abs(sisa))}</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${Math.min(100, pctTotal)}%` }} /></div>
        <p className="mt-2 text-sm text-white/80">Terpakai {formatRp(h.totalUsed)} dari {formatRp(h.totalBudget)}</p>
      </section>
      <div className="mb-3 flex gap-2">
        <button onClick={() => setAtur(!atur)} aria-pressed={atur} className="flex-1 rounded-2xl border border-line bg-surface py-2.5 text-sm font-bold">{atur ? 'Selesai mengatur' : 'Atur batas budget'}</button>
      </div>
      {!atur && (
        <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
          {([
            ['all', 'Semua'],
            ['over', 'Melebihi'],
            ['exact', 'Pas 100%'],
            ['safe', 'Aman'],
          ] as const).map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold transition ${filter === k ? 'border-transparent bg-accent text-on-accent' : 'border-line bg-surface text-muted'}`}
            >
              {lbl}
            </button>
          ))}
        </div>
      )}
      {atur ? (
        <section className="card space-y-2">
          <p className="kicker">Batas bulanan per kategori</p>
          {exp.map((c) => (
            <label key={`${c.id}:${c.budgetNominal ?? 0}`} className="flex items-center justify-between gap-3">
              <span className="min-w-0 flex-1 truncate">{c.name}</span>
              <input
                inputMode="numeric" aria-label={`Batas ${c.name}`} defaultValue={c.budgetNominal ?? 0}
                onBlur={(e) => { const v = Number(e.target.value.replace(/\D/g, '') || '0'); if (v !== (c.budgetNominal ?? 0)) void ubahDoc(uid, 'categories', c.id, { budgetNominal: v }) }}
                className="h-10 w-32 rounded-xl border border-line bg-bg px-3 text-right font-mono font-bold outline-none"
              />
            </label>
          ))}
        </section>
      ) : (
        (['kebutuhan', 'keinginan', 'tabungan'] as Group[]).map((g) => {
          const rows = exp.filter((c) => {
            if ((c.group ?? 'kebutuhan') !== g) return false
            const u = h.used.get(c.id) ?? 0
            const b = c.budgetNominal ?? 0
            if (b <= 0 && u <= 0) return false
            if (filter === 'all') return true
            return getStatus(u, b).key === filter
          })
          if (!rows.length) return null
          const gr = h.grup[g]
          return (
            <section key={g} className="card mb-3">
              <div className="flex items-center gap-2"><i className={`size-3 rounded-full ${WARNA[g]}`} /><b className="kicker !text-ink">{GROUP_LABEL[g]}</b></div>
              <p className="mt-1 font-mono text-sm text-muted">{formatRp(gr.used)} / {formatRp(gr.budget)}</p>
              <div className="divide-y divide-line">
                {rows.map((c) => <Baris key={c.id} nama={c.name} used={h.used.get(c.id) ?? 0} budget={c.budgetNominal ?? 0} grup={g} />)}
              </div>
            </section>
          )
        })
      )}
    </>
  )
}
