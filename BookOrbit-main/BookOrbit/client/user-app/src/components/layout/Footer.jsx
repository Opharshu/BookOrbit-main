import { Link } from 'react-router-dom'
import { FiBookOpen, FiGithub, FiTwitter, FiInstagram } from 'react-icons/fi'
import { HiSparkles } from 'react-icons/hi'

const footerLinks = {
  Platform: [
    { label: 'Explore Books', to: '/explore' },
    { label: 'Categories', to: '/categories' },
    { label: 'New Arrivals', to: '/explore?sort=-createdAt' },
    { label: 'Trending', to: '/explore?trending=true' },
  ],
  Publishers: [
    { label: 'Upload a Book', to: '/publisher/upload' },
    { label: 'Publisher Dashboard', to: '/publisher' },
    { label: 'Analytics', to: '/publisher/analytics' },
    { label: 'Get Verified', to: '/about' },
  ],
  Company: [
    { label: 'About Us', to: '/about' },
    { label: 'Contact', to: '/contact' },
    { label: 'Privacy Policy', to: '/privacy' },
    { label: 'Terms of Service', to: '/terms' },
  ],
}

export default function Footer() {
  return (
    <footer className="border-t border-white/5 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center">
                <FiBookOpen className="text-white" />
              </div>
              <span className="font-display font-bold text-white text-xl">
                Book<span className="gradient-text">Orbit</span>
              </span>
            </Link>
            <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
              The universe of free books. Discover, read, and share knowledge without boundaries.
            </p>
            <div className="flex items-center gap-1 mt-4 text-xs text-slate-600">
              <HiSparkles className="text-primary-500" size={12} />
              <span>AI-powered recommendations</span>
            </div>
            <div className="flex gap-3 mt-6">
              {[FiGithub, FiTwitter, FiInstagram].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-500 hover:text-white transition-all">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="font-semibold text-white text-sm mb-4">{heading}</h4>
              <ul className="space-y-2.5">
                {links.map(link => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-slate-500 hover:text-slate-300 text-sm transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-600 text-sm">
            © {new Date().getFullYear()} Book Orbit. All rights reserved.
          </p>
          <p className="text-slate-700 text-xs">
            Built with ❤️ for readers and writers worldwide
          </p>
        </div>
      </div>
    </footer>
  )
}
