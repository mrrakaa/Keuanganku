import { useState, type FormEvent } from 'react'
import { useAuth } from '../lib/auth'
import { useData } from '../lib/data'
import { addTransaction } from '../lib/tx'
import { formatRp, todayWIB } from '../lib/format'
import { hapusExtra, nextDueDate, tambahExtra, ubahExtra, useExtras, type Freq, type Recurring } from '../lib/extras'

const FREQ_LABEL: Record<Freq, string> = { weekly: 'Mingguan', monthly: 'Bulanan', yearly: 'Tahunan' }

export default function Berulang() {
  const { user } = useAuth()
  const { wallets, categories } = useData()
  const { recurring, ready } = useExtras(user!.uid)

  const [title, setTitle] = useState('')
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [amount, setAmount] = useState('')
  const [walletId, setWalletId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [freq, setFreq] = useState<Freq>('monthly')
  const [nextDate, setNextDate] = useState(todayWIB())

  const catList = categories.filter((c) => c.active && c.type === type)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const nom = Number(amount)
    if (!title.trim() || nom <= 0 || !wallets.length) return
    await tambahExtra(user!.uid, 'recurring', {
      title: title.trim(),
      type,
      amount: nom,
      walletId: walletId || wallets[0].id,
      categoryId: categoryId || catList[0]?.id || null,
      freq,
      nextDate,
    })
    setTitle('')
    setAmount('')
  }

  async function catatSekarang(r: Recurring) {
    await addTransaction(user!.uid, {
      type: r.type,
      date: todayWIB(),
      amount: r.amount,
      description: `${r.title} (berulang)`,
      categoryId: r.categoryId,
      walletFromId: r.type === 'expense' ? r.walletId : null,
      walletToId: r.type === 'income' ? r.walletId : null,
      status: 'final',
    })
    await ubahExtra(user!.uid, 'recurring', r.id, { nextDate: nextDueDate(r.nextDate, r.freq) })
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Transaksi Berulang</h1>
        <p className="text-sm text-muted">Tagihan rutin, gaji & langganan 1-klik catat.</p>
      </header>

      {!ready ? <p className="text-sm text-muted">Memuat…</p> : (
        <div className="space-y-3">
          {recurring.map((r) => {
            const wName = wallets.find((w) => w.id === r.walletId)?.name ?? 'Dompet'
            return (
              <div key={r.id} className="card space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{r.title}</p>
                    <p className="text-xs text-muted">{wName} · {FREQ_LABEL[r.freq]} · Berikutnya {r.nextDate}</p>
                  </div>
                  <p className={`font-mono text-sm font-bold ${r.type === 'income' ? 'text-pos' : 'text-ink'}`}>
                    {r.type === 'income' ? '+' : '-'}{formatRp(r.amount)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => catatSekarang(r)} className="flex-1 rounded-2xl bg-accent py-2 text-xs font-semibold text-on-accent">
                    Catat Sekarang
                  </button>
                  <button onClick={() => hapusExtra(user!.uid, 'recurring', r.id)} className="rounded-2xl border border-line px-3 py-2 text-xs text-muted">
                    Hapus
                  </button>
                </div>
              </div>
            )
          })}
          {!recurring.length && <div className="card text-center text-sm text-muted">Belum ada jadwal rutin.</div>}
        </div>
      )}

      <form onSubmit={onSubmit} className="card space-y-3">
        <p className="kicker">Tambah jadwal baru</p>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Contoh: Gaji, Kos, WiFi" className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm" required />
        <div className="grid grid-cols-2 gap-2">
          <select value={type} onChange={(e) => setType(e.target.value as 'income' | 'expense')} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm">
            <option value="expense">Pengeluaran</option>
            <option value="income">Pemasukan</option>
          </select>
          <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" min={1} placeholder="Nominal" className="rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" required />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select value={walletId} onChange={(e) => setWalletId(e.target.value)} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm">
            {wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm">
            {catList.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select value={freq} onChange={(e) => setFreq(e.target.value as Freq)} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm">
            <option value="weekly">Mingguan</option>
            <option value="monthly">Bulanan</option>
            <option value="yearly">Tahunan</option>
          </select>
          <input value={nextDate} onChange={(e) => setNextDate(e.target.value)} type="date" className="rounded-xl border border-line bg-bg px-3 py-2 text-sm" required />
        </div>
        <button type="submit" className="w-full rounded-2xl bg-accent py-2.5 text-sm font-semibold text-on-accent">Simpan Jadwal</button>
      </form>
    </div>
  )
}
