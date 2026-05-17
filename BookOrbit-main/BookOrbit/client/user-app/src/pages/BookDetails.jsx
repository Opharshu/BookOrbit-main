import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { booksAPI, reviewsAPI, userAPI, reportsAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { StarRating, BookCard } from '../components/common/BookCard'
import toast from 'react-hot-toast'
import { QRCodeSVG } from 'qrcode.react'
import {
  FiBookOpen, FiDownload, FiBookmark, FiShare2, FiFlag,
  FiStar, FiUser, FiCalendar, FiGlobe, FiFileText, FiArrowLeft
} from 'react-icons/fi'
import { HiCheckBadge } from 'react-icons/hi2'

export default function BookDetails() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const [book, setBook] = useState(null)
  const [reviews, setReviews] = useState([])
  const [similar, setSimilar] = useState([])
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' })
  const [submittingReview, setSubmittingReview] = useState(false)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportForm, setReportForm] = useState({ type: 'inappropriate', description: '' })
  const [submittingReport, setSubmittingReport] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const isPublisherOwner = user && book?.publisher?._id?.toString() === user._id

  useEffect(() => {
    window.scrollTo(0, 0)
    fetchBook()
  }, [slug])

  const fetchBook = async () => {
    setLoading(true)
    try {
      const { data } = await booksAPI.getOne(slug)
      setBook(data.book)
      setIsBookmarked(data.isBookmarked)
      const [revRes, simRes] = await Promise.all([
        reviewsAPI.getByBook(data.book._id),
        booksAPI.getAll({ category: data.book.category?._id, limit: 6 }),
      ])
      setReviews(revRes.data.reviews)
      setSimilar(simRes.data.books.filter(b => b._id !== data.book._id).slice(0, 5))
    } catch { navigate('/explore') }
    finally { setLoading(false) }
  }

  const handleRead = async () => {
    if (!isAuthenticated) return navigate('/login')
    try {
      await booksAPI.read(book._id)
      navigate(`/read/${book._id}`)
    } catch { toast.error('Failed to start reading') }
  }

  const handleDownload = async () => {
    if (!isAuthenticated) return navigate('/login')
    setDownloading(true)
    try {
      const { data } = await booksAPI.download(book._id)
      if (!data.downloadUrl) {
        toast.error('No download URL available')
        return
      }
      // The backend now formats the Cloudinary URL correctly for download
      const downloadUrl = data.downloadUrl;
      window.open(downloadUrl, '_blank')
      toast.success('Download started!')
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Download failed')
    }
    finally { setDownloading(false) }
  }

  const handleBookmark = async () => {
    if (!isAuthenticated) return navigate('/login')
    try {
      const { data } = await userAPI.toggleBookmark(book._id)
      setIsBookmarked(data.bookmarked)
      toast.success(data.bookmarked ? 'Bookmarked!' : 'Bookmark removed')
    } catch { toast.error('Failed') }
  }

  const handleShare = () => {
    navigator.share?.({ title: book.title, url: window.location.href }) ||
      navigator.clipboard.writeText(window.location.href).then(() => toast.success('Link copied!'))
  }

  const submitReport = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) return navigate('/login')
    if (!reportForm.description.trim()) return toast.error('Please describe the issue')
    setSubmittingReport(true)
    try {
      await reportsAPI.submit({ bookId: book._id, ...reportForm })
      setReportOpen(false)
      setReportForm({ type: 'inappropriate', description: '' })
      toast.success('Report submitted. Thank you!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report')
    } finally { setSubmittingReport(false) }
  }

  const submitReview = async (e) => {    e.preventDefault()
    if (!isAuthenticated) return navigate('/login')
    setSubmittingReview(true)
    try {
      const { data } = await reviewsAPI.create({ book: book._id, ...reviewForm })
      setReviews(prev => [data.review, ...prev])
      setShowReviewForm(false)
      setReviewForm({ rating: 5, title: '', comment: '' })
      toast.success('Review submitted!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review')
    } finally { setSubmittingReview(false) }
  }

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 pt-24 pb-16">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="skeleton aspect-[2/3] rounded-2xl" />
        <div className="md:col-span-2 space-y-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-6 rounded" style={{ width: `${90 - i * 10}%` }} />)}
        </div>
      </div>
    </div>
  )

  if (!book) return null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
        <FiArrowLeft size={16} /> Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-10 mb-16">
        {/* Cover */}
        <div className="md:col-span-1">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="sticky top-24">
            <div className="aspect-[2/3] rounded-2xl overflow-hidden bg-dark-card shadow-2xl shadow-primary-900/30">
              {book.coverImage ? (
                <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <FiBookOpen size={60} className="text-primary-400/30" />
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 mt-6">
              {book.status !== 'approved' && (isPublisherOwner || user?.role === 'admin') && (
                <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-4 text-yellow-100 text-sm">
                  This book is pending review. As the publisher, you can still preview and download it while it awaits approval.
                </div>
              )}
              <button onClick={handleRead} className="btn-primary w-full flex items-center justify-center gap-2 py-3.5">
                <FiBookOpen size={18} /> Read Online
              </button>
              <button onClick={handleDownload} disabled={downloading}
                className="btn-secondary w-full flex items-center justify-center gap-2 py-3.5">
                <FiDownload size={18} /> {downloading ? 'Downloading...' : 'Download Free'}
              </button>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={handleBookmark}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border transition-all text-sm ${isBookmarked ? 'border-amber-500/50 bg-amber-500/10 text-amber-400' : 'border-white/10 text-slate-400 hover:border-white/20'}`}>
                  <FiBookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                  {isBookmarked ? 'Saved' : 'Save'}
                </button>
                <button onClick={handleShare}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:border-white/20 text-sm transition-all">
                  <FiShare2 size={16} /> Share
                </button>
                <button onClick={() => setQrOpen(true)}
                  className="flex items-center justify-center gap-1 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:border-white/20 text-sm transition-all px-2" title="QR Code">
                  <span className="text-base">▣</span>
                </button>
              </div>
              {/* Report button */}
              {isAuthenticated && (
                <button onClick={() => setReportOpen(true)}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-white/5 text-slate-600 hover:text-red-400 hover:border-red-500/20 text-xs transition-all mt-1">
                  <FiFlag size={13} /> Report this book
                </button>
              )}
            </div>

            {/* Book Meta */}
            <div className="card p-4 mt-6 space-y-3 text-sm">
              {[
                { icon: FiFileText, label: 'Format', value: book.fileType?.toUpperCase() || 'PDF' },
                { icon: FiGlobe, label: 'Language', value: book.language || 'English' },
                { icon: FiCalendar, label: 'Published', value: book.publishedYear || 'N/A' },
                { icon: FiFileText, label: 'Pages', value: book.pages || 'N/A' },
                { icon: FiDownload, label: 'Downloads', value: book.downloads?.toLocaleString() },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-2"><Icon size={13} />{label}</span>
                  <span className="text-slate-300 font-medium">{value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Details */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="md:col-span-2 lg:col-span-3">
          {/* Category badge */}
          {book.category && (
            <Link to={`/explore?category=${book.category._id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium mb-4 transition-colors"
              style={{ background: `${book.category.color}20`, color: book.category.color, border: `1px solid ${book.category.color}30` }}>
              {book.category.name}
            </Link>
          )}

          <h1 className="font-display font-black text-4xl text-white mb-3 leading-tight">{book.title}</h1>

          <div className="flex flex-wrap items-center gap-4 mb-6">
            <span className="text-slate-400">by <span className="text-white font-semibold">{book.author}</span></span>
            <div className="flex items-center gap-2">
              <StarRating rating={book.averageRating} showNumber />
              <span className="text-slate-500 text-sm">({book.ratingsCount} reviews)</span>
            </div>
          </div>

          {/* Publisher */}
          {book.publisher && (
            <div className="flex items-center gap-3 mb-8 p-4 card">
              <Link to={`/publishers/${book.publisher._id}`} className="flex items-center gap-3 flex-1 hover:opacity-80 transition-opacity">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center text-white font-bold">
                  {book.publisher.avatar ? (
                    <img src={book.publisher.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    book.publisher.name?.[0]
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-white text-sm font-medium">
                      {book.publisher.publisherInfo?.publisherName || book.publisher.name}
                    </span>
                    {book.publisher.publisherInfo?.isVerified && (
                      <HiCheckBadge className="text-primary-400" size={16} title="Verified Publisher" />
                    )}
                  </div>
                  <span className="text-slate-500 text-xs">Publisher · View profile</span>
                </div>
              </Link>
            </div>
          )}

          {/* Description */}
          <div className="mb-8">
            <h3 className="text-white font-semibold mb-3">About this book</h3>
            <p className="text-slate-400 leading-relaxed">{book.description}</p>
          </div>

          {/* AI Summary */}
          {book.aiSummary && (
            <div className="card p-5 mb-8 border-primary-500/20">
              <div className="flex items-center gap-2 text-primary-400 text-sm font-medium mb-2">
                <span>✨</span> AI Summary
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">{book.aiSummary}</p>
            </div>
          )}

          {/* Tags */}
          {book.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {book.tags.map(tag => (
                <Link key={tag} to={`/search?q=${tag}`}
                  className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:border-white/20 transition-colors">
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Reviews Section */}
          <div className="mt-10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-bold text-xl text-white">
                Reviews <span className="text-slate-500 font-normal text-base">({reviews.length})</span>
              </h3>
              {isAuthenticated && !showReviewForm && (
                <button onClick={() => setShowReviewForm(true)} className="btn-primary py-2 px-4 text-sm">
                  Write a Review
                </button>
              )}
            </div>

            {/* Review Form */}
            {showReviewForm && (
              <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                onSubmit={submitReview} className="card p-6 mb-6">
                <h4 className="font-semibold text-white mb-4">Your Review</h4>
                <div className="mb-4">
                  <label className="label">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(r => (
                      <button key={r} type="button" onClick={() => setReviewForm({ ...reviewForm, rating: r })}>
                        <FiStar size={24} className={r <= reviewForm.rating ? 'text-amber-400' : 'text-slate-600'}
                          fill={r <= reviewForm.rating ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mb-4">
                  <label className="label">Title (optional)</label>
                  <input value={reviewForm.title} onChange={e => setReviewForm({ ...reviewForm, title: e.target.value })}
                    className="input" placeholder="Summary of your thoughts..." />
                </div>
                <div className="mb-4">
                  <label className="label">Review</label>
                  <textarea value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    className="input resize-none" rows={4} placeholder="Share your experience..." />
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={submittingReview} className="btn-primary py-2 px-6 text-sm">
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                  <button type="button" onClick={() => setShowReviewForm(false)} className="btn-ghost text-sm">Cancel</button>
                </div>
              </motion.form>
            )}

            {/* Reviews List */}
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <p className="text-4xl mb-3">💬</p>
                  <p>No reviews yet. Be the first to review!</p>
                </div>
              ) : (
                reviews.map(review => (
                  <div key={review._id} className="card p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center text-white text-sm font-bold">
                          {review.user?.name?.[0]}
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">{review.user?.name}</p>
                          <StarRating rating={review.rating} size={12} showNumber={false} />
                        </div>
                      </div>
                      <span className="text-slate-600 text-xs">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {review.title && <p className="text-white font-medium text-sm mb-1">{review.title}</p>}
                    {review.comment && <p className="text-slate-400 text-sm leading-relaxed">{review.comment}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Similar Books */}
      {similar.length > 0 && (
        <div>
          <h2 className="section-title mb-6">Similar Books</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {similar.map((b, i) => <BookCard key={b._id} book={b} index={i} />)}
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {qrOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="card w-full max-w-xs p-8 text-center">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-white">Share via QR</h3>
              <button onClick={() => setQrOpen(false)} className="text-slate-400 hover:text-white transition-colors text-xl leading-none">&times;</button>
            </div>
            <div className="bg-white p-4 rounded-2xl inline-block mb-4">
              <QRCodeSVG
                value={window.location.href}
                size={180}
                bgColor="#ffffff"
                fgColor="#111128"
                level="M"
              />
            </div>
            <p className="text-slate-400 text-sm mb-2">{book?.title}</p>
            <p className="text-slate-600 text-xs break-all">{window.location.href}</p>
            <button
              onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!') }}
              className="mt-4 w-full py-2 rounded-xl border border-white/10 text-slate-400 hover:text-white text-sm transition-all"
            >
              Copy Link
            </button>
          </motion.div>
        </div>
      )}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="card w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 text-red-400">
                <FiFlag size={18} />
                <h3 className="font-semibold text-white">Report Book</h3>
              </div>
              <button onClick={() => setReportOpen(false)} className="text-slate-400 hover:text-white transition-colors text-xl leading-none">&times;</button>
            </div>
            <form onSubmit={submitReport}>
              <div className="mb-4">
                <label className="label">Reason</label>
                <select
                  value={reportForm.type}
                  onChange={e => setReportForm({ ...reportForm, type: e.target.value })}
                  className="input"
                >
                  <option value="copyright">Copyright Violation</option>
                  <option value="spam">Spam / Misleading</option>
                  <option value="inappropriate">Inappropriate Content</option>
                  <option value="malware">Malware / Harmful File</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="mb-6">
                <label className="label">Description</label>
                <textarea
                  value={reportForm.description}
                  onChange={e => setReportForm({ ...reportForm, description: e.target.value })}
                  className="input resize-none"
                  rows={4}
                  placeholder="Describe the issue in detail..."
                  maxLength={1000}
                  required
                />
                <p className="text-slate-600 text-xs mt-1">{reportForm.description.length}/1000</p>
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={submittingReport}
                  className="flex-1 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-all text-sm font-medium disabled:opacity-50">
                  {submittingReport ? 'Submitting...' : 'Submit Report'}
                </button>
                <button type="button" onClick={() => setReportOpen(false)} className="btn-ghost text-sm px-5">Cancel</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
