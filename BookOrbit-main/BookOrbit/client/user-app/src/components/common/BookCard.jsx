// ========== BookCard.jsx ==========
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiBookOpen, FiDownload, FiStar, FiEye } from 'react-icons/fi'
import { HiDownload } from 'react-icons/hi'

export function BookCard({ book, index = 0 }) {
  const rating = book.averageRating?.toFixed(1) || '0.0'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Link to={`/books/${book.slug || book._id}`} className="book-card group block">
        {/* Cover */}
        <div className="relative aspect-[2/3] overflow-hidden bg-gradient-to-br from-primary-900/50 to-dark-card">
          {book.coverImage ? (
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
              <FiBookOpen className="text-primary-400/50 mb-2" size={40} />
              <span className="text-xs text-slate-600">{book.title}</span>
            </div>
          )}
          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end p-3">
            <div className="w-full">
              <span className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white text-xs font-semibold py-2 rounded-lg">
                <FiBookOpen size={13} /> Read Now
              </span>
            </div>
          </div>
          {/* Badges */}
          {book.isFeatured && (
            <span className="absolute top-2 left-2 bg-amber-500/90 text-white text-xs px-2 py-0.5 rounded-md font-medium">
              Featured
            </span>
          )}
          {book.isTrending && (
            <span className="absolute top-2 right-2 bg-rose-500/90 text-white text-xs px-2 py-0.5 rounded-md font-medium">
              🔥 Hot
            </span>
          )}
        </div>

        {/* Info */}
        <div className="p-3">
          <h3 className="font-semibold text-white text-sm leading-tight line-clamp-2 group-hover:text-primary-300 transition-colors">
            {book.title}
          </h3>
          <p className="text-slate-500 text-xs mt-1 truncate">{book.author}</p>

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1">
              <FiStar className="text-amber-400" size={12} fill="currentColor" />
              <span className="text-xs text-slate-400">{rating}</span>
              <span className="text-xs text-slate-600">({book.ratingsCount || 0})</span>
            </div>
            <div className="flex items-center gap-1 text-slate-600">
              <HiDownload size={12} />
              <span className="text-xs">{formatNumber(book.downloads)}</span>
            </div>
          </div>

          {book.category && (
            <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full border border-white/10 text-slate-500">
              {book.category.name || book.category}
            </span>
          )}
        </div>
      </Link>
    </motion.div>
  )
}

function formatNumber(n) {
  if (!n) return '0'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return n.toString()
}

// ========== StarRating.jsx ==========
export function StarRating({ rating, max = 5, size = 16, showNumber = true }) {
  return (
    <div className="flex items-center gap-1">
      {[...Array(max)].map((_, i) => (
        <svg
          key={i}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={i < Math.round(rating) ? '#fbbf24' : 'none'}
          stroke={i < Math.round(rating) ? '#fbbf24' : '#374151'}
          strokeWidth="2"
        >
          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
        </svg>
      ))}
      {showNumber && <span className="text-sm text-slate-400 ml-1">{rating?.toFixed(1)}</span>}
    </div>
  )
}

// ========== LoadingSkeleton.jsx ==========
export function BookCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-[2/3]" />
      <div className="p-3 space-y-2">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
      </div>
    </div>
  )
}

export function SectionSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {[...Array(count)].map((_, i) => <BookCardSkeleton key={i} />)}
    </div>
  )
}
