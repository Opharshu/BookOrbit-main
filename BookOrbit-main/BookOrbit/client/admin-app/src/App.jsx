import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import AdminLogin from './pages/Login'
import AdminLayout from './components/AdminLayout'
import Dashboard from './pages/Dashboard'
import Users from './pages/Users'
import Books from './pages/Books'
import Reports from './pages/Reports'
import Categories from './pages/Categories'
import Analytics from './pages/Analytics'

function RequireAdmin({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"/></div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ style: { background:'#111128', color:'#e2e8f0', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'12px' } }} />
        <Routes>
          <Route path="/login" element={<AdminLogin />} />
          <Route path="/*" element={
            <RequireAdmin>
              <AdminLayout>
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/users" element={<Users />} />
                  <Route path="/books" element={<Books />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="/categories" element={<Categories />} />
                  <Route path="/analytics" element={<Analytics />} />
                </Routes>
              </AdminLayout>
            </RequireAdmin>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
