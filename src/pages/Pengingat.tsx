import { useState, type FormEvent } from 'react'
import { useAuth } from '../lib/auth'
import { formatRp, todayWIB } from '../lib/format'
import { hapusExtra, tambahExtra, ubahExtra, useExtras } from '../lib/extras'

export default function Pengingat() {
  const { user } = useAuth()
  const { reminders, ready } = useExtras(user!.uid)
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState(todayWIB())
  const [amount, setAmount] = useState('')
  const today = todayWIB()

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    await tambahExtra(user!.uid, 'reminders', {
      title: title.trim(),
      dueDate,
      amount: Number(amount) || 0,
      note: '',
      done: false,
    })
    setTitle('')
    setAmount('')
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Pengingat</h1>
        <p className="text-sm text-muted">Catat tanggal jatuh tempo tagihan & tabungan.</p>
      </header>

      <div className="space-y-2.5">
        {!ready && <p className="text-sm text-muted">Memuat…</p>}
        {reminders.map((r) => {
          const telat = !r.done && r.dueDate < today
          return (
            <div key={r.id} className={`card flex items-center justify-between gap-3 ${r.done ? 'opacity-60' : ''}`}>
              <button onClick={() => ubahExtra(user!.uid, 'reminders', r.id, { done: !r.done })} className={`h-5 w-5 shrink-0 rounded border ${r.done ? 'border-transparent bg-accent text-on-accent' : 'border-line'}`}>
                {r.done ? '✓' : ''}
              </button>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${r.done ? 'line-through' : ''}`}>{r.title}</p>
                <p className={`text-xs ${telat ? 'text-bahaya' : 'text-muted'}`}>
                  {r.dueDate}{telat ? ' (Terlewat)' : ''}{r.amount > 0 ? ` · ${formatRp(r.amount)}` : ''}
                </p>
              </div>
              <button onClick={() => hapusExtra(user!.uid, 'reminders', r.id)} className="text-xs text-muted">Hapus</button>
            </div>
          )
        })}
        {ready && !reminders.length && <div className="card text-center text-sm text-muted">Belum ada pengingat.</div>}
      </div>

      <form onSubmit={onSubmit} className="card space-y-3">
        <p className="kicker">Tambah pengingat</p>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Contoh: Bayar listrik / WiFi" className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm" required />
        <div className="grid grid-cols-2 gap-2">
          <input value={dueDate} onChange={(e) => setDueDate(e.target.value)} type="date" className="rounded-xl border border-line bg-bg px-3 py-2 text-sm" required />
          <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" min={0} placeholder="Nominal (opsional)" className="rounded-xl border border-line bg-bg px-3 py-2 text-sm font-mono" />
        </div>
        <button type="submit" className="w-full rounded-2xl bg-accent py-2.5 text-sm font-semibold text-on-accent">Simpan Pengingat</button>
      </form>
    </div>
  )
}
