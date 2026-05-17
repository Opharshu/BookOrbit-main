import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiBookOpen } from 'react-icons/fi'
import { HiSparkles } from 'react-icons/hi'

export default function Signup() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const defaultRole = searchParams.get('role') || 'reader'

  const [form, setForm] = useState({ name: '', email: '', password: '', role: defaultRole })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
    setLoading(true)
    try {
      await register(form.name, form.email, form.password, form.role)
      toast.success('Account created! Welcome to Book Orbit 🚀')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-primary-900 via-dark-bg to-dark-card items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-accent-cyan/10 rounded-full blur-3xl" />
        </div>
        <div className="relative text-center px-12">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center mx-auto mb-6">
            <FiBookOpen size={36} className="text-white" />
          </div>
          <h2 className="font-display font-black text-4xl text-white mb-4">Join Book<span className="gradient-text">Orbit</span></h2>
          <p className="text-slate-400 text-lg mb-10">Start your reading journey today</p>
          <div className="space-y-4 text-left">
            {[
              { icon: '📚', text: 'Access 50,000+ free books' },
              { icon: '🤖', text: 'AI-powered recommendations' },
              { icon: '📖', text: 'Read online or download' },
              { icon: '🔖', text: 'Bookmark and track progress' },
            ].map(f => (
              <div key={f.text} className="flex items-center gap-3 text-slate-300 text-sm">
                <span className="text-xl">{f.icon}</span>
                {f.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 bg-dark-bg">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center">
              <FiBookOpen size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-white text-lg">BookOrbit</span>
          </div>

          <h1 className="font-display font-bold text-3xl text-white mb-2">Create account</h1>
          <p className="text-slate-500 mb-8">Join the universe of free books</p>

          {/* Role Selector */}
          <div className="flex gap-3 mb-6">
            {[
              { value: 'reader', label: '📖 Reader', desc: 'Browse & read books' },
              { value: 'publisher', label: '✍️ Publisher', desc: 'Upload & share books' },
            ].map(r => (
              <button
                key={r.value}
                type="button"
                onClick={() => setForm({ ...form, role: r.value })}
                className={`flex-1 p-3 rounded-xl border text-left transition-all ${
                  form.role === r.value
                    ? 'border-primary-500 bg-primary-500/10 text-white'
                    : 'border-white/10 text-slate-400 hover:border-white/20'
                }`}
              >
                <div className="text-sm font-medium">{r.label}</div>
                <div className="text-xs mt-0.5 opacity-70">{r.desc}</div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full name</label>
              <div className="relative">
                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="input pl-11" placeholder="John Doe" required />
              </div>
            </div>
            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  className="input pl-11" placeholder="you@example.com" required />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input type={showPass ? 'text' : 'password'} value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="input pl-11 pr-11" placeholder="Min. 6 characters" required />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-600">
              By signing up, you agree to our{' '}
              <Link to="/terms" className="text-primary-400 hover:underline">Terms</Link> and{' '}
              <Link to="/privacy" className="text-primary-400 hover:underline">Privacy Policy</Link>
            </p>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </div>
              ) : (
                <span className="flex items-center justify-center gap-2"><HiSparkles /> Create Account</span>
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10" /></div>
            <div className="relative flex justify-center text-xs text-slate-600 bg-dark-bg px-4">Already have an account?</div>
          </div>
          <Link to="/login" className="btn-secondary w-full text-center block py-3.5">Sign In</Link>
        </motion.div>
      </div>
    </div>
  )
}
