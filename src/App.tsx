import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowLeft, ArrowRight, Menu, Pause, Play, Sparkles, Volume1, Volume2, VolumeX, X, Heart, Music, ExternalLink } from 'lucide-react'
import { beIntehaa, chocolates, destinations, dhireDhire, favourites, flowers, letters, loveReasons, personalPhotos, SPOTIFY_PLAYLIST_URL } from './content'
import { CupidHeartArrowLoader } from './components/CupidHeartArrowLoader'
import { FloatingPetalsCanvas } from './components/FloatingPetalsCanvas'
import { UnfoldingLoveLetter } from './components/UnfoldingLoveLetter'
import { BloomingRoseSurprise } from './components/BloomingRoseSurprise'
import { FlowerDefs } from './components/flowers'
import { LoveNotesSection } from './components/LoveNotesSection'
import { LoveJourney, scrollToJourneyPoint } from './components/LoveJourney'
import { useSiteAnimations } from './components/useSiteAnimations'
import { ScratchRevealSection } from './components/ScratchReveal'
import { PhotoPuzzle } from './components/PhotoPuzzle'
import { FinalFlourish } from './components/FinalFlourish'

interface HeartParticle {
  id: number
  x: number
  y: number
  symbol: string
  color: string
  size: number
  rotation: number
}

const reveal = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: .7 } } }
function SectionTitle({ eyebrow, title, copy }: { eyebrow?: string; title: string; copy?: string }) {
  return <div className="section-title"><span>{eyebrow || 'A little note'}</span><h2>{title}</h2>{copy && <p>{copy}</p>}</div>
}

function MessageBoxDiagram({ variant = 0 }: { variant?: number }) {
  const isRightTilted = variant % 2 === 1
  const rot = isRightTilted ? 5.5 : -5.5

  return (
    <div className="envelope-diagram" aria-hidden="true">
      <svg viewBox="0 0 96 64" width="96" height="64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id={`envGrad-${variant}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff5f7" />
            <stop offset="100%" stopColor="#fcdde5" />
          </linearGradient>
          <linearGradient id={`flapGrad-${variant}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffeef2" />
            <stop offset="100%" stopColor="#f8cbda" />
          </linearGradient>
          <linearGradient id={`heartGrad-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f47c98" />
            <stop offset="100%" stopColor="#d84d72" />
          </linearGradient>
          <filter id={`softShadow-${variant}`} x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="1" dy="3.5" stdDeviation="2.5" floodColor="#b85068" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Soft Wavy Grounding Arc */}
        <path d="M18 55 Q 48 61 78 55" stroke="rgba(200, 118, 135, 0.35)" strokeWidth="1.2" fill="none" strokeLinecap="round" />

        {/* Tiny heart below base arc */}
        <path
          d="M48 62 C48 62 45 59.8 45 58 C45 56.8 45.8 56 46.8 56 C47.4 56 47.8 56.4 48 56.8 C48.2 56.4 48.6 56 49.2 56 C50.2 56 51 56.8 51 58 C51 59.8 48 62 48 62 Z"
          fill="#e0728c"
        />

        {/* Radiance Rays (Left on variant 0/2, Right on variant 1/3) */}
        {!isRightTilted ? (
          <g className="envelope-rays">
            <line x1="7" y1="19" x2="12" y2="24" stroke="#c87687" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="4" y1="29" x2="10" y2="30" stroke="#c87687" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="5" y1="39" x2="11" y2="37" stroke="#c87687" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        ) : (
          <g className="envelope-rays">
            <line x1="89" y1="19" x2="84" y2="24" stroke="#c87687" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="92" y1="29" x2="86" y2="30" stroke="#c87687" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="91" y1="39" x2="85" y2="37" stroke="#c87687" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}

        {/* Floating Mini Hearts (Opposite side of radiance rays) */}
        {!isRightTilted ? (
          <g className="envelope-floating-hearts">
            <path
              d="M85 27 C85 27 82.5 25 82.5 23.5 C82.5 22.5 83.2 21.8 84.2 21.8 C84.7 21.8 85 22.1 85 22.5 C85 22.1 85.3 21.8 85.8 21.8 C86.8 21.8 87.5 22.5 87.5 23.5 C87.5 25 85 27 85 27 Z"
              fill="#e8849b"
            />
            <path
              d="M83 37 C83 37 80 34.5 80 33 C80 31.8 80.8 31 81.8 31 C82.4 31 82.8 31.3 83 31.7 C83.2 31.3 83.6 31 84.2 31 C85.2 31 86 31.8 86 33 C86 34.5 83 37 83 37 Z"
              fill="#f29ab0"
              opacity="0.9"
            />
          </g>
        ) : (
          <g className="envelope-floating-hearts">
            <path
              d="M11 27 C11 27 8.5 25 8.5 23.5 C8.5 22.5 9.2 21.8 10.2 21.8 C10.7 21.8 11 22.1 11 22.5 C11 22.1 11.3 21.8 11.8 21.8 C12.8 21.8 13.5 22.5 13.5 23.5 C13.5 25 11 27 11 27 Z"
              fill="#e8849b"
            />
            <path
              d="M13 37 C13 37 10 34.5 10 33 C10 31.8 10.8 31 11.8 31 C12.4 31 12.8 31.3 13 31.7 C13.2 31.3 13.6 31 14.2 31 C15.2 31 16 31.8 16 33 C16 34.5 13 37 13 37 Z"
              fill="#f29ab0"
              opacity="0.9"
            />
          </g>
        )}

        {/* Tilted Envelope Group */}
        <g transform={`rotate(${rot} 48 33)`} filter={`url(#softShadow-${variant})`}>
          {/* Envelope Body */}
          <rect x="20" y="14" width="56" height="38" rx="4.5" fill={`url(#envGrad-${variant})`} stroke="#c87687" strokeWidth="1.5" />

          {/* Interior bottom fold seams */}
          <path d="M20 52 L41 35" stroke="#d892a2" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M76 52 L55 35" stroke="#d892a2" strokeWidth="1.2" strokeLinecap="round" />

          {/* Top folded triangular flap */}
          <path className="envelope-flap" d="M20 14 L48 35 L76 14 Z" fill={`url(#flapGrad-${variant})`} stroke="#c87687" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M24 15 L48 33 L72 15" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />

          {/* Dimensional Heart Wax Seal at Center */}
          <path
            d="M48 38 C48 38 41 33 41 28.5 C41 25.5 43.3 23.5 46 23.5 C47.3 23.5 48 24.3 48 25 C48 24.3 48.7 23.5 50 23.5 C52.7 23.5 55 25.5 55 28.5 C55 33 48 38 48 38 Z"
            fill={`url(#heartGrad-${variant})`}
            stroke="#b53b5a"
            strokeWidth="0.9"
          />
          {/* Delicate Highlight Dot on Heart */}
          <circle cx="44.5" cy="26.5" r="1.2" fill="#ffffff" opacity="0.85" />
        </g>
      </svg>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [volume, setVolume] = useState(1)
  const [bePlaying, setBePlaying] = useState(false)
  const [dhirePlaying, setDhirePlaying] = useState(false)
  const [dhireProgress, setDhireProgress] = useState(0)
  const [letter, setLetter] = useState<number | null>(null)
  const [photo, setPhoto] = useState<number | null>(null)
  const [giftOpen, setGiftOpen] = useState(false)
  const [navSolid, setNavSolid] = useState(false)
  const [hearts, setHearts] = useState<HeartParticle[]>([])
  const [reasonIndex, setReasonIndex] = useState(0)
  const [noteFlip, setNoteFlip] = useState(false)
  const [hugCount, setHugCount] = useState(0)
  const [hugMessage, setHugMessage] = useState('')
  const [siteReady, setSiteReady] = useState(false)
  const [loaderActive, setLoaderActive] = useState(true)
  const [bloomed, setBloomed] = useState(false)
  const [inIntro, setInIntro] = useState(true)
  const [introLocked, setIntroLocked] = useState(true)
  const beAudioRef = useRef<HTMLAudioElement>(null)
  const dhireAudioRef = useRef<HTMLAudioElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  useSiteAnimations(mainRef)

  // The intro journey always starts from the top, whatever the browser remembers.
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [])

  // The nav stays out of the way during the scroll-driven intro and returns with the main site.
  useEffect(() => {
    const onScroll = () => {
      const home = document.getElementById('home')
      const homeTop = home ? home.getBoundingClientRect().top + window.scrollY : 0
      setInIntro(window.scrollY < homeTop - 90)
      setNavSolid(window.scrollY > homeTop + 40)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // Floating tap/click heart particles
  useEffect(() => {
    const symbols = ['♡', '✨', '🌸', '💕', '✦']
    const colors = ['#c65b79', '#e8a5b5', '#d4728c', '#e2889e', '#b8506e']

    const handlePointerDown = (e: MouseEvent) => {
      // Don't spawn if clicking inside close buttons or modals
      const target = e.target as HTMLElement
      if (target.closest('.close, .drawer-close, input, textarea, .no-tap-hearts')) return

      const newParticle: HeartParticle = {
        id: Date.now() + Math.random(),
        x: e.clientX,
        y: e.clientY,
        symbol: symbols[Math.floor(Math.random() * symbols.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.floor(Math.random() * 8) + 16,
        rotation: (Math.random() - 0.5) * 40
      }

      setHearts(prev => [...prev.slice(-12), newParticle])
      setTimeout(() => {
        setHearts(prev => prev.filter(p => p.id !== newParticle.id))
      }, 950)
    }

    window.addEventListener('click', handlePointerDown)
    return () => window.removeEventListener('click', handlePointerDown)
  }, [])

  // One place for every scroll lock: the Cupid opening (until the flowers have burst out of the
  // heart) and any open menu or modal. The opening also blocks wheel, trackpad, touch and keyboard
  // scrolling outright, so nothing below can be revealed early.
  useEffect(() => {
    const intro = introLocked
    if (!intro && !menuOpen && letter === null && photo === null) return
    const html = document.documentElement
    const body = document.body
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    body.style.touchAction = 'none'

    const SCROLL_KEYS = new Set([' ', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'Home', 'End'])
    const block = (e: Event) => e.preventDefault()
    const onKey = (e: KeyboardEvent) => {
      if (!SCROLL_KEYS.has(e.key)) return
      if ((e.target as HTMLElement).closest('button, a, input, textarea, select, [contenteditable]')) return
      e.preventDefault()
    }
    const keepTop = () => {
      if (!window.location.hash) window.scrollTo(0, 0)
    }
    if (intro) {
      window.addEventListener('wheel', block, { passive: false })
      window.addEventListener('touchmove', block, { passive: false })
      window.addEventListener('keydown', onKey)
      window.addEventListener('resize', keepTop)
    }
    return () => {
      html.style.overflow = ''
      body.style.overflow = ''
      body.style.touchAction = ''
      if (intro) {
        window.removeEventListener('wheel', block)
        window.removeEventListener('touchmove', block)
        window.removeEventListener('keydown', onKey)
        window.removeEventListener('resize', keepTop)
      }
    }
  }, [introLocked, menuOpen, letter, photo])

  useEffect(() => {
    if (beAudioRef.current) beAudioRef.current.volume = volume
    if (dhireAudioRef.current) dhireAudioRef.current.volume = volume
  }, [volume])

  const cycleVolume = () => {
    setVolume(current => current === 1 ? .5 : current === .5 ? .2 : current === .2 ? 0 : 1)
  }

  const toggleBeIntehaa = () => {
    if (!beAudioRef.current || !dhireAudioRef.current) return
    if (bePlaying) {
      beAudioRef.current.pause()
      setBePlaying(false)
      return
    }
    dhireAudioRef.current.pause()
    setDhirePlaying(false)
    beAudioRef.current.play().then(() => setBePlaying(true)).catch(() => setBePlaying(false))
  }

  const toggleDhire = () => {
    if (!beAudioRef.current || !dhireAudioRef.current) return
    if (dhirePlaying) {
      dhireAudioRef.current.pause()
      setDhirePlaying(false)
      return
    }
    beAudioRef.current.pause()
    setBePlaying(false)
    dhireAudioRef.current.play().then(() => setDhirePlaying(true)).catch(() => setDhirePlaying(false))
  }

  const handleSeekDhire = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dhireAudioRef.current || !dhireAudioRef.current.duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const percentage = Math.max(0, Math.min(1, clickX / rect.width))
    dhireAudioRef.current.currentTime = percentage * dhireAudioRef.current.duration
    setDhireProgress(percentage * 100)
  }

  const nextReason = () => {
    setNoteFlip(true)
    setTimeout(() => {
      setReasonIndex(prev => (prev + 1) % loveReasons.length)
      setNoteFlip(false)
    }, 220)
  }

  const handleSendHug = (e: React.MouseEvent<HTMLButtonElement>) => {
    const newCount = hugCount + 1
    setHugCount(newCount)

    const messages = [
      'A soft, gentle hug sent straight to you ♡',
      'Another warm, tight hug to make you smile 🌸',
      'Wrapping you in the coziest little hug right now!',
      'Holding you safe, warm, and happy in my thoughts ♡',
      'You are so deeply cherished and loved 💕',
      'An infinite supply of hugs, forever reserved for you ♡'
    ]
    setHugMessage(messages[(newCount - 1) % messages.length])

    // Fountain of hearts bursting from the button
    const rect = e.currentTarget.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const symbols = ['♡', '💕', '🌸', '✨', '💖']
    const colors = ['#c65b79', '#e8a5b5', '#d4728c', '#e2889e']

    const burstParticles: HeartParticle[] = Array.from({ length: 6 }, (_, i) => ({
      id: Date.now() + i + Math.random(),
      x: centerX + (Math.random() - 0.5) * 80,
      y: centerY + (Math.random() - 0.5) * 20,
      symbol: symbols[Math.floor(Math.random() * symbols.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.floor(Math.random() * 8) + 18,
      rotation: (Math.random() - 0.5) * 50
    }))

    setHearts(prev => [...prev.slice(-15), ...burstParticles])
  }

  const scrollTo = (id: string) => {
    setMenuOpen(false)
    // The love tree lives inside the pinned intro: jump to the moment it is fully grown.
    if (id === 'love-tree' && scrollToJourneyPoint('tree')) return
    const element = document.getElementById(id)
    if (element) {
      const navOffset = 70
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset
      window.scrollTo({
        top: elementPosition - navOffset,
        behavior: 'smooth'
      })
    }
  }

  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace('#', '')
      setTimeout(() => scrollTo(id), 150)
    }
  }, [])

  const navItems = [
    { label: 'About Her', id: 'letter', icon: '💌' },
    { label: 'How I Feel', id: 'feelings', icon: '💗' },
    { label: 'Love Tree', id: 'love-tree', icon: '🌳' },
    { label: 'Her Little World', id: 'world', icon: '🌸' },
    { label: 'Dream With You', id: 'dreams', icon: '✨' },
    { label: 'Our Gallery', id: 'gallery', icon: '📷' },
    { label: 'Play', id: 'scratch', icon: '🎮' },
    { label: 'Little Surprises', id: 'surprises', icon: '🎁' },
  ]

  return (
    <div className="site">
      {/* Shared rose / lily gradients used by every flower on the page */}
      <FlowerDefs />

      {/* Romantic Cupid Heart-and-Arrow Intro Loader */}
      {loaderActive && (
        <CupidHeartArrowLoader
          onBloom={() => {
            setBloomed(true)
            // unlock once the roses and lilies have finished filling the screen
            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            window.setTimeout(() => setIntroLocked(false), reduce ? 400 : 2400)
          }}
          onComplete={() => {
            setSiteReady(true)
            setLoaderActive(false)
          }}
        />
      )}

      {/* Floating Rose Petals Canvas */}
      <FloatingPetalsCanvas />

      {/* Interactive Tap & Click Floating Hearts */}
      <div className="tap-hearts-layer" aria-hidden="true">
        {hearts.map(h => (
          <span
            key={h.id}
            className="tap-heart"
            style={{
              left: `${h.x}px`,
              top: `${h.y}px`,
              color: h.color,
              fontSize: `${h.size}px`,
              transform: `translate(-50%, -50%) rotate(${h.rotation}deg)`
            }}
          >
            {h.symbol}
          </span>
        ))}
      </div>

      <audio ref={beAudioRef} loop src={beIntehaa.src} aria-label="Be Intehaa audio" onEnded={() => setBePlaying(false)} />
      <audio ref={dhireAudioRef} src={dhireDhire.src} aria-label="Dhire Dhire audio" onTimeUpdate={e => setDhireProgress(e.currentTarget.duration ? e.currentTarget.currentTime / e.currentTarget.duration * 100 : 0)} onEnded={() => { setDhirePlaying(false); setDhireProgress(0) }} />

      {/* Main Navbar */}
      <nav className={`${navSolid ? 'nav solid' : 'nav'}${inIntro ? ' in-intro' : ''}`}>
        <button className="brand" onClick={() => scrollTo('home')} aria-label="Scroll to home">
          For You <span>♡</span>
        </button>

        {/* Desktop nav links */}
        <div className="nav-links">
          {navItems.map(item => (
            <button key={item.id} onClick={() => scrollTo(item.id)}>
              {item.label}
            </button>
          ))}
        </div>

        {/* Nav Tools */}
        <div className="nav-tools">
          <a className="spotify-link" href={SPOTIFY_PLAYLIST_URL} target="_blank" rel="noreferrer" aria-label="Open Spotify playlist">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.58 14.5a.75.75 0 0 1-1.03.25c-2.82-1.72-6.38-2.1-10.57-1.15a.75.75 0 1 1-.33-1.46c4.59-1.05 8.52-.6 11.68 1.33.35.22.46.68.25 1.03Zm1.38-3.06a.94.94 0 0 1-1.29.31c-3.23-1.98-8.16-2.55-11.98-1.4a.94.94 0 1 1-.54-1.8c4.37-1.32 9.81-.68 13.5 1.58.44.27.58.85.31 1.31Zm.12-3.2C14.2 8.1 8.15 7.9 4.65 8.96a1.13 1.13 0 1 1-.65-2.16c4.02-1.22 10.71-.97 14.68 1.39a1.13 1.13 0 0 1-.6 2.05Z" />
            </svg>
          </a>

          <button className={bePlaying ? 'song-toggle playing' : 'song-toggle'} aria-label={bePlaying ? 'Pause Be Intehaa' : 'Play Be Intehaa'} onClick={toggleBeIntehaa}>
            {bePlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>Be Intehaa</span>
          </button>

          <button aria-label={volume === 0 ? 'Unmute sound' : `Set volume to ${volume === 1 ? 'mute' : volume === .5 ? 'low' : 'very low'}`} className={`vol-btn ${volume > 0 ? 'active' : ''}`} onClick={cycleVolume}>
            {volume === 0 ? <VolumeX size={16} /> : volume === 1 ? <Volume2 size={16} /> : <Volume1 size={16} />}
          </button>

          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              className="mobile-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              className="mobile-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation"
            >
              <div className="drawer-header">
                <span className="drawer-brand">For You <i>♡</i></span>
                <button className="drawer-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                  <X size={20} />
                </button>
              </div>

              <div className="drawer-body">
                <div className="drawer-nav-links">
                  {navItems.map(item => (
                    <button
                      key={item.id}
                      className="drawer-nav-item"
                      onClick={() => scrollTo(item.id)}
                    >
                      <span className="drawer-item-icon">{item.icon}</span>
                      <span className="drawer-item-label">{item.label}</span>
                      <span className="drawer-item-arrow">→</span>
                    </button>
                  ))}
                </div>

                <div className="drawer-divider" />

                <div className="drawer-music-panel">
                  <span className="drawer-subheading">A Little Music ♡</span>
                  <div className="drawer-music-card">
                    <button
                      className={`drawer-song-btn ${bePlaying ? 'playing' : ''}`}
                      onClick={toggleBeIntehaa}
                      aria-label={bePlaying ? 'Pause Be Intehaa' : 'Play Be Intehaa'}
                    >
                      <span className="drawer-play-icon">
                        {bePlaying ? <Pause size={16} /> : <Play size={16} />}
                      </span>
                      <div className="drawer-song-meta">
                        <strong>Be Intehaa</strong>
                        <small>Race 2 · Special Track</small>
                      </div>
                    </button>

                    <a
                      className="drawer-spotify-btn"
                      href={SPOTIFY_PLAYLIST_URL}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                        <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.58 14.5a.75.75 0 0 1-1.03.25c-2.82-1.72-6.38-2.1-10.57-1.15a.75.75 0 1 1-.33-1.46c4.59-1.05 8.52-.6 11.68 1.33.35.22.46.68.25 1.03Zm1.38-3.06a.94.94 0 0 1-1.29.31c-3.23-1.98-8.16-2.55-11.98-1.4a.94.94 0 1 1-.54-1.8c4.37-1.32 9.81-.68 13.5 1.58.44.27.58.85.31 1.31Zm.12-3.2C14.2 8.1 8.15 7.9 4.65 8.96a1.13 1.13 0 1 1-.65-2.16c4.02-1.22 10.71-.97 14.68 1.39a1.13 1.13 0 0 1-.6 2.05Z" />
                      </svg>
                      <span>Open Playlist</span>
                      <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
              </div>

              <div className="drawer-footer">
                <span>Every little thing reminds me of you ♡</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main ref={mainRef}>
        {/* Scroll-driven intro: flowers -> the love tree -> the enchanted garden */}
        <LoveJourney bloomed={bloomed} />

        {/* Hero Section: where the original website begins */}
        <section id="home" className="hero">
          <div className="hero-wash" />
          <div className="petals" aria-hidden="true"><i>✦</i><i>♡</i><i>✦</i><i>·</i></div>
          <div className="hero-inner">
            <motion.div
              className="hero-copy"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: 0.15 }}
            >
              <motion.span
                className="eyebrow"
                initial={{ opacity: 0, y: -6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.25 }}
              >
                For the girl who makes my world brighter...
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.85, delay: 0.4 }}
              >
                Jitisha <em>♡</em>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.6 }}
              >
                A little corner of the internet, made with a whole lot of love.
              </motion.p>
              <small className="hero-whisper-desktop">Every little thing here reminds me of you ♡</small>
              <button className="primary hero-btn-desktop" onClick={() => scrollTo('letter')}>
                Enter your little world <ArrowDown size={16} />
              </button>
            </motion.div>
            <motion.div
              className="hero-polaroid"
              initial={{ opacity: 0, scale: 0.93, rotate: -2 }}
              whileInView={{ opacity: 1, scale: 1, rotate: -1.5 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={personalPhotos[0].src} alt={personalPhotos[0].alt} />
              <span>{personalPhotos[0].caption}</span>
            </motion.div>

            {/* Mobile Action placed under the polaroid */}
            <div className="hero-mobile-action">
              <button className="primary hero-btn-mobile" onClick={() => scrollTo('letter')}>
                Enter your little world <ArrowDown size={16} />
              </button>
              <small>Every little thing here reminds me of you ♡</small>
            </div>
          </div>
          <div className="hero-stamp" aria-hidden="true">made<br />with<br /><b>love</b></div>

          {/* Cinematic Animated Scroll Indicator */}
          <motion.div
            className="hero-scroll-indicator"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: [0, 6, 0] }}
            transition={{
              opacity: { delay: 1.1, duration: 0.7 },
              y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
            }}
            onClick={() => scrollTo('letter')}
            aria-label="Scroll to explore"
          >
            <span>scroll to explore</span>
            <span className="scroll-chevron">♡</span>
          </motion.div>
        </section>

        {/* Letter / About Her Section */}
        <section id="letter" className="letter-section section-pad">
          <motion.div className="paper-letter" initial="hidden" whileInView="visible" viewport={{ once: true, amount: .2 }} variants={reveal}>
            <div className="letter-image">
              <img src={personalPhotos[2].src} alt={personalPhotos[2].alt} loading="lazy" />
              <span>you make ordinary moments beautiful</span>
            </div>
            <div className="letter-copy">
              <SectionTitle eyebrow="A letter for you" title="A Few Words About You ♡" />
              <p>Sometimes, there are people who make the simplest things feel special.</p>
              <p>The little things about you, your smile, your dreams, the way you enjoy the world around you, and all those tiny details that make you who you are.</p>
              <p>I don't think words can ever completely explain how special someone can be. But I wanted to create this little place for you — a place filled with things you love, little memories, beautiful dreams and a few words from my heart.</p>
              <p>Because you deserve to be reminded of how special you are. And this is my little way of doing that. ♡</p>
              <div className="signature">With love, always.</div>
            </div>
          </motion.div>
        </section>

        {/* How much I like you: love meter, smile / day / morning, messages & quotes */}
        <LoveNotesSection />

        {/* Her Little World & Favourites Section */}
        <section id="world" className="world section-pad">
          <SectionTitle eyebrow="Her little world" title="Everything That Makes You Smile ♡" copy="A little collection of all the things that make your world beautiful." />
          <div className="world-grid">
            {favourites.map(([name, src], i) => (
              <motion.article
                className={`favourite-card card-${i}`}
                key={name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                variants={reveal}
              >
                <img src={src} alt={name} loading="lazy" />
                <div>
                  <span>{i % 2 ? 'your kind of happiness' : 'little things, big happiness ♡'}</span>
                  <h3>{name}</h3>
                </div>
              </motion.article>
            ))}
          </div>

          <div className="flowers">
            <div className="flowers-copy">
              <span>Flowers that remind me of you</span>
              <h3>Soft, beautiful,<br /><i>and impossible to forget.</i></h3>
            </div>
            <div className="flower-photos">
              {flowers.map(([name, src]) => (
                <figure key={name}>
                  <img src={src} alt={name} loading="lazy" />
                  <figcaption>{name} ♡</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Dream Destinations Section */}
        <section id="dreams" className="dreams section-pad">
          <SectionTitle eyebrow="Dream with you" title="Places I Dream of Exploring With You ♡" copy="Some places are beautiful. Some would be even more beautiful with you." />
          <div className="destination-scroller">
            {destinations.map(([name, copy, src], index) => (
              <motion.article
                className="destination-card"
                key={name}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
              >
                <img src={src} alt={name} loading="lazy" />
                <div>
                  <span>dream destination 0{destinations.findIndex(d => d[0] === name) + 1}</span>
                  <h3>{name}</h3>
                  <p>{copy}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* Romantic Dreams / Cinematic Section */}
        <section className="cinematic section-pad">
          <SectionTitle eyebrow="Little dreams" title="Little Things I'd Love to Experience With You." />
          <div className="cinematic-grid">
            <motion.article
              style={{ backgroundImage: "url('/photos/sunset-dream.png')" }}
              initial={{ opacity: 0, y: 35, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            >
              <span>01 — sunset ♡</span>
              <p>Watching the sky change colours, and forgetting about everything else for a while.</p>
            </motion.article>
            <motion.article
              style={{ backgroundImage: "url('/photos/long-drives.png')" }}
              initial={{ opacity: 0, y: 35, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              <span>02 — long drives ♡</span>
              <p>Favourite songs, endless conversations and nowhere particular to be.</p>
            </motion.article>
            <motion.article
              style={{ backgroundImage: "url('/photos/beach-proposal.png')" }}
              initial={{ opacity: 0, y: 35, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <span>03 — by the sea ♡</span>
              <p>Somewhere by the sea, under a beautiful sunset, making a moment worth remembering forever.</p>
            </motion.article>
          </div>
        </section>

        {/* Photo Gallery Scrapbook Section */}
        <section id="gallery" className="gallery section-pad">
          <div className="gallery-petals" aria-hidden="true"><i>♡</i><i>✦</i><i>❀</i><i>♡</i></div>
          <SectionTitle eyebrow="Our gallery" title="My Favourite Little Moments ♡" copy="Because some photographs deserve their own little place in the world." />
          <div className="gallery-stage">
            <div className="gallery-notes-bar">
              <span className="gallery-note note-left">my favourite little view ♡</span>
              <span className="gallery-note note-right">the sunshine in every photo</span>
            </div>
            <div className="gallery-ribbon" aria-hidden="true" />
            <div className="photo-grid">
              {personalPhotos.map((item, i) => (
                <motion.button
                  className={`gallery-photo gp-${i} ${i === 4 ? 'gp-central' : ''}`}
                  key={item.src}
                  onClick={() => setPhoto(i)}
                  aria-label={`Open photo ${i + 1}: ${item.caption}`}
                  initial={{ opacity: 0, y: 26, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{
                    duration: 0.65,
                    delay: (i % 3) * 0.12,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <img src={item.src} alt={item.alt} loading="lazy" />
                  <span>{item.caption}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        {/* Games with her photos */}
        <ScratchRevealSection />
        <PhotoPuzzle />

        {/* Music Player Section */}
        <section className="music-section section-pad">
          <SectionTitle eyebrow="A little music for you" title="Songs That Feel Like You ♡" copy="Some feelings sound better as songs." />
          <div className="music-player">
            <div className={dhirePlaying ? 'record spinning' : 'record'}>
              <div className="record-label">♡</div>
            </div>
            {dhirePlaying && (
              <div className="music-notes-floating" aria-hidden="true">
                <span style={{ animationDelay: '0s' }}>♪</span>
                <span style={{ animationDelay: '0.6s' }}>♫</span>
                <span style={{ animationDelay: '1.2s' }}>♡</span>
                <span style={{ animationDelay: '1.8s' }}>♩</span>
              </div>
            )}
            <div className="track-info">
              <span>
                now playing
                {dhirePlaying && (
                  <span className="music-visualizer-bars" aria-hidden="true">
                    <i className="music-bar active-1" />
                    <i className="music-bar active-2" />
                    <i className="music-bar active-3" />
                    <i className="music-bar active-4" />
                  </span>
                )}
                {dhirePlaying && <span className="music-pulse-heart" aria-hidden="true">♡</span>}
              </span>
              <h3>{dhireDhire.title}</h3>
              <p>{dhireDhire.artist} · a little song for the road home</p>
              <div
                className="progress"
                onClick={handleSeekDhire}
                role="slider"
                aria-label="Song progress"
                aria-valuenow={Math.round(dhireProgress)}
                aria-valuemin={0}
                aria-valuemax={100}
                tabIndex={0}
              >
                <i style={{ width: `${dhireProgress}%` }} />
              </div>
              <small className="music-waves">♪ ♫ ♪ &nbsp; press play when you want a little magic</small>
            </div>
            <button className="play-button" onClick={toggleDhire} aria-label={dhirePlaying ? 'Pause Dhire Dhire' : 'Play Dhire Dhire'}>
              {dhirePlaying ? <Pause size={22} /> : <Play size={22} />}
            </button>
          </div>
        </section>

        {/* Little Surprises Section */}
        <section id="surprises" className="surprises section-pad">
          <SectionTitle eyebrow="Little surprises" title="Little Letters, Just for You." copy="Open one whenever you need a little warmth." />
          
          {/* Unfolding Love Letter Scroll Interaction */}
          <UnfoldingLoveLetter />

          <div className="letter-grid">
            {letters.map(([label], i) => (
              <button
                className={`envelope letter-${i}`}
                key={label}
                onClick={() => setLetter(i)}
                aria-label={`Open letter: ${label}`}
              >
                <span className="letter-flower" aria-hidden="true">*</span>
                <MessageBoxDiagram variant={i} />
                <strong>{label}</strong>
                <small>tap to open ♡</small>
              </button>
            ))}
          </div>

          {/* A Little Jar of Love Reasons */}
          <div className="love-jar-card">
            <div className="love-jar-top">
              <span className="love-jar-badge">
                <Sparkles size={14} /> Reason #{reasonIndex + 1} of {loveReasons.length} <Sparkles size={14} />
              </span>
              <h3>Why You Are So Adored ♡</h3>
            </div>
            <div className={`love-jar-text ${noteFlip ? 'flipping' : ''}`}>
              <span className="quote-glyph">“</span>
              <p key={reasonIndex} className="love-jar-line">{loveReasons[reasonIndex]}</p>
              <span className="quote-glyph end">”</span>
            </div>
            <div className="love-jar-actions">
              <button className="love-jar-btn" onClick={nextReason}>
                <span>Pick another reason</span>
                <b>🌸</b>
              </button>
            </div>
          </div>

          {/* Send a Warm Virtual Hug */}
          <div className="hug-container">
            <button className="hug-btn" onClick={handleSendHug} aria-label="Send a warm hug">
              <Heart className="hug-icon" size={20} fill="#c65b79" />
              <span>Send a Warm Hug to Jitisha ♡</span>
            </button>
            {hugCount > 0 && (
              <motion.div
                className="hug-toast"
                initial={{ opacity: 0, y: 10, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                key={hugCount}
              >
                <strong>{hugCount} {hugCount === 1 ? 'warm hug' : 'warm hugs'} sent with love!</strong>
                <p>{hugMessage}</p>
              </motion.div>
            )}
          </div>

          {/* Chocolate Gift Box */}
          <div className={giftOpen ? 'gift-card opened' : 'gift-card'}>
            <div className="gift-copy">
              <span>Sending you a little sweetness</span>
              <h3>A box filled with<br /><i>your favourite things.</i></h3>
              <p>If I could send you a little happiness in a box, it would probably be filled with your favourite chocolates. And maybe a little extra love too. ♡</p>
              <small className="gift-prompt">{giftOpen ? 'Tap box to close ♡' : 'Tap the box to open your surprise ♡'}</small>
            </div>
            <button
              className="gift"
              onClick={() => setGiftOpen(!giftOpen)}
              aria-label={giftOpen ? 'Close chocolate gift box' : 'Open chocolate gift box'}
            >
              <div className="gift-lid">♡</div>
              <div className="gift-body"><b>for Jitisha</b></div>
              <div className="chocolate-reveal">
                {chocolates.map(([name, src]) => (
                  <figure key={name}>
                    <img src={src} alt={name} loading="lazy" />
                    <figcaption>{name}</figcaption>
                  </figure>
                ))}
              </div>
              {giftOpen && <span className="gift-note">You are sweeter than all of these.</span>}
            </button>
          </div>

          {/* Blooming Rose Surprise Component */}
          <BloomingRoseSurprise />
        </section>

        {/* Final Ending Section */}
        <section className="final">
          <div className="final-overlay" />
          <FinalFlourish />
          <motion.div
            className="final-copy"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Closing Romantic Photograph */}
            <motion.div
              className="final-polaroid-frame"
              initial={{ opacity: 0, scale: 0.92, rotate: -2 }}
              whileInView={{ opacity: 1, scale: 1, rotate: -1.5 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <img src="/photos/portrait-05.png" alt="Jitisha" loading="lazy" />
              <span className="final-polaroid-caption">in every universe ♡</span>
            </motion.div>

            <span>No matter where life takes you...</span>
            <h2>
              And if I had to choose again, I'd still choose you.{' '}
              <span className="final-pulsing-heart" aria-hidden="true">♡</span>
            </h2>
            <p>You deserve all the beautiful things this world has to offer.</p>
            <div className="signature">Always, in every little universe. ♡</div>
          </motion.div>
        </section>
      </main>

      {/* Interactive Letter Modal */}
      <AnimatePresence>
        {letter !== null && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLetter(null)}
          >
            <motion.div
              className="letter-modal"
              initial={{ y: 30, scale: .96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: .96 }}
              onClick={e => e.stopPropagation()}
            >
              <button className="close" onClick={() => setLetter(null)} aria-label="Close letter">
                <X size={20} />
              </button>
              <span>for you, always</span>
              <h2>{letters[letter][0]}</h2>
              <div className="letter-body-scroll">
                <p>{letters[letter][1]}</p>
              </div>
              <div className="signature">with love ♡</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Photo Lightbox Modal */}
      <AnimatePresence>
        {photo !== null && (
          <motion.div
            className="modal-backdrop photo-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPhoto(null)}
          >
            <button className="close lightbox-close" onClick={() => setPhoto(null)} aria-label="Close photo">
              <X size={24} />
            </button>
            <button
              className="lightbox-arrow left"
              onClick={e => {
                e.stopPropagation()
                setPhoto((photo + personalPhotos.length - 1) % personalPhotos.length)
              }}
              aria-label="Previous photo"
            >
              <ArrowLeft size={24} />
            </button>
            <div className="lightbox-image-container" onClick={e => e.stopPropagation()}>
              <img src={personalPhotos[photo].src} alt={personalPhotos[photo].alt} />
              <div className="lightbox-caption">{personalPhotos[photo].caption}</div>
              <div className="lightbox-mobile-controls">
                <button
                  className="lightbox-arrow-mobile"
                  onClick={e => {
                    e.stopPropagation()
                    setPhoto((photo + personalPhotos.length - 1) % personalPhotos.length)
                  }}
                  aria-label="Previous photo"
                >
                  <ArrowLeft size={18} />
                </button>
                <span className="lightbox-counter">{photo + 1} / {personalPhotos.length}</span>
                <button
                  className="lightbox-arrow-mobile"
                  onClick={e => {
                    e.stopPropagation()
                    setPhoto((photo + 1) % personalPhotos.length)
                  }}
                  aria-label="Next photo"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
            <button
              className="lightbox-arrow right"
              onClick={e => {
                e.stopPropagation()
                setPhoto((photo + 1) % personalPhotos.length)
              }}
              aria-label="Next photo"
            >
              <ArrowRight size={24} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
