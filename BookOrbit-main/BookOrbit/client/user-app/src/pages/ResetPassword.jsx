import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FiLock, FiEye, FiEyeOff, FiBookOpen } from 'react-icons/fi'

export default function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password.length < 6) return toast.error('Password must be at least 6 characters')
    if (password !== confirm) return toast.error('Passwords do not match')
    setLoading(true)
    try {
      await authAPI.resetPassword(token, { password })
      toast.success('Password reset! Logging you in...')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired reset link')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 justify-center mb-8">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center">
            <FiBookOpen className="text-white" size={18} />
          </div>
          <span className="font-display font-bold text-white text-xl">Book<span className="gradient-text">Orbit</span></span>
        </Link>

        <div className="card p-8">
          <h2 className="font-display font-bold text-2xl text-white mb-2">Set new password</h2>
          <p className="text-slate-400 text-sm mb-8">Choose a strong password for your account.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">New Password</label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input pl-11 pr-11"
                  placeholder="Minimum 6 characters"
                  required
                  minLength={6}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  className="input pl-11"
                  placeholder="Repeat your new password"
                  required
                />
              </div>
            </div>

            {/* Password strength indicator */}
            {password && (
              <div className="space-y-1.5">
                <div className="flex gap-1">
                  {[6, 8, 10, 14].map((len, i) => (
                    <div key={i} className={`flex-1 h-1 rounded-full transition-colors ${
                      password.length >= len
                        ? ['bg-red-500', 'bg-amber-500', 'bg-yellow-400', 'bg-emerald-500'][i]
                        : 'bg-white/10'
                    }`} />
                  ))}
                </div>
                <p className="text-xs text-slate-500">
                  {password.length < 6 ? 'Too short' :
                   password.length < 8 ? 'Weak' :
                   password.length < 10 ? 'Fair' :
                   password.length < 14 ? 'Good' : 'Strong'} password
                </p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 disabled:opacity-50">
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>

          <p className="text-center text-slate-500 text-sm mt-6">
            Remember your password? <Link to="/login" className="text-primary-400 hover:text-primary-300">Log in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
