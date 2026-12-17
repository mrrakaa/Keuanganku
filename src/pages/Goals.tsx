import { useState } from 'react'
import { useAuth } from '../lib/auth'
import { useData } from '../lib/data'
import { hapusDoc, tambahDoc, ubahDoc, useFin } from '../lib/fin'
import { rataBulanan } from '../lib/skor'
import { formatRp, todayWIB } from '../lib/format'
import type { Goal } from '../lib/types'
import { Link } from 'react-router-dom'
import { Judul } from './Pages'

const inp = 'h-11 w-full rounded-xl border border-line bg-bg px-3 font-bold outline-none'

export default function Goals() {
  const { user } = useAuth()
  const uid = user?.uid ?? ''
  const { wallets } = useData()
  const fin = useFin(uid)
  const { avgNet } = rataBulanan(fin.summaries)
  const [nama, setNama] = useState('')
  const [wid, setWid] = useState('')
  const [target, setTarget] = useState('')
  const [tenggat, setTenggat] = useState('')
  const [darurat, setDarurat] = useState(false)

  const [editing, setEditing] = useState<Goal | null>(null)
  const [eNama, setENama] = useState('')
  const [eWid, setEWid] = useState('')
  const [eTarget, setETarget] = useState('')
  const [eTenggat, setETenggat] = useState('')
  const [eDarurat, setEDarurat] = useState(false)

  const aktif = wallets.filter((w) => w.active)
  const today = todayWIB()
  const hari = (d: string) => Math.max(0, Math.round((Date.parse(`${d}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000))

  const bukaEdit = (g: Goal) => {
    setEditing(g)
    setENama(g.name)
    setEWid(g.walletId)
    setETarget(String(g.targetAmount))
    setETenggat(g.deadline ?? '')
    setEDarurat(g.darurat)
  }

  return (
    <>
      <Judul t="Goals" s="Mimpi besar, mulai dari recehan." />
      {fin.error && <p role="alert" className="card mb-3 text-bahaya">{fin.error}</p>}
      {fin.goals.length === 0 && <p className="card mb-3 text-muted">Belum ada goal. Tautkan goal ke satu wallet (misalnya kantong goal), lalu setor lewat Transfer.</p>}
      {fin.goals.map((g) => {
        const w = wallets.find((x) => x.id === g.walletId)
        const kumpul = Math.max(0, w?.balance ?? 0)
        const pct = g.targetAmount > 0 ? Math.min(100, (kumpul / g.targetAmount) * 100) : 0
        const sisa = g.deadline ? hari(g.deadline) : null
        const perBulan = sisa !== null && sisa > 0 ? Math.max(g.targetAmount - kumpul, 0) / Math.max(sisa / 30, 1) : null
        const status = kumpul >= g.targetAmount ? 'Tercapai' : perBulan === null ? 'Tanpa tenggat' : avgNet >= perBulan ? 'On track' : 'Perlu nabung lebih'
        return (
          <section key={g.id} className="card mb-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <b className="text-lg">{g.name}</b>
                {g.darurat && <span className="ml-2 rounded-lg bg-line px-2 py-0.5 text-xs font-bold">Dana darurat</span>}
                <p className="truncate text-sm text-muted">{w?.name ?? 'Wallet tidak ditemukan'}{g.deadline ? ` · ${g.deadline}` : ''}</p>
              </div>
              <button onClick={() => bukaEdit(g)} className="shrink-0 rounded-xl border border-line bg-bg px-3 py-1.5 text-xs font-bold">Edit</button>
            </div>
            <p className="mt-3 font-mono text-xl font-bold">{formatRp(kumpul)} <small className="text-sm font-normal text-muted">dari {formatRp(g.targetAmount)}</small></p>
            <div role="progressbar" aria-label={g.name} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} /></div>
            <div className="mt-2 flex items-center justify-between gap-2 text-sm">
              <span className="text-muted">{Math.round(pct)}% · {status}{perBulan !== null && kumpul < g.targetAmount ? ` · butuh ${formatRp(Math.round(perBulan))}/bulan` : ''}</span>
              <Link to={`/tambah?tipe=transfer&ke=${g.walletId}`} className="shrink-0 rounded-xl bg-accent px-3.5 py-1.5 font-bold text-on-accent">Setor</Link>
            </div>
          </section>
        )
      })}
      <section className="card space-y-2">
        <p className="kicker">Goal baru</p>
        <input className={inp} placeholder="Nama goal" aria-label="Nama goal" value={nama} onChange={(e) => setNama(e.target.value)} />
        <select className={inp} aria-label="Wallet tertaut" value={wid} onChange={(e) => setWid(e.target.value)}>
          <option value="">Pilih wallet tertaut</option>
          {aktif.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        <input className={inp} inputMode="numeric" placeholder="Target nominal" aria-label="Target nominal" value={target} onChange={(e) => setTarget(e.target.value.replace(/\D/g, ''))} />
        <label className="block"><span className="kicker">Tenggat (opsional)</span><input type="date" className={`${inp} mt-1`} value={tenggat} onChange={(e) => setTenggat(e.target.value)} /></label>
        <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={darurat} onChange={(e) => setDarurat(e.target.checked)} /> Tandai sebagai dana darurat (dipakai di skor kesehatan)</label>
        <button disabled={!nama.trim() || !wid || !target} className="h-11 w-full rounded-xl bg-accent font-bold text-on-accent disabled:opacity-40"
          onClick={() => { void tambahDoc(uid, 'goals', { name: nama.trim(), walletId: wid, targetAmount: Number(target), deadline: tenggat || null, darurat }); setNama(''); setWid(''); setTarget(''); setTenggat(''); setDarurat(false) }}>Tambah goal</button>
      </section>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={() => setEditing(null)}>
          <div className="w-full max-w-md space-y-3 rounded-t-3xl bg-surface p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <b className="text-lg">Edit Goal</b>
              <button onClick={() => setEditing(null)} className="rounded-full border border-line px-3 py-1 text-xs font-bold">Tutup</button>
            </div>
            <input className={inp} placeholder="Nama goal" value={eNama} onChange={(e) => setENama(e.target.value)} />
            <select className={inp} value={eWid} onChange={(e) => setEWid(e.target.value)}>
              {aktif.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
            <input className={inp} inputMode="numeric" placeholder="Target nominal" value={eTarget} onChange={(e) => setETarget(e.target.value.replace(/\D/g, ''))} />
            <label className="block"><span className="kicker">Tenggat (opsional)</span><input type="date" className={`${inp} mt-1`} value={eTenggat} onChange={(e) => setETenggat(e.target.value)} /></label>
            <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={eDarurat} onChange={(e) => setEDarurat(e.target.checked)} /> Tandai sebagai dana darurat</label>
            <div className="flex gap-2 pt-1">
              <button className="rounded-xl bg-bahaya/15 px-4 py-2.5 text-xs font-bold text-bahaya" onClick={() => { void hapusDoc(uid, 'goals', editing.id); setEditing(null) }}>Hapus</button>
              <button disabled={!eNama.trim() || !eWid || !eTarget} className="flex-1 rounded-xl bg-accent py-2.5 text-sm font-bold text-on-accent disabled:opacity-40"
                onClick={() => { void ubahDoc(uid, 'goals', editing.id, { name: eNama.trim(), walletId: eWid, targetAmount: Number(eTarget), deadline: eTenggat || null, darurat: eDarurat }); setEditing(null) }}>Simpan</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
