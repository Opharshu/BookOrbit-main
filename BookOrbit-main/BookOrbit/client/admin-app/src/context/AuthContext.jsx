import { createContext, useContext, useState, useEffect } from 'react'
import { adminAPI } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('bo_admin_token')
    if (token) adminAPI.me().then(r => { if (r.data.user.role === 'admin') setUser(r.data.user); else { localStorage.removeItem('bo_admin_token'); } }).catch(() => localStorage.removeItem('bo_admin_token')).finally(() => setLoading(false))
    else setLoading(false)
  }, [])

  const login = async (email, password) => {
    const { data } = await adminAPI.login({ email, password })
    if (data.user.role !== 'admin') throw new Error('Admin access only')
    localStorage.setItem('bo_admin_token', data.token)
    setUser(data.user)
  }

  const logout = () => { localStorage.removeItem('bo_admin_token'); setUser(null); toast.success('Logged out') }

  return <AuthContext.Provider value={{ user, loading, login, logout, isAdmin: user?.role === 'admin' }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
