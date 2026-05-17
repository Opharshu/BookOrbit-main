import { useState, useEffect } from 'react'
import { adminAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FiPlus, FiEdit2, FiTrash2, FiCheck, FiX } from 'react-icons/fi'

export default function Categories() {
  const [cats, setCats] = useState([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name:'', description:'', color:'#6366f1', icon:'' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { adminAPI.getCategories().then(r => setCats(r.data.categories)).finally(()=>setLoading(false)) }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await adminAPI.createCategory(form)
      setCats(prev => [...prev, data.category])
      setForm({ name:'', description:'', color:'#6366f1', icon:'' })
      setAdding(false)
      toast.success('Category created!')
    } catch(err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-white text-lg">Categories</h2>
        <button onClick={() => setAdding(!adding)} className="btn-primary flex items-center gap-2 text-sm">
          {adding ? <FiX size={15} /> : <FiPlus size={15} />} {adding ? 'Cancel' : 'Add Category'}
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="card p-6 space-y-4">
          <h3 className="font-semibold text-white">New Category</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs text-slate-400 mb-1">Name *</label>
              <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="input" placeholder="e.g. Fiction" required /></div>
            <div><label className="block text-xs text-slate-400 mb-1">Icon (emoji)</label>
              <input value={form.icon} onChange={e=>setForm({...form,icon:e.target.value})} className="input" placeholder="📖" /></div>
          </div>
          <div><label className="block text-xs text-slate-400 mb-1">Description</label>
            <input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="input" placeholder="Short description" /></div>
          <div><label className="block text-xs text-slate-400 mb-1">Color</label>
            <div className="flex items-center gap-3">
              <input type="color" value={form.color} onChange={e=>setForm({...form,color:e.target.value})} className="w-10 h-10 rounded cursor-pointer bg-transparent border-0" />
              <input value={form.color} onChange={e=>setForm({...form,color:e.target.value})} className="input flex-1" placeholder="#6366f1" />
            </div></div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiCheck size={14} />} Save
            </button>
          </div>
        </form>
      )}

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-white/5"><th className="text-slate-500 text-xs px-4 py-3 text-left font-medium">Category</th><th className="text-slate-500 text-xs px-4 py-3 text-left font-medium">Slug</th><th className="text-slate-500 text-xs px-4 py-3 text-left font-medium">Books</th><th className="text-slate-500 text-xs px-4 py-3 text-left font-medium">Color</th></tr></thead>
          <tbody className="divide-y divide-white/5">
            {loading ? [...Array(5)].map((_,i)=><tr key={i}><td colSpan={4} className="px-4 py-3"><div className="h-8 bg-white/5 rounded animate-pulse"/></td></tr>)
            : cats.map(cat => (
              <tr key={cat._id} className="hover:bg-white/2">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg" style={{background:`${cat.color}20`,border:`1px solid ${cat.color}30`}}>{cat.icon||'📕'}</div>
                    <div><p className="text-white text-sm font-medium">{cat.name}</p><p className="text-slate-500 text-xs">{cat.description}</p></div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs font-mono">{cat.slug}</td>
                <td className="px-4 py-3 text-slate-300 text-sm">{cat.bookCount}</td>
                <td className="px-4 py-3"><div className="w-6 h-6 rounded" style={{background:cat.color}} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
