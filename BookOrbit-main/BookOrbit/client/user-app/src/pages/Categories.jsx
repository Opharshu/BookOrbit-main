import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { categoriesAPI } from '../services/api'

const ICONS = { fiction:'📖','non-fiction':'📚',science:'🔬',technology:'💻',history:'🏛️',biography:'👤',poetry:'✍️',romance:'💕',mystery:'🔍',fantasy:'🧙','self-help':'🌟',business:'💼',philosophy:'🧠',religion:'🕊️',art:'🎨',cooking:'🍳',travel:'✈️',health:'💪',default:'📕' }

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    categoriesAPI.getAll().then(r => setCategories(r.data.categories)).finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      <div className="text-center mb-14">
        <h1 className="font-display font-black text-5xl text-white mb-4">Browse Categories</h1>
        <p className="text-slate-400 text-lg">Discover books across every genre and topic</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {categories.map((cat, i) => (
            <motion.div key={cat._id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}>
              <Link to={`/explore?category=${cat._id}`}
                className="group card p-6 flex flex-col items-center text-center hover:border-primary-500/50 block">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform duration-300"
                  style={{ background: `${cat.color}20`, border: `1px solid ${cat.color}30` }}>
                  {ICONS[cat.slug] || ICONS.default}
                </div>
                <h3 className="font-semibold text-white mb-1 group-hover:text-primary-300 transition-colors">{cat.name}</h3>
                <p className="text-slate-500 text-sm">{cat.bookCount} books</p>
                {cat.description && <p className="text-slate-600 text-xs mt-2 line-clamp-2">{cat.description}</p>}
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
