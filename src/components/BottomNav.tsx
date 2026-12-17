import { Link, NavLink } from 'react-router-dom'

const tab = ({ isActive }: { isActive: boolean }) =>
  `flex flex-col items-center gap-1 px-2.5 py-1 text-[10px] font-medium transition ${isActive ? 'text-white' : 'text-zinc-500'}`

export default function BottomNav({ onOpenMenu }: { onOpenMenu: () => void }) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[#232327] bg-[#111113]/95 px-2 pt-2 backdrop-blur-md md:hidden"
      style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
    >
      <NavLink to="/" end className={tab}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-5 w-5"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>
        <span>Dashboard</span>
      </NavLink>
      <NavLink to="/transaksi" className={tab}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-5 w-5"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z" /><path d="M8 8h8M8 12h8" /></svg>
        <span>Transaksi</span>
      </NavLink>
      <Link
        to="/tambah"
        aria-label="Tambah transaksi"
        className="-mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl font-bold text-[#0A0A0B] shadow-lg shadow-black/50"
      >
        +
      </Link>
      <NavLink to="/dompet" className={tab}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-5 w-5"><path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" /><path d="M16 12h5v4h-5a2 2 0 1 1 0-4z" /></svg>
        <span>Dompet</span>
      </NavLink>
      <button type="button" onClick={onOpenMenu} className="flex flex-col items-center gap-1 px-2.5 py-1 text-[10px] font-medium text-zinc-500">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-5 w-5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
        <span>Menu</span>
      </button>
    </nav>
  )
}
