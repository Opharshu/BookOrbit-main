import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { adminAPI } from '../services/api'
import { FiUsers, FiBookOpen, FiDownload, FiFlag, FiClock, FiTrendingUp } from 'react-icons/fi'
import { HiExclamationTriangle } from 'react-icons/hi2'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { adminAPI.getDashboard().then(r => setData(r.data)).finally(() => setLoading(false)) }, [])

  if (loading) return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">{[...Array(8)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl bg-white/5 animate-pulse" />)}</div>
    </div>
  )

  const stats = [
    { label: 'Total Users', value: data?.stats?.totalUsers, icon: FiUsers, color: 'from-indigo-600 to-indigo-800', sub: `+${data?.stats?.newUsers} this week` },
    { label: 'Total Books', value: data?.stats?.totalBooks, icon: FiBookOpen, color: 'from-cyan-600 to-cyan-800', sub: `+${data?.stats?.newBooks} this week` },
    { label: 'Total Downloads', value: data?.stats?.totalDownloads?.toLocaleString(), icon: FiDownload, color: 'from-purple-600 to-purple-800', sub: 'All time' },
    { label: 'Reports', value: data?.stats?.totalReports, icon: FiFlag, color: 'from-rose-600 to-rose-800', sub: `${data?.stats?.pendingReports} pending` },
  ]

  const alerts = [
    data?.stats?.pendingBooks > 0 && { type: 'warning', msg: `${data.stats.pendingBooks} books awaiting approval`, link: '/books' },
    data?.stats?.pendingReports > 0 && { type: 'danger', msg: `${data.stats.pendingReports} unresolved reports`, link: '/reports' },
  ].filter(Boolean)

  return (
    <div className="space-y-6">
      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((a, i) => (
            <div key={i} className={`flex items-center gap-3 p-4 rounded-xl border ${a.type === 'danger' ? 'bg-red-500/10 border-red-500/20 text-red-300' : 'bg-amber-500/10 border-amber-500/20 text-amber-300'}`}>
              <HiExclamationTriangle size={18} />
              <span className="text-sm">{a.msg}</span>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, sub }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className={`bg-gradient-to-br ${color} rounded-2xl p-5 border border-white/10`}>
            <Icon className="text-white/60 mb-3" size={22} />
            <p className="font-display font-black text-3xl text-white">{value}</p>
            <p className="text-white/70 text-sm mt-1">{label}</p>
            <p className="text-white/40 text-xs mt-0.5">{sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Top Books */}
      {data?.topBooks?.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-white flex items-center gap-2"><FiTrendingUp className="text-indigo-400" /> Top Books by Downloads</h2>
            <a href="/analytics" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">View full analytics →</a>
          </div>
          <div className="space-y-3">
            {data.topBooks.map((book, i) => (
              <div key={book._id} className="flex items-center gap-4 py-2 border-b border-white/5 last:border-0">
                <span className="text-slate-600 font-bold text-sm w-5">#{i+1}</span>
                <div className="w-9 h-12 rounded overflow-hidden bg-white/5 flex-shrink-0">
                  {book.coverImage ? <img src={book.coverImage} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><FiBookOpen className="text-slate-600" size={10} /></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{book.title}</p>
                  <p className="text-slate-500 text-xs">{book.author}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-white text-sm font-bold">{book.downloads?.toLocaleString()}</p>
                  <p className="text-slate-500 text-xs">downloads</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
