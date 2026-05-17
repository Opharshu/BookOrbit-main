import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiBookOpen, FiUsers, FiDownload, FiStar, FiHeart } from 'react-icons/fi'
import { HiSparkles } from 'react-icons/hi'

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-20">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary-500/30 text-primary-300 text-sm mb-6">
          <HiSparkles className="text-amber-400" /> Our Mission
        </div>
        <h1 className="font-display font-black text-6xl text-white mb-6">About <span className="gradient-text">Book Orbit</span></h1>
        <p className="text-slate-400 text-xl max-w-2xl mx-auto leading-relaxed">
          We believe knowledge should be free. Book Orbit is a platform where publishers share their work freely and readers discover unlimited worlds.
        </p>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
        {[
          { icon: FiBookOpen, value: '50K+', label: 'Books' },
          { icon: FiUsers, value: '200K+', label: 'Readers' },
          { icon: FiDownload, value: '1M+', label: 'Downloads' },
          { icon: FiStar, value: '4.8', label: 'Avg Rating' },
        ].map(({ icon: Icon, value, label }) => (
          <div key={label} className="card p-6 text-center">
            <Icon className="text-primary-400 mx-auto mb-3" size={28} />
            <p className="font-display font-black text-3xl text-white">{value}</p>
            <p className="text-slate-500 text-sm mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-20">
        {[
          { title: 'For Readers', emoji: '📖', text: 'Discover thousands of free books across every genre. Read online with our beautiful reader, download for offline access, track your progress, and get AI-powered recommendations tailored just for you.' },
          { title: 'For Publishers', emoji: '✍️', text: 'Share your books with the world for free. Upload PDFs and ePubs, get detailed analytics, build your audience, and receive feedback from readers globally. No fees, ever.' },
        ].map(item => (
          <div key={item.title} className="card p-8">
            <div className="text-4xl mb-4">{item.emoji}</div>
            <h3 className="font-display font-bold text-2xl text-white mb-3">{item.title}</h3>
            <p className="text-slate-400 leading-relaxed">{item.text}</p>
          </div>
        ))}
      </div>

      <div className="card p-10 text-center">
        <FiHeart className="text-rose-400 mx-auto mb-4" size={36} />
        <h2 className="font-display font-bold text-3xl text-white mb-4">Built with Love</h2>
        <p className="text-slate-400 max-w-xl mx-auto mb-8">Book Orbit is built by book lovers, for book lovers. We are committed to keeping this platform free, open, and growing.</p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link to="/signup" className="btn-primary">Join Now — It's Free</Link>
          <Link to="/explore" className="btn-secondary">Browse Books</Link>
        </div>
      </div>
    </div>
  )
}
