import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FiGrid, FiUsers, FiBookOpen, FiFlag, FiTag,
  FiLogOut, FiMenu, FiX, FiShield, FiBarChart2
} from 'react-icons/fi'

const NAV = [
  { to: '/dashboard', icon: FiGrid, label: 'Dashboard' },
  { to: '/books', icon: FiBookOpen, label: 'Books' },
  { to: '/users', icon: FiUsers, label: 'Users' },
  { to: '/reports', icon: FiFlag, label: 'Reports' },
  { to: '/categories', icon: FiTag, label: 'Categories' },
  { to: '/analytics', icon: FiBarChart2, label: 'Analytics' },
]

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen flex bg-[#0a0a1a]">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-60 glass-dark border-r border-white/5 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        {/* Logo */}
        <div className="p-5 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center">
              <FiShield className="text-white" size={18} />
            </div>
            <div>
              <p className="font-display font-bold text-white text-sm">BookOrbit</p>
              <p className="text-indigo-400 text-xs">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(({ to, icon: Icon, label }) => {
            const active = location.pathname === to || location.pathname.startsWith(to + '/')
            return (
              <Link key={to} to={to} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${active ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
                <Icon size={17} />{label}
              </Link>
            )
          })}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
              {user?.name?.[0]}
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <p className="text-slate-500 text-xs">Administrator</p>
            </div>
          </div>
          <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-red-400 hover:bg-red-500/10 text-sm transition-all">
            <FiLogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Overlay mobile */}
      {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}

      {/* Main */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-30 glass-dark border-b border-white/5 px-6 py-4 flex items-center justify-between">
          <button onClick={() => setOpen(true)} className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <FiMenu size={20} />
          </button>
          <div className="flex-1 lg:flex-none">
            <h1 className="text-white font-semibold capitalize">{location.pathname.replace('/', '') || 'Dashboard'}</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400">● Live</span>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
