import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { analyticsAPI } from '../../services/api'
import { FiBookOpen, FiDownload, FiEye, FiUsers, FiPlus, FiTrendingUp, FiStar } from 'react-icons/fi'
import { HiCheckBadge } from 'react-icons/hi2'

export default function PublisherDashboard() {
  const { user } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsAPI.getPublisher().then(r => setAnalytics(r.data)).catch(()=>{}).finally(() => setLoading(false))
  }, [])

  const stats = analytics ? [
    { icon: FiBookOpen, label: 'Total Books', value: analytics.stats.totalBooks, color: 'from-primary-600 to-primary-800', text: 'text-primary-300' },
    { icon: FiDownload, label: 'Total Downloads', value: analytics.stats.totalDownloads.toLocaleString(), color: 'from-cyan-600 to-cyan-800', text: 'text-cyan-300' },
    { icon: FiEye, label: 'Total Views', value: analytics.stats.totalViews.toLocaleString(), color: 'from-purple-600 to-purple-800', text: 'text-purple-300' },
    { icon: FiUsers, label: 'Followers', value: user?.publisherInfo?.followers?.length || 0, color: 'from-rose-600 to-rose-800', text: 'text-rose-300' },
  ] : []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="font-display font-bold text-3xl text-white">Publisher Dashboard</h1>
            {user?.publisherInfo?.isVerified && (
              <HiCheckBadge className="text-primary-400" size={24} title="Verified Publisher" />
            )}
          </div>
          <p className="text-slate-400">{user?.publisherInfo?.publisherName || user?.name}</p>
        </div>
        <Link to="/publisher/upload" className="btn-primary flex items-center gap-2 self-start">
          <FiPlus size={18} /> Upload New Book
        </Link>
      </motion.div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {stats.map(({ icon: Icon, label, value, color, text }) => (
            <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className={`bg-gradient-to-br ${color} rounded-2xl p-5 border border-white/10`}>
              <Icon className={text} size={24} />
              <p className="font-display font-bold text-3xl text-white mt-3">{value}</p>
              <p className={`${text} text-sm mt-1`}>{label}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {[
          { to: '/publisher/upload', icon: FiPlus, label: 'Upload Book', desc: 'Share a new book with the world', color: 'border-primary-500/30 hover:border-primary-500/60' },
          { to: '/publisher/books', icon: FiBookOpen, label: 'Manage Books', desc: 'Edit, update, or remove your books', color: 'border-cyan-500/30 hover:border-cyan-500/60' },
          { to: '/publisher/analytics', icon: FiTrendingUp, label: 'View Analytics', desc: 'Deep dive into your stats', color: 'border-purple-500/30 hover:border-purple-500/60' },
        ].map(item => (
          <Link key={item.to} to={item.to} className={`card p-6 ${item.color} transition-all group`}>
            <item.icon className="text-slate-400 group-hover:text-white mb-3 transition-colors" size={24} />
            <p className="font-semibold text-white mb-1">{item.label}</p>
            <p className="text-slate-500 text-sm">{item.desc}</p>
          </Link>
        ))}
      </div>

      {/* Top Books */}
      {analytics?.books?.length > 0 && (
        <div>
          <h2 className="font-bold text-xl text-white mb-5 flex items-center gap-2"><FiTrendingUp className="text-primary-400" /> Your Top Books</h2>
          <div className="space-y-3">
            {analytics.books.slice(0, 8).map((book, i) => (
              <div key={book._id} className="card p-4 flex items-center gap-4">
                <span className="text-slate-600 font-bold text-sm w-6 flex-shrink-0">#{i + 1}</span>
                <div className="w-10 h-14 rounded overflow-hidden flex-shrink-0 bg-dark-card">
                  {book.coverImage ? <img src={book.coverImage} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><FiBookOpen className="text-slate-600 text-xs" /></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">{book.title}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-slate-500 text-xs flex items-center gap-1"><FiStar size={11} className="text-amber-400" /> {book.averageRating?.toFixed(1)}</span>
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-6 text-sm flex-shrink-0">
                  <div className="text-center">
                    <p className="font-bold text-white">{book.downloads?.toLocaleString()}</p>
                    <p className="text-slate-500 text-xs">Downloads</p>
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-white">{book.views?.toLocaleString()}</p>
                    <p className="text-slate-500 text-xs">Views</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${
                  book.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' :
                  book.status === 'pending' ? 'bg-amber-500/10 text-amber-400' :
                  'bg-red-500/10 text-red-400'
                }`}>{book.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
