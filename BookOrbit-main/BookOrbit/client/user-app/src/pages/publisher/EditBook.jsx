import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { booksAPI, categoriesAPI, uploadAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { FiUpload, FiX, FiBookOpen, FiArrowLeft, FiSave } from 'react-icons/fi'

const LANGUAGES = ['English','Spanish','French','German','Hindi','Arabic','Portuguese','Chinese','Japanese','Russian','Italian','Korean']
const LICENSE_TYPES = [
  { value: 'free', label: 'Free — Anyone can read and download' },
  { value: 'creative-commons', label: 'Creative Commons — Share with attribution' },
  { value: 'open-source', label: 'Open Source — Freely use and modify' },
  { value: 'all-rights-reserved', label: 'All Rights Reserved — Read-only access' },
]

export default function EditBook() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [coverPreview, setCoverPreview] = useState(null)
  const [uploadedCoverUrl, setUploadedCoverUrl] = useState('')
  const [coverUploading, setCoverUploading] = useState(false)
  const [tagInput, setTagInput] = useState('')

  const [form, setForm] = useState({
    title: '', author: '', description: '', category: '',
    language: 'English', licenseType: 'free', isbn: '',
    publishedYear: '', pages: '', tags: [], genre: [],
  })

  useEffect(() => {
    const init = async () => {
      try {
        const [bookRes, catRes] = await Promise.all([
          booksAPI.getOne(id),
          categoriesAPI.getAll(),
        ])
        const b = bookRes.data.book
        setCategories(catRes.data.categories)
        setForm({
          title: b.title || '',
          author: b.author || '',
          description: b.description || '',
          category: b.category?._id || b.category || '',
          language: b.language || 'English',
          licenseType: b.licenseType || 'free',
          isbn: b.isbn || '',
          publishedYear: b.publishedYear || '',
          pages: b.pages || '',
          tags: b.tags || [],
          genre: b.genre || [],
        })
        if (b.coverImage) setCoverPreview(b.coverImage)
      } catch {
        toast.error('Failed to load book')
        navigate('/publisher/books')
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [id])

  const handleCoverChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setCoverPreview(URL.createObjectURL(file))
    setCoverUploading(true)
    try {
      const fd = new FormData(); fd.append('cover', file)
      const { data } = await uploadAPI.cover(fd)
      setUploadedCoverUrl(data.url)
      toast.success('Cover updated!')
    } catch { toast.error('Cover upload failed') }
    finally { setCoverUploading(false) }
  }

  const addTag = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault()
      if (!form.tags.includes(tagInput.trim())) {
        setForm(f => ({ ...f, tags: [...f.tags, tagInput.trim()] }))
      }
      setTagInput('')
    }
  }

  const removeTag = (tag) => setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.author || !form.description || !form.category) {
      return toast.error('Please fill in all required fields')
    }
    setSaving(true)
    try {
      const payload = {
        ...form,
        publishedYear: form.publishedYear ? parseInt(form.publishedYear) : undefined,
        pages: form.pages ? parseInt(form.pages) : undefined,
      }
      if (uploadedCoverUrl) payload.coverImage = uploadedCoverUrl

      await booksAPI.update(id, payload)
      toast.success('Book updated successfully!')
      navigate('/publisher/books')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update book')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 pt-24 pb-16">
      <div className="skeleton h-10 w-64 rounded-xl mb-8" />
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
      </div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl border border-white/10 text-slate-400 hover:text-white transition-colors">
          <FiArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-display font-bold text-3xl text-white">Edit Book</h1>
          <p className="text-slate-400 mt-0.5">Update your book details</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Cover Image */}
          <div>
            <label className="label mb-3">Cover Image</label>
            <label className="block cursor-pointer group">
              <div className="aspect-[2/3] rounded-2xl overflow-hidden border-2 border-dashed border-white/10 hover:border-primary-500/50 transition-colors bg-dark-card relative">
                {coverPreview ? (
                  <>
                    <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <p className="text-white text-sm font-medium">{coverUploading ? 'Uploading...' : 'Change Cover'}</p>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-500">
                    <FiUpload size={24} className="mb-2" />
                    <span className="text-sm">Upload Cover</span>
                    <span className="text-xs mt-1">JPG, PNG, WebP</span>
                  </div>
                )}
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
            </label>
          </div>

          {/* Main Fields */}
          <div className="md:col-span-2 space-y-5">
            <div>
              <label className="label">Title <span className="text-red-400">*</span></label>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="input" placeholder="Book title" required />
            </div>
            <div>
              <label className="label">Author <span className="text-red-400">*</span></label>
              <input value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))}
                className="input" placeholder="Author name" required />
            </div>
            <div>
              <label className="label">Description <span className="text-red-400">*</span></label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="input resize-none" rows={4} placeholder="Describe this book..." required />
            </div>
            <div>
              <label className="label">Category <span className="text-red-400">*</span></label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="input" required>
                <option value="">Select a category</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Additional Details */}
        <div className="card p-6">
          <h3 className="font-semibold text-white mb-5">Additional Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="label">Language</label>
              <select value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))} className="input">
                {LANGUAGES.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label">License Type</label>
              <select value={form.licenseType} onChange={e => setForm(f => ({ ...f, licenseType: e.target.value }))} className="input">
                {LICENSE_TYPES.map(lt => <option key={lt.value} value={lt.value}>{lt.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Published Year</label>
              <input type="number" value={form.publishedYear} onChange={e => setForm(f => ({ ...f, publishedYear: e.target.value }))}
                className="input" placeholder="e.g. 2023" min="1000" max={new Date().getFullYear()} />
            </div>
            <div>
              <label className="label">Pages</label>
              <input type="number" value={form.pages} onChange={e => setForm(f => ({ ...f, pages: e.target.value }))}
                className="input" placeholder="e.g. 320" min="1" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">ISBN</label>
              <input value={form.isbn} onChange={e => setForm(f => ({ ...f, isbn: e.target.value }))}
                className="input" placeholder="ISBN-13 (optional)" />
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="card p-6">
          <h3 className="font-semibold text-white mb-5">Tags</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            {form.tags.map(tag => (
              <span key={tag} className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-primary-500/15 border border-primary-500/30 text-primary-300">
                #{tag}
                <button type="button" onClick={() => removeTag(tag)} className="hover:text-white"><FiX size={11} /></button>
              </span>
            ))}
          </div>
          <input
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={addTag}
            className="input"
            placeholder="Type a tag and press Enter or comma..."
          />
          <p className="text-slate-600 text-xs mt-1.5">Press Enter or comma to add a tag</p>
        </div>

        {/* Submit */}
        <div className="flex items-center gap-4">
          <button type="submit" disabled={saving || coverUploading}
            className="btn-primary flex items-center gap-2 px-8 py-3 disabled:opacity-50">
            <FiSave size={16} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-ghost px-6 py-3">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
