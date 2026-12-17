import { useState, type FormEvent } from 'react'
import { useAuth } from '../lib/auth'
import { hapusExtra, tambahExtra, useExtras } from '../lib/extras'

const COLORS = ['#C8F000', '#14B8A6', '#B9A6F5', '#FDB36C', '#F472B6', '#38BDF8', '#E5484D']

export default function TagPage() {
  const { user } = useAuth()
  const { tags, ready } = useExtras(user!.uid)
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    await tambahExtra(user!.uid, 'tags', { name: name.trim(), color })
    setName('')
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Tag</h1>
        <p className="text-sm text-muted">Label tambahan untuk mengelompokkan transaksi.</p>
      </header>

      <div className="card space-y-2">
        {!ready && <p className="text-sm text-muted">Memuat…</p>}
        {tags.map((t) => (
          <div key={t.id} className="flex items-center justify-between border-b border-line py-2 last:border-b-0">
            <span className="flex items-center gap-2 text-sm font-medium">
              <span className="h-3 w-3 rounded-full" style={{ background: t.color }} />
              {t.name}
            </span>
            <button onClick={() => hapusExtra(user!.uid, 'tags', t.id)} className="text-xs text-muted">Hapus</button>
          </div>
        ))}
        {ready && !tags.length && <p className="text-sm text-muted">Belum ada tag.</p>}
      </div>

      <form onSubmit={onSubmit} className="card space-y-3">
        <p className="kicker">Tag baru</p>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Wajib, Liburan, Kerja" className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm" required />
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button type="button" key={c} onClick={() => setColor(c)} className={`h-7 w-7 rounded-full border-2 ${color === c ? 'border-ink scale-110' : 'border-transparent'}`} style={{ background: c }} />
          ))}
        </div>
        <button type="submit" className="w-full rounded-2xl bg-accent py-2.5 text-sm font-semibold text-on-accent">Tambah Tag</button>
      </form>
    </div>
  )
}
