import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { booksAPI, userAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import {
  FiArrowLeft, FiSun, FiMoon, FiPlus, FiMinus,
  FiDownload, FiMaximize, FiMinimize, FiChevronLeft, FiChevronRight
} from 'react-icons/fi'

// Lazy-load ePub reader only when needed
let ReactReader = null

export default function BookReader() {
  const { bookId } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [book, setBook] = useState(null)
  const [fileUrl, setFileUrl] = useState('')
  const [fileType, setFileType] = useState('pdf')
  const [loading, setLoading] = useState(true)
  const [darkMode, setDarkMode] = useState(true)
  const [zoom, setZoom] = useState(100)
  const [fullscreen, setFullscreen] = useState(false)
  const [pdfError, setPdfError] = useState(false)
  const [pdfLoaded, setPdfLoaded] = useState(false)
  const [epubLocation, setEpubLocation] = useState(null)
  const [epubPage, setEpubPage] = useState({ current: 0, total: 0 })
  const [epubReaderReady, setEpubReaderReady] = useState(false)
  const controlsTimer = useRef(null)
  const startTime = useRef(Date.now())
  const currentPageRef = useRef(0)
  const renditionRef = useRef(null)

  useEffect(() => {
    const init = async () => {
      try {
        const bookRes = await booksAPI.getOne(bookId)
        setBook(bookRes.data.book)
        
        const readRes = await booksAPI.read(bookId)
        const fileUrl = readRes.data.fileUrl
        const ft = readRes.data.fileType || 'pdf'
        
        if (!fileUrl) {
          toast.error('Book file URL not available')
          navigate(-1)
          return
        }
        
        setFileUrl(fileUrl)
        setFileType(ft)
        console.log('Book loaded:', { fileUrl, fileType: ft })

        // Dynamically import react-reader only for epub
        if (ft === 'epub') {
          try {
            const mod = await import('react-reader')
            ReactReader = mod.ReactReader
            setEpubReaderReady(true)
          } catch (err) {
            console.error('Failed to load ePub reader:', err)
            // fallback to download if react-reader unavailable
          }
        }
      } catch (err) {
        console.error('Error loading book:', err)
        toast.error(err.response?.data?.message || 'Failed to load book')
        navigate(-1)
      } finally {
        setLoading(false)
      }
    }
    init()

    return () => {
      const timeSpent = Math.round((Date.now() - startTime.current) / 1000)
      if (isAuthenticated && bookId && currentPageRef.current > 0) {
        userAPI.updateProgress({
          bookId,
          currentPage: currentPageRef.current,
          totalPages: epubPage.total || 0,
          timeSpent
        }).catch(() => {})
      }
    }
  }, [bookId])

  // Auto-hide controls
  useEffect(() => {
    const resetTimer = () => {
      setShowControls(true)
      clearTimeout(controlsTimer.current)
      controlsTimer.current = setTimeout(() => setShowControls(false), 4000)
    }
    window.addEventListener('mousemove', resetTimer)
    window.addEventListener('touchstart', resetTimer)
    resetTimer()
    return () => {
      window.removeEventListener('mousemove', resetTimer)
      window.removeEventListener('touchstart', resetTimer)
      clearTimeout(controlsTimer.current)
    }
  }, [])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setFullscreen(true)
    } else {
      document.exitFullscreen()
      setFullscreen(false)
    }
  }

  const handleDownload = async () => {
    try {
      const { data } = await booksAPI.download(book._id)
      if (!data.downloadUrl) {
        toast.error('No download URL available')
        return
      }
      // The backend now formats the Cloudinary URL correctly for download
      const downloadUrl = data.downloadUrl;
      window.open(downloadUrl, '_blank')
      toast.success('Download started!')
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Download failed')
    }
  }

  // ePub rendition callback — track page
  const getRendition = useCallback((rendition) => {
    renditionRef.current = rendition
    rendition.themes.fontSize('100%')
    rendition.on('relocated', (loc) => {
      const pg = loc?.start?.displayed?.page || 0
      const total = loc?.start?.displayed?.total || 0
      currentPageRef.current = pg
      setEpubPage({ current: pg, total })
    })
    if (darkMode) {
      rendition.themes.override('color', '#e2e8f0')
      rendition.themes.override('background', '#0a0a1a')
    }
  }, [darkMode])

  // ePub dark mode toggle
  useEffect(() => {
    if (renditionRef.current) {
      if (darkMode) {
        renditionRef.current.themes.override('color', '#e2e8f0')
        renditionRef.current.themes.override('background', '#0a0a1a')
      } else {
        renditionRef.current.themes.override('color', '#1e293b')
        renditionRef.current.themes.override('background', '#f8fafc')
      }
    }
  }, [darkMode])

  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400">Loading book...</p>
      </div>
    </div>
  )

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? 'bg-gray-950' : 'bg-gray-100'} transition-colors`}>
      {/* Top Controls Bar */}
      <div className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${showControls ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full'}`}>
        <div className="glass-dark border-b border-white/10 px-4 py-3 flex items-center justify-between gap-4">
          {/* Left */}
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => navigate(-1)} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all flex-shrink-0">
              <FiArrowLeft size={18} />
            </button>
            <div className="min-w-0">
              <p className="text-white text-sm font-medium truncate">{book?.title}</p>
              <p className="text-slate-500 text-xs truncate">{book?.author}</p>
            </div>
          </div>

          {/* Center */}
          <div className="hidden sm:flex items-center gap-3">
            {fileType === 'pdf' ? (
              <>
                <button onClick={() => setZoom(z => Math.max(50, z - 10))} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                  <FiMinus size={16} />
                </button>
                <span className="text-slate-300 text-sm w-14 text-center">{zoom}%</span>
                <button onClick={() => setZoom(z => Math.min(200, z + 10))} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                  <FiPlus size={16} />
                </button>
              </>
            ) : epubPage.total > 0 ? (
              <span className="text-slate-400 text-sm">
                Page {epubPage.current} of {epubPage.total}
              </span>
            ) : null}
          </div>

          {/* Right */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all" title="Toggle theme">
              {darkMode ? <FiSun size={16} /> : <FiMoon size={16} />}
            </button>
            <button onClick={handleDownload} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all" title="Download">
              <FiDownload size={16} />
            </button>
            <button onClick={toggleFullscreen} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all" title="Fullscreen">
              {fullscreen ? <FiMinimize size={16} /> : <FiMaximize size={16} />}
            </button>
          </div>
        </div>
      </div>

      {/* Reader Content */}
      <div className="flex-1 pt-14">
        {fileType === 'pdf' ? (
          <div className="flex justify-center overflow-auto min-h-screen">
            <div
              style={{ width: `${zoom}%`, maxWidth: '1200px', minWidth: '300px', transition: 'width 0.3s ease' }}
              className="min-h-screen"
            >
              {pdfError ? (
                <div className="flex flex-col items-center justify-center h-full bg-slate-900 rounded-lg p-6">
                  <p className="text-red-400 mb-4">Failed to load PDF document</p>
                  <p className="text-slate-400 text-sm mb-4">File URL: {fileUrl?.substring(0, 60)}...</p>
                  <button 
                    onClick={handleDownload}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                  >
                    Download Instead
                  </button>
                </div>
              ) : (
                <iframe
                  src={`https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`}
                  className="w-full"
                  style={{ height: 'calc(100vh - 56px)', border: 'none' }}
                  title={book?.title}
                  onLoad={() => { setPdfLoaded(true); console.log('PDF loaded successfully via Google Docs') }}
                  onError={() => { setPdfError(true); toast.error('Failed to load PDF'); console.error('PDF iframe error:', fileUrl) }}
                />
              )}
            </div>
          </div>
        ) : epubReaderReady && ReactReader ? (
          <div style={{ height: 'calc(100vh - 56px)' }}>
            <ReactReader
              url={fileUrl}
              location={epubLocation}
              locationChanged={(loc) => setEpubLocation(loc)}
              getRendition={getRendition}
              epubOptions={{ flow: 'paginated', manager: 'default' }}
              readerStyles={darkMode ? {
                ...defaultStyles,
                container: { ...defaultStyles.container, background: '#0a0a1a' },
                reader: { ...defaultStyles.reader, background: '#0a0a1a' },
              } : defaultStyles}
            />
          </div>
        ) : (
          // Fallback for epub without react-reader
          <div className="flex items-center justify-center min-h-screen px-8">
            <div className="card p-10 text-center max-w-md">
              <p className="text-5xl mb-4">📖</p>
              <h3 className="font-bold text-xl text-white mb-2">ePub Book</h3>
              <p className="text-slate-400 mb-6">
                Loading ePub reader... If this persists, download the book to read in your preferred app.
              </p>
              <button onClick={handleDownload} className="btn-primary flex items-center gap-2 mx-auto">
                <FiDownload size={16} /> Download ePub
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Default react-reader styles
const defaultStyles = {
  container: { overflow: 'hidden', position: 'relative' },
  readerArea: { position: 'relative', zIndex: 1, height: '100%', width: '100%', backgroundColor: '#f8fafc', transition: 'all 0.3s ease' },
  containerExpanded: { transform: 'translateX(256px)' },
  titleArea: { position: 'absolute', top: 20, right: 44, left: 44, textAlign: 'center', color: '#ccc' },
  reader: { position: 'absolute', inset: 50 },
  swipeWrapper: { position: 'absolute', top: 0, left: 0, bottom: 0, right: 0, zIndex: 200 },
  prev: { left: 1 },
  next: { right: 1 },
  arrow: { outline: 'none', border: 'none', background: 'none', position: 'absolute', top: '50%', marginTop: -32, fontSize: 60, padding: '0 10px', color: '#E2E2E2', fontFamily: 'arial, sans-serif', cursor: 'pointer', userSelect: 'none', appearance: 'none', fontWeight: 'normal' },
  arrowHover: { color: '#777' },
  tocBackground: { position: 'absolute', left: 256, top: 0, bottom: 0, right: 0, zIndex: 1 },
  loadingView: { position: 'absolute', top: '50%', left: '10%', right: '10%', color: '#ccc', textAlign: 'center', marginTop: -0.5 },
  toc: {},
  tocButton: { background: 'none', border: 'none', display: 'inline-block', visibility: 'visible', fontFamily: 'arial, sans-serif', fontSize: 16, marginTop: 10 },
  tocButtonExpanded: { background: '#f2f2f2' },
  tocButtonBar: { display: 'block', width: 30, height: 3, margin: '3px auto', background: '#ccc' },
  tocButtonId: 'tocButton',
}
