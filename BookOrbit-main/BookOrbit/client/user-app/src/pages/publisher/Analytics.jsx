import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { analyticsAPI } from '../../services/api'
import { FiTrendingUp, FiDownload, FiEye, FiBookOpen, FiStar } from 'react-icons/fi'

export default function PublisherAnalytics() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsAPI.getPublisher().then(r => setAnalytics(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}</div>
    </div>
  )

  const stats = [
    { icon: FiBookOpen, label: 'Total Books', value: analytics?.stats?.totalBooks || 0, color: 'text-primary-400' },
    { icon: FiDownload, label: 'Total Downloads', value: (analytics?.stats?.totalDownloads || 0).toLocaleString(), color: 'text-cyan-400' },
    { icon: FiEye, label: 'Total Views', value: (analytics?.stats?.totalViews || 0).toLocaleString(), color: 'text-purple-400' },
    { icon: FiTrendingUp, label: 'Total Reads', value: (analytics?.stats?.totalReads || 0).toLocaleString(), color: 'text-amber-400' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      <div className="mb-10">
        <h1 className="font-display font-bold text-3xl text-white">Analytics</h1>
        <p className="text-slate-400 mt-1">Insights into your publishing performance</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {stats.map(({ icon: Icon, label, value, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card p-6">
            <Icon className={`${color} mb-3`} size={24} />
            <p className="font-display font-bold text-3xl text-white">{value}</p>
            <p className="text-slate-500 text-sm mt-1">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Monthly Downloads Chart */}
      {analytics?.downloadsByMonth?.length > 0 && (
        <div className="card p-6 mb-8">
          <h3 className="font-bold text-white mb-6">Downloads (Last 6 Months)</h3>
          <div className="flex items-end gap-2 h-40">
            {analytics.downloadsByMonth.map((m, i) => {
              const max = Math.max(...analytics.downloadsByMonth.map(x => x.count))
              const h = max > 0 ? (m.count / max) * 100 : 0
              const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xs text-slate-500">{m.count}</span>
                  <div className="w-full bg-white/5 rounded-t-lg relative" style={{ height: '100px' }}>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-primary-600 to-primary-400 rounded-t-lg transition-all duration-700"
                      style={{ height: `${h}%` }} />
                  </div>
                  <span className="text-xs text-slate-500">{months[(m._id.month - 1) % 12]}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Top Books Table */}
      {analytics?.books?.length > 0 && (
        <div className="card p-6">
          <h3 className="font-bold text-white mb-6">Book Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-white/10">
                  {['Book', 'Status', 'Downloads', 'Views', 'Reads', 'Rating'].map(h => (
                    <th key={h} className="text-slate-500 text-xs font-medium pb-3 pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {analytics.books.map(book => (
                  <tr key={book._id}>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-10 rounded overflow-hidden bg-dark-card flex-shrink-0">
                          {book.coverImage ? <img src={book.coverImage} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><FiBookOpen className="text-slate-600" size={10} /></div>}
                        </div>
                        <span className="text-white text-sm font-medium max-w-48 truncate">{book.title}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${book.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' : book.status === 'pending' ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'}`}>{book.status}</span>
                    </td>
                    <td className="py-3 pr-4 text-slate-300 text-sm">{book.downloads?.toLocaleString() || 0}</td>
                    <td className="py-3 pr-4 text-slate-300 text-sm">{book.views?.toLocaleString() || 0}</td>
                    <td className="py-3 pr-4 text-slate-300 text-sm">{book.readCount?.toLocaleString() || 0}</td>
                    <td className="py-3 text-sm">
                      <span className="flex items-center gap-1"><FiStar size={12} className="text-amber-400" />{book.averageRating?.toFixed(1) || '0.0'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
