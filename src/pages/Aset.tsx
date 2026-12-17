import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useData } from '../lib/data'
import { hapusDoc, simpanSnapshot, tambahDoc, ubahDoc, useFin } from '../lib/fin'
import { hitungNW, rataBulanan } from '../lib/skor'
import { formatRp, todayWIB } from '../lib/format'
import { ASET_KATEGORI, LIAB_KATEGORI, type Aset } from '../lib/types'
import { Judul } from './Pages'

const inp = 'h-11 w-full rounded-xl border border-line bg-bg px-3 font-bold outline-none'

function Daftar(p: { judul: string; uid: string; koleksi: 'assets' | 'liabilities'; kategori: string[]; items: Aset[] }) {
  const [k, setK] = useState(p.kategori[0])
  const [nama, setNama] = useState('')
  const [nilai, setNilai] = useState('')
  const [editing, setEditing] = useState<Aset | null>(null)
  const [eKat, setEKat] = useState('')
  const [eNama, setENama] = useState('')
  const [eNilai, setENilai] = useState('')
  const [eNote, setENote] = useState('')

  const bukaEdit = (a: Aset) => {
    setEditing(a)
    setEKat(a.kategori)
    setENama(a.name)
    setENilai(String(a.value))
    setENote(a.note ?? '')
  }

  return (
    <section className="card mb-3 space-y-2.5">
      <div className="flex justify-between"><p className="kicker">{p.judul}</p><p className="kicker font-mono">{formatRp(p.items.reduce((s, a) => s + a.value, 0))}</p></div>
      {p.items.length === 0 && <p className="text-sm text-muted">Belum ada.</p>}
      <div className="divide-y divide-line">
        {p.items.map((a) => (
          <div key={a.id} className="flex items-center justify-between gap-2 py-2.5">
            <span className="min-w-0 flex-1">
              <b className="block truncate">{a.name}</b>
              <small className="block truncate text-muted">{a.kategori}{a.note ? ` · ${a.note}` : ''}</small>
            </span>
            <b className="shrink-0 font-mono text-sm">{formatRp(a.value)}</b>
            <button onClick={() => bukaEdit(a)} className="shrink-0 rounded-xl border border-line bg-bg px-3 py-1.5 text-xs font-bold">Edit</button>
          </div>
        ))}
      </div>
      <select className={inp} aria-label="Kategori" value={k} onChange={(e) => setK(e.target.value)}>{p.kategori.map((x) => <option key={x}>{x}</option>)}</select>
      <div className="flex gap-2">
        <input className={inp} placeholder="Nama" aria-label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} />
        <input className={inp} inputMode="numeric" placeholder="Nilai" aria-label="Nilai" value={nilai} onChange={(e) => setNilai(e.target.value.replace(/\D/g, ''))} />
      </div>
      <button disabled={!nama.trim()} className="h-11 w-full rounded-xl bg-accent font-bold text-on-accent disabled:opacity-40"
        onClick={() => { void tambahDoc(p.uid, p.koleksi, { kategori: k, name: nama.trim(), value: Number(nilai || '0'), note: '' }); setNama(''); setNilai('') }}>Tambah</button>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={() => setEditing(null)}>
          <div className="w-full max-w-md space-y-3 rounded-t-3xl bg-surface p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <b className="text-lg">Edit {p.koleksi === 'assets' ? 'Aset' : 'Utang'}</b>
              <button onClick={() => setEditing(null)} className="rounded-full border border-line px-3 py-1 text-xs font-bold">Tutup</button>
            </div>
            <select className={inp} value={eKat} onChange={(e) => setEKat(e.target.value)}>{p.kategori.map((x) => <option key={x}>{x}</option>)}</select>
            <input className={inp} placeholder="Nama" value={eNama} onChange={(e) => setENama(e.target.value)} />
            <input className={inp} inputMode="numeric" placeholder="Nilai" value={eNilai} onChange={(e) => setENilai(e.target.value.replace(/\D/g, ''))} />
            <input className={inp} placeholder="Catatan (opsional)" value={eNote} onChange={(e) => setENote(e.target.value)} />
            <div className="flex gap-2 pt-1">
              <button className="rounded-xl bg-bahaya/15 px-4 py-2.5 text-xs font-bold text-bahaya" onClick={() => { void hapusDoc(p.uid, p.koleksi, editing.id); setEditing(null) }}>Hapus</button>
              <button disabled={!eNama.trim()} className="flex-1 rounded-xl bg-accent py-2.5 text-sm font-bold text-on-accent disabled:opacity-40"
                onClick={() => { void ubahDoc(p.uid, p.koleksi, editing.id, { kategori: eKat, name: eNama.trim(), value: Number(eNilai || '0'), note: eNote.trim() }); setEditing(null) }}>Simpan</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default function AsetPage() {
  const { user } = useAuth()
  const uid = user?.uid ?? ''
  const { wallets } = useData()
  const fin = useFin(uid)
  const nw = hitungNW(wallets, fin.assets, fin.liabilities)
  const { avgExp } = rataBulanan(fin.summaries)
  const runway = avgExp > 0 ? (nw.totalAset - nw.tetap) / avgExp : 0
  const bulan = todayWIB().slice(0, 7)
  const [pesan, setPesan] = useState('')
  const chip = (l: string, v: number) => <div className="flex-1 rounded-2xl bg-white/10 p-3"><p className="kicker !text-white/70">{l}</p><b className="font-mono text-sm">{formatRp(v)}</b></div>

  return (
    <>
      <Judul t="Aset" s="Pantau kekayaan bersihmu." />
      {fin.error && <p role="alert" className="card mb-3 text-bahaya">{fin.error}</p>}
      <section className="mb-3 rounded-[28px] bg-hero p-5 text-white">
        <p className="kicker !text-white/70">Kekayaan bersih</p>
        <p className="mt-1 font-mono text-3xl font-bold tracking-tight">{formatRp(nw.nw)}</p>
        {runway > 0 && <p className="text-white/80">setara {runway.toFixed(1).replace('.', ',')} bulan pengeluaran dari aset yang bisa dicairkan</p>}
        <div className="mt-4 flex gap-2">{chip('Dompet', nw.dompet)}{chip('Investasi', nw.invest)}{chip('Lain', nw.lain + nw.tetap)}</div>
        <p className="mt-3 text-sm text-white/80">Total aset {formatRp(nw.totalAset)} − utang {formatRp(nw.totalLiab)}</p>
      </section>
      <div className="mb-3 flex gap-2">
        <Link to="/skor" className="flex-1 rounded-2xl border border-line bg-surface py-3 text-center font-bold">Skor kesehatan</Link>
        <Link to="/goals" className="flex-1 rounded-2xl border border-line bg-surface py-3 text-center font-bold">Goals</Link>
      </div>
      <Daftar judul="Aset (di luar wallet)" uid={uid} koleksi="assets" kategori={ASET_KATEGORI} items={fin.assets} />
      <Daftar judul="Utang" uid={uid} koleksi="liabilities" kategori={LIAB_KATEGORI} items={fin.liabilities} />
      <section className="card space-y-2">
        <p className="kicker">Riwayat net worth</p>
        <p className="text-sm text-muted">Saldo wallet otomatis dihitung sebagai aset. Simpan snapshot tiap akhir bulan agar tren dan skor pertumbuhan terbaca.</p>
        <button className="h-11 w-full rounded-xl bg-accent font-bold text-on-accent" onClick={() => { void simpanSnapshot(uid, bulan, { totalAsset: nw.totalAset, totalLiability: nw.totalLiab, netWorth: nw.nw }); setPesan(`Snapshot ${bulan} tersimpan.`) }}>Simpan snapshot bulan ini</button>
        {pesan && <p role="status" className="font-bold">{pesan}</p>}
        {fin.logs.map((l, i) => {
          const prev = fin.logs[i + 1]
          const g = prev && prev.netWorth !== 0 ? ((l.netWorth - prev.netWorth) / Math.abs(prev.netWorth)) * 100 : null
          return <div key={l.id} className="flex justify-between"><span className="font-mono">{l.id}</span><span><b className="font-mono">{formatRp(l.netWorth)}</b>{g !== null && <small className={`ml-2 ${g >= 0 ? 'text-pos' : 'text-bahaya'}`}>{g >= 0 ? '+' : ''}{g.toFixed(1)}%</small>}</span></div>
        })}
      </section>
    </>
  )
}
