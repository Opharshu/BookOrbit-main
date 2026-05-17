import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { booksAPI, categoriesAPI } from '../services/api'
import { BookCard, BookCardSkeleton } from '../components/common/BookCard'
import { FiFilter, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi'

const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest First' },
  { value: 'createdAt', label: 'Oldest First' },
  { value: '-downloads', label: 'Most Downloaded' },
  { value: '-averageRating', label: 'Top Rated' },
  { value: '-views', label: 'Most Viewed' },
  { value: 'title', label: 'A-Z' },
]

const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Hindi', 'Arabic', 'Portuguese', 'Chinese']

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [books, setBooks] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [showFilters, setShowFilters] = useState(false)

  const page = parseInt(searchParams.get('page') || '1')
  const category = searchParams.get('category') || ''
  const language = searchParams.get('language') || ''
  const sort = searchParams.get('sort') || '-createdAt'
  const featured = searchParams.get('featured') || ''
  const trending = searchParams.get('trending') || ''
  const minRating = searchParams.get('minRating') || ''

  const setParam = (key, value) => {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value); else params.delete(key)
    params.delete('page')
    setSearchParams(params)
  }

  useEffect(() => {
    categoriesAPI.getAll().then(r => setCategories(r.data.categories))
  }, [])

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true)
      try {
        const params = { page, limit: 18, sort }
        if (category) params.category = category
        if (language) params.language = language
        if (featured) params.featured = featured
        if (trending) params.trending = trending
        if (minRating) params.minRating = minRating
        const { data } = await booksAPI.getAll(params)
        setBooks(data.books)
        setTotal(data.total)
        setPages(data.pages)
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    fetchBooks()
  }, [page, category, language, sort, featured, trending, minRating])

  const clearFilters = () => {
    setSearchParams({ sort: '-createdAt' })
  }

  const hasFilters = category || language || featured || trending || minRating

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">Explore Books</h1>
          <p className="text-slate-500 mt-1">{total.toLocaleString()} books available</p>
        </div>
        <button onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
            showFilters || hasFilters ? 'border-primary-500 bg-primary-500/10 text-primary-300' : 'border-white/10 text-slate-400 hover:border-white/20'
          }`}>
          <FiFilter size={15} />
          Filters
          {hasFilters && <span className="w-5 h-5 bg-primary-500 rounded-full text-white text-xs flex items-center justify-center">!</span>}
        </button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        {showFilters && (
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-64 flex-shrink-0"
          >
            <div className="card p-5 sticky top-20 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">Filters</h3>
                {hasFilters && (
                  <button onClick={clearFilters} className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
                    <FiX size={12} /> Clear all
                  </button>
                )}
              </div>

              {/* Sort */}
              <div>
                <label className="label">Sort by</label>
                <select value={sort} onChange={e => setParam('sort', e.target.value)}
                  className="input text-sm">
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="label">Category</label>
                <div className="space-y-1.5">
                  <button onClick={() => setParam('category', '')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!category ? 'bg-primary-500/20 text-primary-300' : 'text-slate-400 hover:bg-white/5'}`}>
                    All Categories
                  </button>
                  {categories.map(cat => (
                    <button key={cat._id} onClick={() => setParam('category', cat._id)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${category === cat._id ? 'bg-primary-500/20 text-primary-300' : 'text-slate-400 hover:bg-white/5'}`}>
                      {cat.name} <span className="text-slate-600 text-xs">({cat.bookCount})</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Language */}
              <div>
                <label className="label">Language</label>
                <select value={language} onChange={e => setParam('language', e.target.value)} className="input text-sm">
                  <option value="">All Languages</option>
                  {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>

              {/* Rating */}
              <div>
                <label className="label">Min Rating</label>
                <div className="space-y-1.5">
                  {['', '4', '3', '2'].map(r => (
                    <button key={r} onClick={() => setParam('minRating', r)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${minRating === r ? 'bg-primary-500/20 text-primary-300' : 'text-slate-400 hover:bg-white/5'}`}>
                      {r ? `${r}+ ⭐` : 'Any Rating'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Filters */}
              <div>
                <label className="label">Quick Filters</label>
                <div className="space-y-1.5">
                  <button onClick={() => setParam('featured', featured ? '' : 'true')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${featured ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400 hover:bg-white/5'}`}>
                    ⭐ Featured
                  </button>
                  <button onClick={() => setParam('trending', trending ? '' : 'true')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${trending ? 'bg-rose-500/20 text-rose-300' : 'text-slate-400 hover:bg-white/5'}`}>
                    🔥 Trending
                  </button>
                </div>
              </div>
            </div>
          </motion.aside>
        )}

        {/* Books Grid */}
        <div className="flex-1">
          {/* Sort bar (desktop) */}
          {!showFilters && (
            <div className="flex items-center gap-3 mb-6 flex-wrap">
              {SORT_OPTIONS.slice(0, 4).map(o => (
                <button key={o.value} onClick={() => setParam('sort', o.value)}
                  className={`px-4 py-2 rounded-lg text-sm transition-all ${sort === o.value ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30' : 'text-slate-500 hover:text-white'}`}>
                  {o.label}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {[...Array(18)].map((_, i) => <BookCardSkeleton key={i} />)}
            </div>
          ) : books.length === 0 ? (
            <div className="text-center py-24">
              <p className="text-6xl mb-4">📭</p>
              <h3 className="text-xl font-bold text-white mb-2">No books found</h3>
              <p className="text-slate-500 mb-6">Try adjusting your filters</p>
              <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {books.map((book, i) => <BookCard key={book._id} book={book} index={i} />)}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-12">
              <button
                disabled={page <= 1}
                onClick={() => setParam('page', page - 1)}
                className="p-2 rounded-lg border border-white/10 text-slate-400 hover:text-white hover:border-white/20 disabled:opacity-30 transition-all"
              >
                <FiChevronLeft size={18} />
              </button>
              {[...Array(Math.min(pages, 7))].map((_, i) => {
                const p = i + 1
                return (
                  <button key={p} onClick={() => setParam('page', p)}
                    className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${p === page ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}>
                    {p}
                  </button>
                )
              })}
              <button
                disabled={page >= pages}
                onClick={() => setParam('page', page + 1)}
                className="p-2 rounded-lg border border-white/10 text-slate-400 hover:text-white hover:border-white/20 disabled:opacity-30 transition-all"
              >
                <FiChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
