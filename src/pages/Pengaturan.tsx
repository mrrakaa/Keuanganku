import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useData } from '../lib/data'
import { addCategory, addWallet, hapusKategori, hapusSemua, seedDefaults, ubahDoc, ubahWallet } from '../lib/tx'
import { formatRp } from '../lib/format'
import { GROUP_LABEL, KIND_LABEL, type Category, type Group, type Jenis, type Wallet, type WalletKind } from '../lib/types'
import { Judul } from './Pages'

const inp = 'h-11 w-full rounded-xl border border-line bg-bg px-3 font-bold outline-none'
const btn = 'h-11 rounded-xl bg-accent px-4 font-bold text-on-accent disabled:opacity-40'
const sek = 'h-11 rounded-xl border border-line px-4 font-bold'
const editBtn = 'rounded-lg border border-line px-3 py-1 text-xs font-bold'

function BarisKategori({ c, uid, semua }: { c: Category; uid: string; semua: Category[] }) {
  const [buka, setBuka] = useState(false)
  const [nama, setNama] = useState(c.name)
  const [g, setG] = useState<Group>(c.group ?? 'kebutuhan')
  const [b, setB] = useState(String(c.budgetNominal ?? 0))
  const [pesan, setPesan] = useState('')
  const kembar = semua.some((x) => x.id !== c.id && x.type === c.type && x.name.toLowerCase() === nama.trim().toLowerCase())
  const mulai = () => { setNama(c.name); setG(c.group ?? 'kebutuhan'); setB(String(c.budgetNominal ?? 0)); setPesan(''); setBuka(true) }
  const simpan = () => {
    void ubahDoc(uid, 'categories', c.id, c.type === 'expense' ? { name: nama.trim(), group: g, budgetNominal: Number(b || '0') } : { name: nama.trim() })
    setBuka(false)
  }
  const hapus = () => {
    if (!window.confirm(`Hapus kategori ${c.name}?`)) return
    hapusKategori(uid, c.id).then((ok) => { if (!ok) setPesan('Sudah dipakai transaksi. Gunakan Arsipkan.') }).catch(() => setPesan('Gagal menghapus. Cek koneksi.'))
  }
  if (!buka) {
    return (
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 flex-1 truncate">{c.name} <small className="text-muted">{c.type === 'income' ? 'Pemasukan' : GROUP_LABEL[c.group ?? 'kebutuhan']}{c.type === 'expense' && (c.budgetNominal ?? 0) > 0 ? ` · ${formatRp(c.budgetNominal ?? 0)}` : ''}</small></span>
        <button aria-label={`Edit ${c.name}`} onClick={mulai} className={editBtn}>Edit</button>
      </div>
    )
  }
  return (
    <div className="space-y-2 rounded-2xl border border-line bg-bg p-3">
      <input className={inp} aria-label="Nama kategori" value={nama} onChange={(e) => setNama(e.target.value)} />
      {kembar && <p role="alert" className="text-sm text-bahaya">Nama ini sudah dipakai kategori lain.</p>}
      {c.type === 'expense' ? (
        <>
          <select className={inp} aria-label="Kelompok" value={g} onChange={(e) => setG(e.target.value as Group)}>
            {(Object.keys(GROUP_LABEL) as Group[]).map((k) => <option key={k} value={k}>{GROUP_LABEL[k]}</option>)}
          </select>
          <input className={inp} inputMode="numeric" aria-label="Batas budget bulanan" placeholder="Batas budget bulanan" value={b} onChange={(e) => setB(e.target.value.replace(/\D/g, ''))} />
        </>
      ) : <p className="text-sm text-muted">Tipe kategori tidak bisa diubah karena sudah terhubung ke transaksi.</p>}
      <div className="flex gap-2">
        <button className={`${btn} flex-1`} disabled={!nama.trim() || kembar} onClick={simpan}>Simpan</button>
        <button className={sek} onClick={() => setBuka(false)}>Batal</button>
      </div>
      <div className="flex justify-between text-sm">
        <button className="font-bold underline" onClick={() => { void ubahDoc(uid, 'categories', c.id, { active: !c.active }); setBuka(false) }}>{c.active ? 'Arsipkan' : 'Aktifkan kembali'}</button>
        <button className="font-bold text-bahaya underline" onClick={hapus}>Hapus</button>
      </div>
      {pesan && <p role="status" className="text-sm font-bold">{pesan}</p>}
    </div>
  )
}

function BarisWallet({ w, uid, semua }: { w: Wallet; uid: string; semua: Wallet[] }) {
  const [buka, setBuka] = useState(false)
  const [nama, setNama] = useState(w.name)
  const [kind, setKind] = useState<WalletKind>(w.kind)
  const [jenis, setJenis] = useState<Jenis>(w.jenis ?? 'transaksional')
  const [awal, setAwal] = useState(String(w.openingBalance))
  const kembar = semua.some((x) => x.id !== w.id && x.name.toLowerCase() === nama.trim().toLowerCase())
  const mulai = () => { setNama(w.name); setKind(w.kind); setJenis(w.jenis ?? 'transaksional'); setAwal(String(w.openingBalance)); setBuka(true) }
  if (!buka) {
    return (
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 flex-1 truncate">{w.name} <small className="text-muted">{KIND_LABEL[w.kind]}</small></span>
        <b className="font-mono text-sm">{formatRp(w.balance)}</b>
        <button aria-label={`Edit ${w.name}`} onClick={mulai} className={editBtn}>Edit</button>
      </div>
    )
  }
  return (
    <div className="space-y-2 rounded-2xl border border-line bg-bg p-3">
      <input className={inp} aria-label="Nama wallet" value={nama} onChange={(e) => setNama(e.target.value)} />
      {kembar && <p role="alert" className="text-sm text-bahaya">Nama ini sudah dipakai wallet lain.</p>}
      <div className="flex gap-2">
        <select className={inp} aria-label="Jenis wallet" value={kind} onChange={(e) => setKind(e.target.value as WalletKind)}>
          {(Object.keys(KIND_LABEL) as WalletKind[]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
        </select>
        <select className={inp} aria-label="Fungsi" value={jenis} onChange={(e) => setJenis(e.target.value as Jenis)}>
          <option value="transaksional">Transaksional</option><option value="vault">Kantong goal</option>
        </select>
      </div>
      <label className="block"><span className="kicker">Saldo awal</span>
        <input className={`${inp} mt-1`} inputMode="numeric" value={awal} onChange={(e) => setAwal(e.target.value.replace(/\D/g, ''))} />
      </label>
      <p className="text-xs text-muted">Mengubah saldo awal ikut menggeser saldo saat ini dengan selisih yang sama. Saldo sekarang: {formatRp(w.balance)}.</p>
      <div className="flex gap-2">
        <button className={`${btn} flex-1`} disabled={!nama.trim() || kembar} onClick={() => { void ubahWallet(uid, w, { name: nama.trim(), kind, jenis, openingBalance: Number(awal || '0') }); setBuka(false) }}>Simpan</button>
        <button className={sek} onClick={() => setBuka(false)}>Batal</button>
      </div>
      <button className="text-sm font-bold underline" onClick={() => {
        if (w.active && !window.confirm(`Arsipkan ${w.name}? Saldonya tidak ikut dihitung di total dan net worth.`)) return
        void ubahDoc(uid, 'wallets', w.id, { active: !w.active }); setBuka(false)
      }}>{w.active ? 'Arsipkan' : 'Aktifkan kembali'}</button>
    </div>
  )
}

export default function Pengaturan() {
  const { user } = useAuth()
  const { wallets, categories, error } = useData()
  const uid = user?.uid ?? ''
  const [wn, setWn] = useState('')
  const [wk, setWk] = useState<WalletKind>('cash')
  const [wj, setWj] = useState<Jenis>('transaksional')
  const [wb, setWb] = useState('')
  const [cn, setCn] = useState('')
  const [ct, setCt] = useState<'expense' | 'income'>('expense')
  const [cg, setCg] = useState<Group>('kebutuhan')
  const [konfirm, setKonfirm] = useState('')
  const [pesan, setPesan] = useState('')
  const wAktif = wallets.filter((w) => w.active)
  const wArsip = wallets.filter((w) => !w.active)
  const cAktif = categories.filter((c) => c.active)
  const cArsip = categories.filter((c) => !c.active)

  return (
    <>
      <Judul t="Wallet & kategori" s="Atur sumber uang dan pos pengeluaranmu." />
      {error && <p role="alert" className="card mb-3 text-bahaya">{error}</p>}
      {wallets.length === 0 && categories.length === 0 && (
        <div className="card mb-3 space-y-3">
          <p className="text-muted">Punya data di Excel? Pakai impor. Atau mulai cepat dengan data awal umum.</p>
          <Link to="/impor" className="block rounded-xl bg-accent py-3 text-center font-bold text-on-accent">Impor dari Excel</Link>
          <button className="h-11 w-full rounded-xl border border-line font-bold" onClick={() => void seedDefaults(uid)}>Isi data awal umum</button>
        </div>
      )}
      <section className="card mb-3 space-y-2">
        <p className="kicker">Wallet</p>
        {wAktif.map((w) => <BarisWallet key={w.id} w={w} uid={uid} semua={wallets} />)}
        {wArsip.length > 0 && (
          <details><summary className="cursor-pointer text-sm text-muted">Diarsipkan ({wArsip.length})</summary>
            <div className="mt-2 space-y-2">{wArsip.map((w) => <BarisWallet key={w.id} w={w} uid={uid} semua={wallets} />)}</div>
          </details>
        )}
        <input className={inp} placeholder="Nama wallet baru" aria-label="Nama wallet baru" value={wn} onChange={(e) => setWn(e.target.value)} />
        <div className="flex gap-2">
          <select className={inp} aria-label="Jenis wallet baru" value={wk} onChange={(e) => setWk(e.target.value as WalletKind)}>
            {(Object.keys(KIND_LABEL) as WalletKind[]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
          </select>
          <select className={inp} aria-label="Fungsi wallet baru" value={wj} onChange={(e) => setWj(e.target.value as Jenis)}>
            <option value="transaksional">Transaksional</option><option value="vault">Kantong goal</option>
          </select>
        </div>
        <input className={inp} inputMode="numeric" placeholder="Saldo awal" aria-label="Saldo awal wallet baru" value={wb} onChange={(e) => setWb(e.target.value.replace(/\D/g, ''))} />
        <button className={btn} disabled={!wn.trim()} onClick={() => { void addWallet(uid, wn.trim(), wk, wj, Number(wb || '0')); setWn(''); setWb('') }}>Tambah wallet</button>
      </section>
      <section className="card mb-3 space-y-2">
        <p className="kicker">Kategori</p>
        {cAktif.map((c) => <BarisKategori key={c.id} c={c} uid={uid} semua={categories} />)}
        {cArsip.length > 0 && (
          <details><summary className="cursor-pointer text-sm text-muted">Diarsipkan ({cArsip.length})</summary>
            <div className="mt-2 space-y-2">{cArsip.map((c) => <BarisKategori key={c.id} c={c} uid={uid} semua={categories} />)}</div>
          </details>
        )}
        <input className={inp} placeholder="Nama kategori baru" aria-label="Nama kategori baru" value={cn} onChange={(e) => setCn(e.target.value)} />
        <div className="flex gap-2">
          <select className={inp} aria-label="Tipe kategori baru" value={ct} onChange={(e) => setCt(e.target.value as 'expense' | 'income')}>
            <option value="expense">Pengeluaran</option><option value="income">Pemasukan</option>
          </select>
          {ct === 'expense' && (
            <select className={inp} aria-label="Kelompok kategori baru" value={cg} onChange={(e) => setCg(e.target.value as Group)}>
              {(Object.keys(GROUP_LABEL) as Group[]).map((g) => <option key={g} value={g}>{GROUP_LABEL[g]}</option>)}
            </select>
          )}
        </div>
        <button className={btn} disabled={!cn.trim()} onClick={() => { void addCategory(uid, cn.trim(), ct, ct === 'expense' ? cg : null); setCn('') }}>Tambah kategori</button>
      </section>
      <section className="card space-y-2 border-bahaya/50">
        <p className="kicker text-bahaya">Hapus semua data</p>
        <p className="text-sm text-muted">Menghapus wallet, kategori, transaksi, template, dan ringkasan di akun ini. Tidak bisa dibatalkan. Buat cadangan dulu di Ekspor & cadangan.</p>
        <input className={inp} aria-label="Ketik HAPUS untuk konfirmasi" placeholder="Ketik HAPUS" value={konfirm} onChange={(e) => setKonfirm(e.target.value)} />
        <button disabled={konfirm !== 'HAPUS'} className="h-11 w-full rounded-xl bg-bahaya font-bold text-white disabled:opacity-40" onClick={() => { setPesan('Menghapus…'); hapusSemua(uid).then(() => { setKonfirm(''); setPesan('Semua data terhapus.') }).catch(() => setPesan('Gagal menghapus.')) }}>Hapus semua data</button>
        {pesan && <p role="status" className="font-bold">{pesan}</p>}
      </section>
    </>
  )
}
