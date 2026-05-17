import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { searchAPI, categoriesAPI } from '../services/api'
import { BookCard, BookCardSkeleton } from '../components/common/BookCard'
import { FiSearch, FiX } from 'react-icons/fi'

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [categories, setCategories] = useState([])
  const [query, setQuery] = useState(q)

  useEffect(() => { categoriesAPI.getAll().then(r => setCategories(r.data.categories)) }, [])

  useEffect(() => {
    if (!q) return
    setLoading(true)
    searchAPI.search({ q, limit: 24 }).then(r => {
      setBooks(r.data.books)
      setTotal(r.data.total)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [q])

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) setSearchParams({ q: query.trim() })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      <form onSubmit={handleSearch} className="flex gap-3 mb-8 max-w-2xl">
        <div className="flex-1 flex items-center gap-3 glass rounded-2xl px-5 py-3.5 border border-white/10 focus-within:border-primary-500/60 transition-all">
          <FiSearch className="text-slate-500 flex-shrink-0" size={18} />
          <input value={query} onChange={e => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-white placeholder-slate-500 outline-none"
            placeholder="Search books, authors..." />
          {query && <button type="button" onClick={() => setQuery('')}><FiX className="text-slate-500" size={16} /></button>}
        </div>
        <button type="submit" className="btn-primary px-6">Search</button>
      </form>

      {q && (
        <p className="text-slate-400 mb-8">
          {loading ? 'Searching...' : <><span className="text-white font-semibold">{total}</span> results for "<span className="text-primary-400">{q}</span>"</>}
        </p>
      )}

      {!q ? (
        <div className="text-center py-24">
          <p className="text-6xl mb-4">🔍</p>
          <h2 className="text-2xl font-bold text-white mb-2">Search Book Orbit</h2>
          <p className="text-slate-400">Find books by title, author, or topic</p>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...Array(12)].map((_, i) => <BookCardSkeleton key={i} />)}
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-6xl mb-4">📭</p>
          <h3 className="text-xl font-bold text-white mb-2">No results found</h3>
          <p className="text-slate-500 mb-6">Try different keywords or browse categories</p>
          <Link to="/explore" className="btn-primary">Browse All Books</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {books.map((book, i) => <BookCard key={book._id} book={book} index={i} />)}
        </div>
      )}
    </div>
  )
}
