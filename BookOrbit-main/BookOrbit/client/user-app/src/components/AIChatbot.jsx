import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { HiSparkles } from 'react-icons/hi'
import { FiX, FiSend, FiBookOpen } from 'react-icons/fi'

const SYSTEM_PROMPT = `You are Book Orbit's AI assistant — a friendly, knowledgeable book recommender for an online free book platform.

Your job:
- Recommend books based on user interests, mood, or genre preferences
- Answer questions about books, authors, and reading
- Be concise (2-4 sentences max per response)
- Always end with a specific book recommendation or question to engage the user

When recommending a book, format it like:
📚 **[Book Title]** by [Author] — [one line why they'd love it]

Keep responses short, warm, and enthusiastic. You love books!`

export default function AIChatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm Orbit AI 🚀 — your personal book guide. Tell me what you're in the mood for and I'll find the perfect read for you!"
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 200)
    }
  }, [open])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || loading) return

    const userMsg = { role: 'user', content: text }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 300,
          system: SYSTEM_PROMPT,
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        })
      })

      const data = await response.json()
      const reply = data.content?.[0]?.text || "I'm having trouble thinking right now. Try asking me about your favorite genre!"

      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Oops, I ran into an issue! But I know you'll find something great in our library. Try browsing by category 📚"
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // Parse message content for bold markdown
  const renderContent = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g)
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>
      }
      return <span key={i}>{part}</span>
    })
  }

  return (
    <>
      {/* Floating button */}
      <div className="fixed bottom-6 right-6 z-40">
        <AnimatePresence>
          {!open && (
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              onClick={() => setOpen(true)}
              className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-500 to-accent-cyan shadow-2xl shadow-primary-500/40 flex items-center justify-center text-white hover:scale-110 transition-transform"
              title="Ask Orbit AI for book recommendations"
            >
              <HiSparkles size={24} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Chat window */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="absolute bottom-0 right-0 w-80 sm:w-96 rounded-2xl overflow-hidden shadow-2xl border border-white/10"
              style={{ background: 'linear-gradient(135deg, #0d0d2b 0%, #111128 100%)' }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10"
                style={{ background: 'linear-gradient(90deg, #4f46e5, #0ea5e9)' }}>
                <div className="flex items-center gap-2">
                  <HiSparkles className="text-white" size={18} />
                  <div>
                    <p className="text-white text-sm font-semibold">Orbit AI</p>
                    <p className="text-white/60 text-xs">Book recommendations</p>
                  </div>
                </div>
                <button onClick={() => setOpen(false)} className="text-white/60 hover:text-white transition-colors">
                  <FiX size={18} />
                </button>
              </div>

              {/* Messages */}
              <div className="h-72 overflow-y-auto p-4 space-y-3 scrollbar-thin">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'assistant' && (
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center flex-shrink-0 mr-2 mt-0.5">
                        <HiSparkles className="text-white" size={12} />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-primary-600/80 text-white rounded-br-sm'
                          : 'bg-white/5 border border-white/10 text-slate-300 rounded-bl-sm'
                      }`}
                    >
                      {renderContent(msg.content)}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex justify-start">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center flex-shrink-0 mr-2">
                      <HiSparkles className="text-white" size={12} />
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl rounded-bl-sm px-4 py-3">
                      <div className="flex gap-1">
                        {[0, 1, 2].map(i => (
                          <div key={i} className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-bounce"
                            style={{ animationDelay: `${i * 0.15}s` }} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick prompts */}
              {messages.length <= 1 && (
                <div className="px-4 pb-2 flex flex-wrap gap-2">
                  {['Sci-fi thriller', 'Personal growth', 'Classic romance', 'History'].map(prompt => (
                    <button
                      key={prompt}
                      onClick={async () => {
                        const userMsg = { role: 'user', content: prompt }
                        const newMessages = [...messages, userMsg]
                        setMessages(newMessages)
                        setLoading(true)
                        try {
                          const response = await fetch('https://api.anthropic.com/v1/messages', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              model: 'claude-sonnet-4-20250514',
                              max_tokens: 300,
                              system: SYSTEM_PROMPT,
                              messages: newMessages.map(m => ({ role: m.role, content: m.content }))
                            })
                          })
                          const data = await response.json()
                          const reply = data.content?.[0]?.text || "Try browsing our library!"
                          setMessages(prev => [...prev, { role: 'assistant', content: reply }])
                        } catch {
                          setMessages(prev => [...prev, { role: 'assistant', content: "Browse our library for great reads! 📚" }])
                        } finally { setLoading(false) }
                      }}
                      className="px-3 py-1 rounded-full text-xs border border-white/10 text-slate-400 hover:text-white hover:border-primary-500/50 transition-all"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <div className="px-4 py-3 border-t border-white/10 flex gap-2">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="What kind of book are you looking for?"
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm outline-none focus:border-primary-500/50 transition-colors"
                />
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || loading}
                  className="w-10 h-10 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors flex-shrink-0"
                >
                  <FiSend size={15} className="text-white" />
                </button>
              </div>

              {/* Footer link */}
              <div className="px-4 pb-3 text-center">
                <Link to="/explore" onClick={() => setOpen(false)} className="text-xs text-slate-600 hover:text-primary-400 transition-colors flex items-center justify-center gap-1">
                  <FiBookOpen size={11} /> Browse all books
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
