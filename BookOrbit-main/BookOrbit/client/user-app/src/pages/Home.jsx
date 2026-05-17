import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { booksAPI, categoriesAPI } from '../services/api'
import { BookCard, SectionSkeleton } from '../components/common/BookCard'
import { FiSearch, FiArrowRight, FiBookOpen, FiDownload, FiUsers, FiStar } from 'react-icons/fi'
import { HiSparkles, HiLightningBolt, HiCollection } from 'react-icons/hi'

const CATEGORY_ICONS = {
  fiction: '📖', 'non-fiction': '📚', science: '🔬', technology: '💻',
  history: '🏛️', biography: '👤', poetry: '✍️', romance: '💕',
  mystery: '🔍', fantasy: '🧙', 'self-help': '🌟', business: '💼',
  default: '📕'
}

export default function Home() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [featured, setFeatured] = useState([])
  const [trending, setTrending] = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const [featRes, trendRes, newRes, catRes] = await Promise.all([
          booksAPI.getAll({ featured: 'true', limit: 6 }),
          booksAPI.getAll({ trending: 'true', limit: 6 }),
          booksAPI.getAll({ sort: '-createdAt', limit: 8 }),
          categoriesAPI.getAll(),
        ])
        setFeatured(featRes.data.books)
        setTrending(trendRes.data.books)
        setNewArrivals(newRes.data.books)
        setCategories(catRes.data.categories.slice(0, 10))
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-16">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-accent-cyan/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-accent-purple/15 rounded-full blur-3xl" />
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(rgba(99,102,241,0.5) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(99,102,241,0.5) 1px, transparent 1px)`,
              backgroundSize: '60px 60px'
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary-500/30 text-primary-300 text-sm mb-8"
            >
              <HiSparkles className="text-amber-400" />
              <span>AI-Powered Digital Library</span>
              <span className="w-px h-4 bg-white/20" />
              <span className="text-slate-400">Free forever</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="font-display font-black text-5xl sm:text-7xl lg:text-8xl text-white mb-6 leading-tight"
            >
              Publish Freely.
              <br />
              <span className="hero-gradient-text">Read Endlessly.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-slate-400 text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              Your gateway to a universe of free books. Discover, read, and share
              knowledge without limits.
            </motion.p>

            {/* Search Bar */}
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              onSubmit={handleSearch}
              className="flex items-center gap-3 max-w-2xl mx-auto mb-12"
            >
              <div className="flex-1 flex items-center gap-3 glass rounded-2xl px-5 py-4 border-primary-500/20 focus-within:border-primary-500/60 transition-all">
                <FiSearch className="text-slate-500 flex-shrink-0" size={20} />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search books, authors, categories..."
                  className="flex-1 bg-transparent text-white placeholder-slate-500 outline-none"
                />
              </div>
              <button type="submit" className="btn-primary py-4 flex-shrink-0">
                Search
              </button>
            </motion.form>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap items-center justify-center gap-8"
            >
              {[
                { icon: FiBookOpen, value: '50,000+', label: 'Books' },
                { icon: FiUsers, value: '200K+', label: 'Readers' },
                { icon: FiDownload, value: '1M+', label: 'Downloads' },
                { icon: FiStar, value: '4.8/5', label: 'Rating' },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex items-center gap-2 text-center">
                  <Icon className="text-primary-400" size={18} />
                  <div>
                    <p className="font-display font-bold text-white text-lg leading-none">{value}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{label}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
        >
          <div className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center pt-1">
            <div className="w-1 h-2 bg-primary-400 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* Categories */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="text-primary-400 text-sm font-medium mb-1 flex items-center gap-2">
              <HiCollection size={14} /> Browse by Genre
            </p>
            <h2 className="section-title">Explore Categories</h2>
          </div>
          <Link to="/categories" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors group">
            View all <FiArrowRight className="group-hover:translate-x-1 transition-transform" size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {categories.map((cat, i) => (
            <motion.div
              key={cat._id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={`/explore?category=${cat._id}`}
                className="group card p-4 flex flex-col items-center text-center hover:border-primary-500/50"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform"
                  style={{ background: `${cat.color}20`, border: `1px solid ${cat.color}30` }}
                >
                  {CATEGORY_ICONS[cat.slug] || CATEGORY_ICONS.default}
                </div>
                <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">{cat.name}</span>
                <span className="text-xs text-slate-600 mt-0.5">{cat.bookCount} books</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Books */}
      {(featured.length > 0 || loading) && (
        <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-amber-400 text-sm font-medium mb-1 flex items-center gap-2">
                ⭐ Staff Picks
              </p>
              <h2 className="section-title">Featured Books</h2>
            </div>
            <Link to="/explore?featured=true" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors group">
              See all <FiArrowRight className="group-hover:translate-x-1 transition-transform" size={14} />
            </Link>
          </div>
          {loading ? (
            <SectionSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {featured.map((book, i) => <BookCard key={book._id} book={book} index={i} />)}
            </div>
          )}
        </section>
      )}

      {/* Trending */}
      {(trending.length > 0 || loading) && (
        <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-rose-400 text-sm font-medium mb-1 flex items-center gap-2">
                🔥 Hot Right Now
              </p>
              <h2 className="section-title">Trending Books</h2>
            </div>
            <Link to="/explore?trending=true" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors group">
              See all <FiArrowRight className="group-hover:translate-x-1 transition-transform" size={14} />
            </Link>
          </div>
          {loading ? (
            <SectionSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {trending.map((book, i) => <BookCard key={book._id} book={book} index={i} />)}
            </div>
          )}
        </section>
      )}

      {/* New Arrivals */}
      <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-cyan-400 text-sm font-medium mb-1 flex items-center gap-2">
              ✨ Just Added
            </p>
            <h2 className="section-title">New Arrivals</h2>
          </div>
          <Link to="/explore?sort=-createdAt" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors group">
            See all <FiArrowRight className="group-hover:translate-x-1 transition-transform" size={14} />
          </Link>
        </div>
        {loading ? (
          <SectionSkeleton count={8} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
            {newArrivals.map((book, i) => <BookCard key={book._id} book={book} index={i} />)}
          </div>
        )}
      </section>

      {/* AI Feature Banner */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-900 via-primary-800/80 to-dark-card border border-primary-500/20 p-8 md:p-12">
          <div className="absolute top-0 right-0 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl -mr-20 -mt-20" />
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <div className="flex items-center gap-2 text-primary-300 text-sm font-medium mb-3">
                <HiSparkles className="text-amber-400" /> AI-Powered
              </div>
              <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-3">
                Smart Recommendations
              </h2>
              <p className="text-slate-400 max-w-lg">
                Our AI analyzes your reading history, preferences, and ratings to suggest books you'll love. The more you read, the smarter it gets.
              </p>
            </div>
            <Link to="/dashboard" className="flex-shrink-0 btn-primary text-lg px-8 py-4 flex items-center gap-2">
              <HiSparkles /> Try Now
            </Link>
          </div>
        </div>
      </section>

      {/* Publisher CTA */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-display font-bold text-4xl text-white mb-4">
            Share Your Knowledge
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto mb-8">
            Join thousands of publishers sharing their books with the world. Free uploads, global reach.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/signup?role=publisher" className="btn-primary text-lg px-8 py-4">
              Start Publishing
            </Link>
            <Link to="/about" className="btn-secondary text-lg px-8 py-4">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="section-title text-center mb-12">What Readers Say</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Sarah Johnson', role: 'Student', text: 'Book Orbit has completely transformed how I discover new books. The AI recommendations are spot-on!', rating: 5 },
            { name: 'Marcus Chen', role: 'Publisher', text: 'As a publisher, I love how easy it is to upload and share my work. The analytics dashboard is incredibly helpful.', rating: 5 },
            { name: 'Priya Patel', role: 'Reader', text: 'The reading experience is amazing. Dark mode, zoom controls, and bookmark features make it perfect for long reads.', rating: 5 },
          ].map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card p-6"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(t.rating)].map((_, j) => (
                  <FiStar key={j} size={14} className="text-amber-400" fill="currentColor" />
                ))}
              </div>
              <p className="text-slate-300 text-sm leading-relaxed mb-4">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center text-white text-xs font-bold">
                  {t.name[0]}
                </div>
                <div>
                  <p className="text-white text-sm font-medium">{t.name}</p>
                  <p className="text-slate-500 text-xs">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
