import { motion } from 'framer-motion'

export default function Contact() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center mb-12">
          <h1 className="font-display font-black text-5xl text-white mb-4">Get in Touch</h1>
          <p className="text-slate-400">Have a question, suggestion, or just want to say hi?</p>
        </div>
        <div className="card p-8">
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label">First Name</label><input className="input" placeholder="John" /></div>
              <div><label className="label">Last Name</label><input className="input" placeholder="Doe" /></div>
            </div>
            <div><label className="label">Email</label><input type="email" className="input" placeholder="you@example.com" /></div>
            <div>
              <label className="label">Subject</label>
              <select className="input">
                <option>General Inquiry</option>
                <option>Publisher Support</option>
                <option>Technical Issue</option>
                <option>Report Content</option>
                <option>Partnership</option>
              </select>
            </div>
            <div><label className="label">Message</label><textarea className="input resize-none" rows={5} placeholder="Tell us what's on your mind..." /></div>
            <button className="btn-primary w-full py-3.5">Send Message</button>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-8">
          {[
            { emoji: '📧', label: 'Email', value: 'hello@bookorbit.app' },
            { emoji: '🐦', label: 'Twitter', value: '@bookorbit' },
            { emoji: '💬', label: 'Discord', value: 'discord.gg/bookorbit' },
          ].map(c => (
            <div key={c.label} className="card p-4 text-center">
              <div className="text-2xl mb-2">{c.emoji}</div>
              <p className="text-slate-500 text-xs">{c.label}</p>
              <p className="text-white text-xs font-medium mt-1">{c.value}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
