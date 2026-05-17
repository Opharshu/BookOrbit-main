import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { booksAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { FiEdit2, FiTrash2, FiEye, FiDownload, FiStar, FiPlus, FiBookOpen } from 'react-icons/fi'

export default function ManageBooks() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    booksAPI.getMyBooks().then(r => setBooks(r.data.books)).finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this book?')) return
    setDeleting(id)
    try {
      await booksAPI.delete(id)
      setBooks(prev => prev.filter(b => b._id !== id))
      toast.success('Book deleted')
    } catch { toast.error('Failed to delete') }
    finally { setDeleting(null) }
  }

  const statusColor = {
    approved: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
    draft: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">My Books</h1>
          <p className="text-slate-400 mt-1">{books.length} book{books.length !== 1 ? 's' : ''} uploaded</p>
        </div>
        <Link to="/publisher/upload" className="btn-primary flex items-center gap-2"><FiPlus /> Upload Book</Link>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}</div>
      ) : books.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-6xl mb-4">📚</p>
          <h3 className="text-xl font-bold text-white mb-2">No books yet</h3>
          <p className="text-slate-500 mb-6">Upload your first book and share it with the world</p>
          <Link to="/publisher/upload" className="btn-primary">Upload First Book</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {books.map((book, i) => (
            <motion.div key={book._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="card p-4 flex items-center gap-4">
              <div className="w-12 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-dark-card">
                {book.coverImage ? <img src={book.coverImage} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><FiBookOpen className="text-slate-600 text-xs" /></div>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-white font-semibold text-sm truncate">{book.title}</p>
                    <p className="text-slate-500 text-xs">{book.author}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full border flex-shrink-0 ${statusColor[book.status]}`}>{book.status}</span>
                </div>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><FiDownload size={11} /> {book.downloads || 0}</span>
                  <span className="flex items-center gap-1"><FiEye size={11} /> {book.views || 0}</span>
                  <span className="flex items-center gap-1"><FiStar size={11} className="text-amber-400" /> {book.averageRating?.toFixed(1) || '0.0'}</span>
                  <span>{book.category?.name}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link to={`/books/${book.slug || book._id}`} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all" title="View"><FiEye size={16} /></Link>
                <Link to={`/publisher/edit/${book._id}`} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all" title="Edit"><FiEdit2 size={16} /></Link>
                <button onClick={() => handleDelete(book._id)} disabled={deleting === book._id}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all" title="Delete">
                  {deleting === book._id ? <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" /> : <FiTrash2 size={16} />}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
