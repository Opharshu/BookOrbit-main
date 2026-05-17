import { useState, useEffect } from 'react'
import { adminAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FiSearch, FiCheck, FiX, FiStar, FiTrendingUp, FiBookOpen, FiCheckSquare, FiSquare } from 'react-icons/fi'

export default function Books() {
  const [books, setBooks] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('pending')
  const [page, setPage] = useState(1)
  const [updating, setUpdating] = useState(null)
  const [selected, setSelected] = useState(new Set())
  const [bulkLoading, setBulkLoading] = useState(false)

  const fetchBooks = async () => {
    setLoading(true)
    setSelected(new Set())
    try {
      const { data } = await adminAPI.getBooks({ search, status, page, limit: 20 })
      setBooks(data.books); setTotal(data.total)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchBooks() }, [search, status, page])

  const updateStatus = async (id, newStatus) => {
    setUpdating(id)
    try {
      await adminAPI.updateBookStatus(id, { status: newStatus })
      setBooks(prev => prev.map(b => b._id === id ? { ...b, status: newStatus } : b))
      toast.success(`Book ${newStatus}`)
    } catch { toast.error('Failed') }
    finally { setUpdating(null) }
  }

  const toggleFeatured = async (book) => {
    await adminAPI.updateBookStatus(book._id, { isFeatured: !book.isFeatured })
    setBooks(prev => prev.map(b => b._id === book._id ? { ...b, isFeatured: !b.isFeatured } : b))
    toast.success(`${book.isFeatured ? 'Removed from' : 'Added to'} featured`)
  }

  const toggleTrending = async (book) => {
    await adminAPI.updateBookStatus(book._id, { isTrending: !book.isTrending })
    setBooks(prev => prev.map(b => b._id === book._id ? { ...b, isTrending: !b.isTrending } : b))
    toast.success('Updated')
  }

  const toggleSelect = (id) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const toggleSelectAll = () => {
    if (selected.size === books.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(books.map(b => b._id)))
    }
  }

  const bulkAction = async (newStatus) => {
    if (!selected.size) return
    setBulkLoading(true)
    try {
      await Promise.all([...selected].map(id => adminAPI.updateBookStatus(id, { status: newStatus })))
      setBooks(prev => prev.map(b => selected.has(b._id) ? { ...b, status: newStatus } : b))
      setSelected(new Set())
      toast.success(`${selected.size} book(s) ${newStatus}`)
    } catch { toast.error('Bulk action failed') }
    finally { setBulkLoading(false) }
  }

  const statusBadge = {
    approved: 'text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    pending: 'text-xs px-2 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20',
    rejected: 'text-xs px-2 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20',
    draft: 'text-xs px-2 py-1 rounded-full bg-slate-500/10 text-slate-400 border border-slate-500/20',
  }

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} className="input pl-9" placeholder="Search books or authors..." />
        </div>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }} className="input sm:w-44">
          <option value="">All Statuses</option>
          {['pending','approved','rejected','draft'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>

      {status === 'pending' && total > 0 && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
          ⚠️ {total} book{total !== 1 ? 's' : ''} awaiting review
        </div>
      )}

      {/* Bulk actions */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
          <span className="text-indigo-300 text-sm font-medium">{selected.size} selected</span>
          <button onClick={() => bulkAction('approved')} disabled={bulkLoading}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-medium hover:bg-emerald-500/30 transition-all disabled:opacity-50">
            ✓ Approve All
          </button>
          <button onClick={() => bulkAction('rejected')} disabled={bulkLoading}
            className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/30 transition-all disabled:opacity-50">
            ✗ Reject All
          </button>
          <button onClick={() => setSelected(new Set())} className="ml-auto text-slate-500 hover:text-white text-xs transition-colors">
            Clear selection
          </button>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-white/5">
          <h2 className="font-bold text-white">Books <span className="text-slate-500 font-normal">({total})</span></h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-white/5 text-left">
              <th className="px-4 py-3 w-10">
                <button onClick={toggleSelectAll} className="text-slate-500 hover:text-white transition-colors">
                  {selected.size === books.length && books.length > 0 ? <FiCheckSquare size={15} className="text-indigo-400" /> : <FiSquare size={15} />}
                </button>
              </th>
              {['Book','Publisher','Category','Stats','Status','Actions'].map(h => <th key={h} className="text-slate-500 text-xs font-medium px-4 py-3">{h}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                [...Array(8)].map((_, i) => <tr key={i}><td colSpan={7} className="px-4 py-3"><div className="h-10 bg-white/5 rounded animate-pulse" /></td></tr>)
              ) : books.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-500">No books found</td></tr>
              ) : books.map(book => (
                <tr key={book._id} className={`hover:bg-white/2 transition-colors ${selected.has(book._id) ? 'bg-indigo-500/5' : ''}`}>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleSelect(book._id)} className="text-slate-500 hover:text-indigo-400 transition-colors">
                      {selected.has(book._id) ? <FiCheckSquare size={15} className="text-indigo-400" /> : <FiSquare size={15} />}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-12 rounded overflow-hidden flex-shrink-0 bg-white/5">
                        {book.coverImage ? <img src={book.coverImage} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><FiBookOpen size={10} className="text-slate-600" /></div>}
                      </div>
                      <div className="min-w-0">
                        <p className="text-white text-sm font-medium truncate max-w-40">{book.title}</p>
                        <p className="text-slate-500 text-xs">{book.author}</p>
                        <div className="flex gap-1 mt-1">
                          {book.isFeatured && <span className="text-xs text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">Featured</span>}
                          {book.isTrending && <span className="text-xs text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">Trending</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{book.publisher?.name}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{book.category?.name}</td>
                  <td className="px-4 py-3">
                    <div className="text-xs text-slate-400 space-y-0.5">
                      <div className="flex items-center gap-1"><FiStar size={10} className="text-amber-400" /> {book.averageRating?.toFixed(1)}</div>
                      <div>{book.downloads || 0} dl</div>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className={statusBadge[book.status]}>{book.status}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {book.status !== 'approved' && (
                        <button onClick={() => updateStatus(book._id, 'approved')} disabled={updating === book._id}
                          className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10 transition-all" title="Approve">
                          <FiCheck size={15} />
                        </button>
                      )}
                      {book.status !== 'rejected' && (
                        <button onClick={() => updateStatus(book._id, 'rejected')} disabled={updating === book._id}
                          className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-all" title="Reject">
                          <FiX size={15} />
                        </button>
                      )}
                      <button onClick={() => toggleFeatured(book)} className={`p-1.5 rounded-lg transition-all ${book.isFeatured ? 'text-amber-400' : 'text-slate-500 hover:text-amber-400 hover:bg-amber-500/10'}`} title="Toggle Featured">
                        <FiStar size={14} />
                      </button>
                      <button onClick={() => toggleTrending(book)} className={`p-1.5 rounded-lg transition-all ${book.isTrending ? 'text-rose-400' : 'text-slate-500 hover:text-rose-400 hover:bg-rose-500/10'}`} title="Toggle Trending">
                        <FiTrendingUp size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {total > 20 && (
          <div className="p-4 border-t border-white/5 flex items-center justify-between">
            <p className="text-slate-500 text-sm">Page {page} of {Math.ceil(total / 20)}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => p - 1)} disabled={page <= 1} className="btn-primary py-1.5 px-3 text-sm disabled:opacity-30">←</button>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 20)} className="btn-primary py-1.5 px-3 text-sm disabled:opacity-30">→</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
