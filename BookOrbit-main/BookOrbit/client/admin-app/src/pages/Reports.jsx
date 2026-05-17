import { useState, useEffect } from 'react'
import { adminAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FiFlag, FiCheck, FiX } from 'react-icons/fi'

export default function Reports() {
  const [reports, setReports] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('pending')
  const [page, setPage] = useState(1)

  const fetchReports = async () => {
    setLoading(true)
    try {
      const { data } = await adminAPI.getReports({ status, page, limit: 20 })
      setReports(data.reports); setTotal(data.total)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchReports() }, [status, page])

  const resolve = async (id, newStatus) => {
    try {
      await adminAPI.updateReport(id, { status: newStatus })
      setReports(prev => prev.map(r => r._id === id ? { ...r, status: newStatus } : r))
      toast.success(`Report ${newStatus}`)
    } catch { toast.error('Failed') }
  }

  const typeColor = { copyright:'badge-red', spam:'badge-yellow', inappropriate:'badge-red', malware:'badge-red', other:'badge-blue' }
  const statusColor = { pending:'badge-yellow', reviewed:'badge-blue', resolved:'badge-green', dismissed:'text-xs px-2 py-1 rounded-full bg-slate-500/10 text-slate-400' }

  return (
    <div className="space-y-5">
      <div className="flex gap-3">
        {['pending','reviewed','resolved','dismissed'].map(s => (
          <button key={s} onClick={() => { setStatus(s); setPage(1) }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${status === s ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/20' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}>
            {s}
          </button>
        ))}
      </div>
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-white/5">
          <h2 className="font-bold text-white">Reports <span className="text-slate-500 font-normal">({total})</span></h2>
        </div>
        <div className="divide-y divide-white/5">
          {loading ? [...Array(5)].map((_, i) => <div key={i} className="p-4"><div className="h-12 bg-white/5 rounded animate-pulse" /></div>)
          : reports.length === 0 ? <div className="text-center py-12 text-slate-500">No reports found</div>
          : reports.map(report => (
            <div key={report._id} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <FiFlag size={13} className="text-red-400 flex-shrink-0" />
                    <span className={typeColor[report.type] || 'badge-blue'}>{report.type}</span>
                    <span className={statusColor[report.status]}>{report.status}</span>
                    {report.book && <span className="text-xs text-slate-500 truncate max-w-40">Book: {report.book.title}</span>}
                  </div>
                  <p className="text-slate-300 text-sm">{report.description}</p>
                  <p className="text-slate-500 text-xs mt-1">By: {report.reporter?.name} · {new Date(report.createdAt).toLocaleDateString()}</p>
                </div>
                {report.status === 'pending' && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => resolve(report._id, 'resolved')} className="p-2 rounded-lg text-emerald-400 hover:bg-emerald-500/10 transition-all" title="Resolve"><FiCheck size={15} /></button>
                    <button onClick={() => resolve(report._id, 'dismissed')} className="p-2 rounded-lg text-slate-400 hover:bg-white/10 transition-all" title="Dismiss"><FiX size={15} /></button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        {total > 20 && (
          <div className="p-4 border-t border-white/5 flex gap-2 justify-end">
            <button onClick={() => setPage(p => p - 1)} disabled={page <= 1} className="btn-primary py-1.5 px-3 text-sm disabled:opacity-30">←</button>
            <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total/20)} className="btn-primary py-1.5 px-3 text-sm disabled:opacity-30">→</button>
          </div>
        )}
      </div>
    </div>
  )
}
