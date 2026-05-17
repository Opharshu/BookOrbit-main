import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { booksAPI, userAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { BookCard } from '../components/common/BookCard'
import toast from 'react-hot-toast'
import { FiArrowLeft, FiBookOpen, FiUsers, FiDownload, FiExternalLink } from 'react-icons/fi'
import { HiCheckBadge } from 'react-icons/hi2'

export default function PublisherProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const [publisher, setPublisher] = useState(null)
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [following, setFollowing] = useState(false)
  const [followLoading, setFollowLoading] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    const fetchData = async () => {
      setLoading(true)
      try {
        // Fetch publisher profile + their books in parallel
        const [userRes, booksRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_URL || '/api'}/users/${id}`).then(r => r.json()),
          booksAPI.getPublisherBooks(id),
        ])
        if (!userRes.success) throw new Error('Not found')
        setPublisher(userRes.user)
        setBooks(booksRes.data.books || [])
        // Check if current user follows this publisher
        if (isAuthenticated && user) {
          const follows = userRes.user.publisherInfo?.followers?.includes(user._id)
          setFollowing(!!follows)
        }
      } catch {
        toast.error('Publisher not found')
        navigate('/explore')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  const handleFollow = async () => {
    if (!isAuthenticated) return navigate('/login')
    setFollowLoading(true)
    try {
      const { data } = await userAPI.follow(id)
      setFollowing(data.following)
      setPublisher(prev => ({
        ...prev,
        publisherInfo: {
          ...prev.publisherInfo,
          followers: data.following
            ? [...(prev.publisherInfo?.followers || []), user._id]
            : (prev.publisherInfo?.followers || []).filter(f => f !== user._id)
        }
      }))
      toast.success(data.following ? 'Following publisher!' : 'Unfollowed')
    } catch { toast.error('Failed') }
    finally { setFollowLoading(false) }
  }

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
      <div className="skeleton h-48 rounded-2xl mb-8" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => <div key={i} className="skeleton aspect-[2/3] rounded-xl" />)}
      </div>
    </div>
  )

  if (!publisher) return null

  const info = publisher.publisherInfo || {}
  const followerCount = info.followers?.length || 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
        <FiArrowLeft size={16} /> Back
      </button>

      {/* Publisher Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="card p-8 mb-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center flex-shrink-0">
            {publisher.avatar ? (
              <img src={publisher.avatar} alt={publisher.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-white text-3xl font-bold">{publisher.name?.[0]?.toUpperCase()}</span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="font-display font-bold text-2xl text-white">
                {info.publisherName || publisher.name}
              </h1>
              {info.isVerified && (
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-500/15 border border-primary-500/30">
                  <HiCheckBadge className="text-primary-400" size={14} />
                  <span className="text-primary-400 text-xs font-medium">Verified</span>
                </div>
              )}
            </div>
            {(info.description || publisher.bio) && (
              <p className="text-slate-400 text-sm leading-relaxed max-w-2xl mb-4">
                {info.description || publisher.bio}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-5 text-sm text-slate-500">
              <span className="flex items-center gap-1.5"><FiBookOpen size={14} />{books.length} book{books.length !== 1 ? 's' : ''}</span>
              <span className="flex items-center gap-1.5"><FiUsers size={14} />{followerCount} follower{followerCount !== 1 ? 's' : ''}</span>
              <span className="flex items-center gap-1.5"><FiDownload size={14} />{info.totalDownloads?.toLocaleString() || 0} downloads</span>
              {publisher.website && (
                <a href={publisher.website} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary-400 hover:text-primary-300 transition-colors">
                  <FiExternalLink size={13} /> Website
                </a>
              )}
            </div>
          </div>

          {/* Follow Button */}
          {isAuthenticated && user?._id !== id && (
            <button
              onClick={handleFollow}
              disabled={followLoading}
              className={`flex-shrink-0 px-6 py-2.5 rounded-xl font-medium text-sm transition-all disabled:opacity-50 ${
                following
                  ? 'bg-white/10 text-white border border-white/10 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20'
                  : 'btn-primary'
              }`}
            >
              {followLoading ? '...' : following ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
      </motion.div>

      {/* Books Grid */}
      <div>
        <h2 className="font-display font-bold text-xl text-white mb-6">
          Published Books
          <span className="text-slate-500 font-normal text-base ml-2">({books.length})</span>
        </h2>

        {books.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <p className="text-5xl mb-4">📚</p>
            <p>No published books yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {books.map((book, i) => <BookCard key={book._id} book={book} index={i} />)}
          </div>
        )}
      </div>
    </div>
  )
}
