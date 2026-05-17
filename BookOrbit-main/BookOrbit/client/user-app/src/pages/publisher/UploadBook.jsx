import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { booksAPI, categoriesAPI, uploadAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { FiUpload, FiX, FiBookOpen, FiCheck } from 'react-icons/fi'

const LANGUAGES = ['English','Spanish','French','German','Hindi','Arabic','Portuguese','Chinese','Japanese','Russian','Italian','Korean']
const LICENSE_TYPES = [
  { value: 'free', label: 'Free — Anyone can read and download' },
  { value: 'creative-commons', label: 'Creative Commons — Share with attribution' },
  { value: 'open-source', label: 'Open Source — Freely use and modify' },
  { value: 'all-rights-reserved', label: 'All Rights Reserved — Read-only access' },
]

export default function UploadBook() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [coverPreview, setCoverPreview] = useState(null)
  const [uploadedCoverUrl, setUploadedCoverUrl] = useState('')
  const [uploadedFileUrl, setUploadedFileUrl] = useState('')
  const [uploadedFileType, setUploadedFileType] = useState('pdf')
  const [uploadedFileSize, setUploadedFileSize] = useState(0)
  const [coverUploading, setCoverUploading] = useState(false)
  const [fileUploading, setFileUploading] = useState(false)
  const [tagInput, setTagInput] = useState('')

  const [form, setForm] = useState({
    title: '', author: '', description: '', category: '',
    language: 'English', licenseType: 'free', isbn: '',
    publishedYear: '', pages: '', tags: [], genre: [],
  })

  useEffect(() => {
    categoriesAPI.getAll().then(r => setCategories(r.data.categories))
  }, [])

  const handleCoverChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setCoverPreview(URL.createObjectURL(file))
    setCoverUploading(true)
    try {
      const fd = new FormData(); fd.append('cover', file)
      const { data } = await uploadAPI.cover(fd)
      setUploadedCoverUrl(data.url)
      toast.success('Cover uploaded!')
    } catch { toast.error('Cover upload failed') }
    finally { setCoverUploading(false) }
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setFileUploading(true)
    try {
      const fd = new FormData(); fd.append('bookFile', file)
      const { data } = await uploadAPI.bookFile(fd)
      setUploadedFileUrl(data.url)
      setUploadedFileType(data.type)
      setUploadedFileSize(data.size)
      toast.success('Book file uploaded!')
    } catch { toast.error('File upload failed') }
    finally { setFileUploading(false) }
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
    if (!uploadedFileUrl) return toast.error('Please upload a book file')
    if (!form.title || !form.author || !form.description || !form.category) return toast.error('Fill all required fields')
    setLoading(true)
    try {
      await booksAPI.create({
        ...form,
        coverImage: uploadedCoverUrl,
        fileUrl: uploadedFileUrl,
        fileType: uploadedFileType,
        fileSize: uploadedFileSize,
        publishedYear: form.publishedYear ? parseInt(form.publishedYear) : undefined,
        pages: form.pages ? parseInt(form.pages) : undefined,
      })
      toast.success('Book uploaded! Pending review.')
      navigate('/publisher/books')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed')
    } finally { setLoading(false) }
  }

  const steps = ['Book Info', 'Files', 'Details', 'Review']

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      <div className="mb-10">
        <h1 className="font-display font-bold text-3xl text-white mb-2">Upload a Book</h1>
        <p className="text-slate-400">Share your book with readers worldwide — completely free</p>
      </div>

      {/* Step Progress */}
      <div className="flex items-center gap-2 mb-10">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
              step > i + 1 ? 'bg-emerald-500 text-white' : step === i + 1 ? 'bg-primary-600 text-white' : 'bg-white/10 text-slate-500'
            }`}>
              {step > i + 1 ? <FiCheck size={14} /> : i + 1}
            </div>
            <span className={`text-xs hidden sm:block ${step === i + 1 ? 'text-white' : 'text-slate-500'}`}>{s}</span>
            {i < steps.length - 1 && <div className={`flex-1 h-px ${step > i + 1 ? 'bg-emerald-500' : 'bg-white/10'}`} />}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card p-8 space-y-6">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <>
              <h2 className="font-bold text-xl text-white">Basic Information</h2>
              <div><label className="label">Book Title <span className="text-red-400">*</span></label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input" placeholder="Enter the full title of your book" required /></div>
              <div><label className="label">Author Name <span className="text-red-400">*</span></label>
                <input value={form.author} onChange={e => setForm({...form, author: e.target.value})} className="input" placeholder="Author's full name" required /></div>
              <div><label className="label">Description <span className="text-red-400">*</span></label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="input resize-none" rows={5} placeholder="Compelling description of your book..." required /></div>
              <div><label className="label">Category <span className="text-red-400">*</span></label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="input" required>
                  <option value="">Select a category</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select></div>
              <div><label className="label">Tags</label>
                <div className="input p-2 flex flex-wrap gap-2 cursor-text" onClick={() => document.getElementById('tagInput').focus()}>
                  {form.tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1 bg-primary-500/20 text-primary-300 text-xs px-2 py-1 rounded-full">
                      #{tag}<button type="button" onClick={() => removeTag(tag)}><FiX size={11} /></button>
                    </span>
                  ))}
                  <input id="tagInput" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={addTag}
                    className="flex-1 bg-transparent text-white placeholder-slate-500 text-sm outline-none min-w-24"
                    placeholder={form.tags.length === 0 ? 'Add tags (press Enter)...' : ''} />
                </div></div>
            </>
          )}

          {/* Step 2: Files */}
          {step === 2 && (
            <>
              <h2 className="font-bold text-xl text-white">Upload Files</h2>
              {/* Cover Image */}
              <div>
                <label className="label">Cover Image</label>
                <div className="flex gap-6 items-start">
                  <div className="w-32 h-44 rounded-xl overflow-hidden bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                    {coverPreview ? <img src={coverPreview} alt="" className="w-full h-full object-cover" /> : <FiBookOpen className="text-slate-600" size={32} />}
                  </div>
                  <div className="flex-1">
                    <label className="btn-secondary cursor-pointer flex items-center gap-2 w-fit">
                      {coverUploading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Uploading...</> : <><FiUpload size={16} /> Choose Cover Image</>}
                      <input type="file" accept="image/*" onChange={handleCoverChange} className="hidden" disabled={coverUploading} />
                    </label>
                    <p className="text-slate-500 text-xs mt-2">JPG, PNG, WebP • Max 5MB • Recommended: 400×600px</p>
                    {uploadedCoverUrl && <p className="text-emerald-400 text-xs mt-2 flex items-center gap-1"><FiCheck size={12} /> Cover uploaded successfully</p>}
                  </div>
                </div>
              </div>
              {/* Book File */}
              <div>
                <label className="label">Book File (PDF or ePub) <span className="text-red-400">*</span></label>
                <label className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center cursor-pointer transition-all ${uploadedFileUrl ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-white/10 hover:border-primary-500/40 hover:bg-primary-500/5'}`}>
                  {fileUploading ? (
                    <><div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mb-3" /><p className="text-slate-400">Uploading book file...</p></>
                  ) : uploadedFileUrl ? (
                    <><FiCheck className="text-emerald-400 mb-2" size={32} /><p className="text-emerald-400 font-medium">File uploaded successfully!</p><p className="text-slate-500 text-sm mt-1">Click to replace</p></>
                  ) : (
                    <><FiUpload className="text-slate-400 mb-3" size={32} /><p className="text-white font-medium">Drop your book file here</p><p className="text-slate-500 text-sm mt-1">PDF or ePub • Max 100MB</p></>
                  )}
                  <input type="file" accept=".pdf,.epub" onChange={handleFileChange} className="hidden" disabled={fileUploading} />
                </label>
              </div>
            </>
          )}

          {/* Step 3: Details */}
          {step === 3 && (
            <>
              <h2 className="font-bold text-xl text-white">Additional Details</h2>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Language</label>
                  <select value={form.language} onChange={e => setForm({...form, language: e.target.value})} className="input">
                    {LANGUAGES.map(l => <option key={l}>{l}</option>)}
                  </select></div>
                <div><label className="label">Published Year</label>
                  <input type="number" value={form.publishedYear} onChange={e => setForm({...form, publishedYear: e.target.value})}
                    className="input" placeholder="e.g. 2024" min="1000" max={new Date().getFullYear()} /></div>
                <div><label className="label">ISBN (optional)</label>
                  <input value={form.isbn} onChange={e => setForm({...form, isbn: e.target.value})} className="input" placeholder="978-3-16-148410-0" /></div>
                <div><label className="label">Number of Pages</label>
                  <input type="number" value={form.pages} onChange={e => setForm({...form, pages: e.target.value})} className="input" placeholder="e.g. 320" min="1" /></div>
              </div>
              <div>
                <label className="label">License Type</label>
                <div className="space-y-2">
                  {LICENSE_TYPES.map(lt => (
                    <label key={lt.value} className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${form.licenseType === lt.value ? 'border-primary-500/60 bg-primary-500/10' : 'border-white/10 hover:border-white/20'}`}>
                      <input type="radio" name="license" value={lt.value} checked={form.licenseType === lt.value} onChange={e => setForm({...form, licenseType: e.target.value})} className="mt-0.5 accent-primary-500" />
                      <div>
                        <p className="text-white text-sm font-medium">{lt.value.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</p>
                        <p className="text-slate-500 text-xs">{lt.label}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Step 4: Review */}
          {step === 4 && (
            <>
              <h2 className="font-bold text-xl text-white">Review & Submit</h2>
              <div className="space-y-4">
                {[
                  { label: 'Title', value: form.title },
                  { label: 'Author', value: form.author },
                  { label: 'Category', value: categories.find(c => c._id === form.category)?.name },
                  { label: 'Language', value: form.language },
                  { label: 'License', value: form.licenseType },
                  { label: 'Cover', value: uploadedCoverUrl ? '✓ Uploaded' : '✗ Not uploaded (optional)' },
                  { label: 'Book File', value: uploadedFileUrl ? `✓ Uploaded (${uploadedFileType?.toUpperCase()})` : '✗ Not uploaded (required)' },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-start gap-4 py-3 border-b border-white/5">
                    <span className="text-slate-500 w-24 flex-shrink-0 text-sm">{label}</span>
                    <span className={`text-sm ${value?.startsWith('✗') ? 'text-red-400' : value?.startsWith('✓') ? 'text-emerald-400' : 'text-white'}`}>{value || '—'}</span>
                  </div>
                ))}
              </div>
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <p className="text-amber-300 text-sm">📋 Your book will be reviewed by our team before being published. This usually takes 24–48 hours.</p>
              </div>
            </>
          )}
        </motion.div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <button type="button" onClick={() => setStep(s => s - 1)} disabled={step === 1}
            className="btn-secondary disabled:opacity-30">← Previous</button>
          {step < 4 ? (
            <button type="button" onClick={() => setStep(s => s + 1)} className="btn-primary">Next →</button>
          ) : (
            <button type="submit" disabled={loading || !uploadedFileUrl} className="btn-primary flex items-center gap-2">
              {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Uploading...</> : <><FiUpload size={16} />Submit Book</>}
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
