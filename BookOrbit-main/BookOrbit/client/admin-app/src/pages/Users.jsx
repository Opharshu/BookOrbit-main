import { useState, useEffect } from 'react'
import { adminAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FiSearch, FiCheckCircle, FiXCircle, FiShield } from 'react-icons/fi'
import { HiCheckBadge } from 'react-icons/hi2'

const ROLES = ['', 'reader', 'publisher', 'admin']

export default function Users() {
  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [page, setPage] = useState(1)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const { data } = await adminAPI.getUsers({ search, role, page, limit: 20 })
      setUsers(data.users); setTotal(data.total)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchUsers() }, [search, role, page])

  const toggleActive = async (user) => {
    try {
      const { data } = await adminAPI.updateUser(user._id, { isActive: !user.isActive })
      setUsers(prev => prev.map(u => u._id === user._id ? { ...u, isActive: data.user.isActive } : u))
      toast.success(`User ${data.user.isActive ? 'activated' : 'deactivated'}`)
    } catch { toast.error('Failed') }
  }

  const verifyPublisher = async (user) => {
    try {
      const { data } = await adminAPI.updateUser(user._id, { 'publisherInfo.isVerified': !user.publisherInfo?.isVerified })
      setUsers(prev => prev.map(u => u._id === user._id ? { ...u, publisherInfo: data.user.publisherInfo } : u))
      toast.success('Publisher status updated')
    } catch { toast.error('Failed') }
  }

  const roleBadge = { reader: 'badge-blue', publisher: 'badge-green', admin: 'badge-red' }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} className="input pl-9" placeholder="Search users..." />
        </div>
        <select value={role} onChange={e => { setRole(e.target.value); setPage(1) }} className="input sm:w-44">
          <option value="">All Roles</option>
          {['reader','publisher','admin'].map(r => <option key={r} value={r} className="capitalize">{r}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <h2 className="font-bold text-white">Users <span className="text-slate-500 font-normal">({total})</span></h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-white/5 text-left">
              {['User','Role','Status','Joined','Actions'].map(h => <th key={h} className="text-slate-500 text-xs font-medium px-4 py-3">{h}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                [...Array(10)].map((_, i) => <tr key={i}><td colSpan={5} className="px-4 py-3"><div className="h-8 bg-white/5 rounded animate-pulse" /></td></tr>)
              ) : users.map(user => (
                <tr key={user._id} className="hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full rounded-full object-cover" /> : user.name?.[0]}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-white text-sm font-medium truncate max-w-32">{user.name}</p>
                          {user.publisherInfo?.isVerified && <HiCheckBadge className="text-indigo-400 flex-shrink-0" size={14} />}
                        </div>
                        <p className="text-slate-500 text-xs truncate max-w-32">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className={roleBadge[user.role] || 'badge-blue'}>{user.role}</span></td>
                  <td className="px-4 py-3">
                    <span className={user.isActive ? 'badge-green' : 'badge-red'}>{user.isActive ? 'Active' : 'Banned'}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => toggleActive(user)} title={user.isActive ? 'Deactivate' : 'Activate'}
                        className={`p-1.5 rounded-lg transition-all ${user.isActive ? 'text-slate-400 hover:text-red-400 hover:bg-red-500/10' : 'text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10'}`}>
                        {user.isActive ? <FiXCircle size={16} /> : <FiCheckCircle size={16} />}
                      </button>
                      {user.role === 'publisher' && (
                        <button onClick={() => verifyPublisher(user)} title={user.publisherInfo?.isVerified ? 'Remove verification' : 'Verify publisher'}
                          className={`p-1.5 rounded-lg transition-all ${user.publisherInfo?.isVerified ? 'text-indigo-400' : 'text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10'}`}>
                          <FiShield size={16} />
                        </button>
                      )}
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
