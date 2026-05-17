import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'

// Layout
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'

// Pages
import Home from './pages/Home'
import Explore from './pages/Explore'
import Categories from './pages/Categories'
import BookDetails from './pages/BookDetails'
import SearchResults from './pages/SearchResults'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import About from './pages/About'
import Contact from './pages/Contact'
import PublisherProfile from './pages/PublisherProfile'

// Reader Dashboard Pages
import ReaderDashboard from './pages/reader/Dashboard'
import BookReader from './pages/BookReader'
import ProfileSettings from './pages/ProfileSettings'

// Publisher Dashboard Pages
import PublisherDashboard from './pages/publisher/Dashboard'
import UploadBook from './pages/publisher/UploadBook'
import ManageBooks from './pages/publisher/ManageBooks'
import PublisherAnalytics from './pages/publisher/Analytics'
import EditBook from './pages/publisher/EditBook'

// Protected Route wrapper
import ProtectedRoute from './components/common/ProtectedRoute'
import AIChatbot from './components/AIChatbot'

function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-dark-bg">
      <Navbar />
      <main className="flex-1 page-enter">{children}</main>
      <Footer />
    </div>
  )
}

function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-dark-bg">
      <Navbar />
      <div className="flex">{children}</div>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#111128',
                color: '#e2e8f0',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
              },
              success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
          <Routes>            {/* Public Routes */}
            <Route path="/" element={<Layout><Home /></Layout>} />
            <Route path="/explore" element={<Layout><Explore /></Layout>} />
            <Route path="/categories" element={<Layout><Categories /></Layout>} />
            <Route path="/books/:slug" element={<Layout><BookDetails /></Layout>} />
            <Route path="/search" element={<Layout><SearchResults /></Layout>} />
            <Route path="/about" element={<Layout><About /></Layout>} />
            <Route path="/contact" element={<Layout><Contact /></Layout>} />
            <Route path="/publishers/:id" element={<Layout><PublisherProfile /></Layout>} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />

            {/* Reader Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute roles={['reader', 'publisher', 'admin']}>
                <Layout><ReaderDashboard /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute>
                <Layout><ProfileSettings /></Layout>
              </ProtectedRoute>
            } />

            {/* Book Reader */}
            <Route path="/read/:bookId" element={
              <ProtectedRoute>
                <BookReader />
              </ProtectedRoute>
            } />

            {/* Publisher Routes */}
            <Route path="/publisher" element={
              <ProtectedRoute roles={['publisher', 'admin']}>
                <Layout><PublisherDashboard /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/publisher/upload" element={
              <ProtectedRoute roles={['publisher', 'admin']}>
                <Layout><UploadBook /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/publisher/books" element={
              <ProtectedRoute roles={['publisher', 'admin']}>
                <Layout><ManageBooks /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/publisher/analytics" element={
              <ProtectedRoute roles={['publisher', 'admin']}>
                <Layout><PublisherAnalytics /></Layout>
              </ProtectedRoute>
            } />
            <Route path="/publisher/edit/:id" element={
              <ProtectedRoute roles={['publisher', 'admin']}>
                <Layout><EditBook /></Layout>
              </ProtectedRoute>
            } />

            {/* 404 */}
            <Route path="*" element={<Layout><NotFound /></Layout>} />
          </Routes>
          <AIChatbot />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

function NotFound() {
  return (
    <div className="min-h-96 flex flex-col items-center justify-center text-center px-4">
      <div className="text-8xl font-display font-black gradient-text mb-4">404</div>
      <h2 className="text-2xl font-bold text-white mb-2">Page Not Found</h2>
      <p className="text-slate-400 mb-8">The page you're looking for doesn't exist in this orbit.</p>
      <Link to="/" className="btn-primary">Return to Earth</Link>
    </div>
  )
}
