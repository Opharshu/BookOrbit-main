import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { userAPI, recommendAPI } from '../../services/api'
import { BookCard, BookCardSkeleton } from '../../components/common/BookCard'
import { FiBookOpen, FiBookmark, FiDownload, FiClock, FiStar, FiTrendingUp } from 'react-icons/fi'
import { HiSparkles, HiLightningBolt } from 'react-icons/hi'

const TABS = [
  { id: 'overview', label: 'Overview', icon: FiTrendingUp },
  { id: 'reading', label: 'Reading', icon: FiBookOpen },
  { id: 'bookmarks', label: 'Bookmarks', icon: FiBookmark },
  { id: 'downloads', label: 'Downloads', icon: FiDownload },
  { id: 'recommendations', label: 'For You', icon: HiSparkles },
]

export default function ReaderDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('overview')
  const [bookmarks, setBookmarks] = useState([])
  const [history, setHistory] = useState([])
  const [downloads, setDownloads] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      try {
        const [bm, hist, dl, recs] = await Promise.all([
          userAPI.getBookmarks(),
          userAPI.getReadingHistory(),
          userAPI.getDownloads(),
          recommendAPI.get(),
        ])
        setBookmarks(bm.data.bookmarks)
        setHistory(hist.data.history)
        setDownloads(dl.data.downloads)
        setRecommendations(recs.data.recommendations)
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    fetchAll()
  }, [])

  const stats = [
    { icon: FiBookOpen, label: 'Books Read', value: history.filter(h => h.isCompleted).length, color: 'text-primary-400' },
    { icon: FiBookmark, label: 'Bookmarked', value: bookmarks.length, color: 'text-amber-400' },
    { icon: FiDownload, label: 'Downloaded', value: downloads.length, color: 'text-cyan-400' },
    { icon: HiLightningBolt, label: 'Orbit Score', value: user?.readerInfo?.orbitScore || 0, color: 'text-rose-400' },
    { icon: FiStar, label: 'Day Streak', value: `${user?.readerInfo?.currentStreak || 0}🔥`, color: 'text-orange-400' },
  ]

  const inProgress = history.filter(h => !h.isCompleted && h.progressPercent > 0)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center text-white text-2xl font-bold shadow-lg">
            {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full rounded-2xl object-cover" /> : user?.name?.[0]}
          </div>
          <div>
            <h1 className="font-display font-bold text-3xl text-white">Hello, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-slate-400 capitalize">{user?.role} • Member since {new Date(user?.createdAt).getFullYear()}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {stats.map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card p-5">
              <Icon className={`${color} mb-3`} size={24} />
              <p className="font-display font-bold text-2xl text-white">{value}</p>
              <p className="text-slate-500 text-sm">{label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/10 mb-8 overflow-x-auto">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-all border-b-2 -mb-px ${
              tab === t.id ? 'border-primary-500 text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}>
            <t.icon size={15} />{t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => <BookCardSkeleton key={i} />)}
        </div>
      ) : (
        <>
          {/* Overview Tab */}
          {tab === 'overview' && (
            <div className="space-y-10">
              {inProgress.length > 0 && (
                <div>
                  <h2 className="text-white font-bold text-xl mb-5 flex items-center gap-2"><FiClock className="text-primary-400" /> Continue Reading</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {inProgress.slice(0, 3).map(item => (
                      <Link key={item._id} to={`/read/${item.book._id}`} className="card p-4 flex gap-4 hover:border-primary-500/50">
                        <div className="w-16 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-dark-card">
                          {item.book.coverImage ? <img src={item.book.coverImage} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><FiBookOpen className="text-slate-600" /></div>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium text-sm truncate">{item.book.title}</p>
                          <p className="text-slate-500 text-xs mb-3">{item.book.author}</p>
                          <div className="w-full bg-white/5 rounded-full h-1.5 mb-1">
                            <div className="bg-primary-500 h-1.5 rounded-full" style={{ width: `${item.progressPercent}%` }} />
                          </div>
                          <p className="text-slate-600 text-xs">{item.progressPercent}% complete</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {recommendations.length > 0 && (
                <div>
                  <h2 className="text-white font-bold text-xl mb-5 flex items-center gap-2"><HiSparkles className="text-amber-400" /> Recommended for You</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {recommendations.slice(0, 6).map((book, i) => <BookCard key={book._id} book={book} index={i} />)}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Reading History Tab */}
          {tab === 'reading' && (
            <div>
              {history.length === 0 ? (
                <EmptyState emoji="📖" title="No reading history" desc="Start reading a book to track your progress" link="/explore" linkText="Explore Books" />
              ) : (
                <div className="space-y-3">
                  {history.map(item => (
                    <Link key={item._id} to={`/read/${item.book._id}`} className="card p-4 flex items-center gap-4 hover:border-primary-500/50 block">
                      <div className="w-12 h-16 rounded overflow-hidden flex-shrink-0 bg-dark-card">
                        {item.book.coverImage ? <img src={item.book.coverImage} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><FiBookOpen className="text-slate-600 text-xs" /></div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">{item.book.title}</p>
                        <p className="text-slate-500 text-xs">{item.book.author}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex-1 bg-white/5 rounded-full h-1">
                            <div className="bg-primary-500 h-1 rounded-full" style={{ width: `${item.progressPercent}%` }} />
                          </div>
                          <span className="text-slate-500 text-xs flex-shrink-0">{item.progressPercent}%</span>
                        </div>
                      </div>
                      <div className="text-right hidden sm:block flex-shrink-0">
                        {item.isCompleted ? <span className="text-xs text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full">Completed ✓</span> : <span className="text-xs text-slate-500">{new Date(item.lastReadAt).toLocaleDateString()}</span>}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Bookmarks Tab */}
          {tab === 'bookmarks' && (
            <div>
              {bookmarks.length === 0 ? (
                <EmptyState emoji="🔖" title="No bookmarks yet" desc="Bookmark books to save them for later" link="/explore" linkText="Find Books" />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {bookmarks.map((bm, i) => bm.book && <BookCard key={bm._id} book={bm.book} index={i} />)}
                </div>
              )}
            </div>
          )}

          {/* Downloads Tab */}
          {tab === 'downloads' && (
            <div>
              {downloads.length === 0 ? (
                <EmptyState emoji="📥" title="No downloads yet" desc="Download books to read offline" link="/explore" linkText="Explore Books" />
              ) : (
                <div className="space-y-3">
                  {downloads.map(dl => dl.book && (
                    <div key={dl._id} className="card p-4 flex items-center gap-4">
                      <div className="w-12 h-16 rounded overflow-hidden flex-shrink-0 bg-dark-card">
                        {dl.book.coverImage ? <img src={dl.book.coverImage} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><FiDownload className="text-slate-600 text-xs" /></div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">{dl.book.title}</p>
                        <p className="text-slate-500 text-xs">{dl.book.author}</p>
                      </div>
                      <span className="text-slate-600 text-xs hidden sm:block">{new Date(dl.downloadedAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Recommendations Tab */}
          {tab === 'recommendations' && (
            <div>
              <div className="flex items-center gap-3 mb-8 p-4 card border-primary-500/20">
                <HiSparkles className="text-amber-400" size={24} />
                <div>
                  <p className="text-white font-medium">AI-Powered Recommendations</p>
                  <p className="text-slate-500 text-sm">Based on your reading history and preferences</p>
                </div>
              </div>
              {recommendations.length === 0 ? (
                <EmptyState emoji="✨" title="Read more to get recommendations" desc="Our AI learns from your reading habits" link="/explore" linkText="Start Reading" />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {recommendations.map((book, i) => <BookCard key={book._id} book={book} index={i} />)}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function EmptyState({ emoji, title, desc, link, linkText }) {
  return (
    <div className="text-center py-20">
      <p className="text-6xl mb-4">{emoji}</p>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-slate-500 mb-6">{desc}</p>
      <Link to={link} className="btn-primary">{linkText}</Link>
    </div>
  )
}
