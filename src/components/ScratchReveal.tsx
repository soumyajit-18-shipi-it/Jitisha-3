import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { scratchCards } from '../content'

// Fraction of the foil that has to be scratched before the rest melts away.
const REVEAL_AT = 0.68

const THEMES = [
  ['#f7a1b6', '#e2557a', '#c23a62'],
  ['#d9b8f0', '#b27fd8', '#8e5bbf'],
  ['#ffd0a8', '#f59a85', '#e06a7a'],
]

interface Sparkle { id: number; x: number; y: number; s: string }

function ScratchCard({ src, hint, message, theme, onReveal }: { src: string; hint: string; message: string; theme: string[]; onReveal: () => void }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const moves = useRef(0)
  const started = useRef(false)
  const [progress, setProgress] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [sparkles, setSparkles] = useState<Sparkle[]>([])

  const paintCover = useCallback(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = wrap.clientWidth
    const h = wrap.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalCompositeOperation = 'source-over'

    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, theme[0])
    g.addColorStop(0.55, theme[1])
    g.addColorStop(1, theme[2])
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)

    // shimmering foil streaks
    ctx.globalAlpha = 0.16
    ctx.fillStyle = '#fff'
    for (let i = -h; i < w; i += 46) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i + 18, 0)
      ctx.lineTo(i + 18 + h * 0.6, h)
      ctx.lineTo(i + h * 0.6, h)
      ctx.fill()
    }

    // little heart pattern
    ctx.globalAlpha = 0.28
    ctx.font = '16px serif'
    ctx.textAlign = 'center'
    for (let y = 22; y < h; y += 42) {
      for (let x = ((y / 42) % 2) * 21 + 14; x < w; x += 42) ctx.fillText('♥', x, y)
    }

    ctx.globalAlpha = 1
    const bw = Math.min(w - 28, 250)
    const bh = 128
    ctx.fillStyle = 'rgba(255,255,255,.93)'
    ctx.beginPath()
    ctx.roundRect(w / 2 - bw / 2, h / 2 - bh / 2, bw, bh, 22)
    ctx.fill()
    ctx.fillStyle = theme[2]
    ctx.font = '600 25px Caveat, cursive'
    ctx.fillText('A little surprise is', w / 2, h / 2 - 22)
    ctx.fillText('waiting for you.', w / 2, h / 2 + 4)
    ctx.font = '700 15px "DM Sans", sans-serif'
    ctx.fillStyle = '#7a4a5a'
    ctx.fillText('Scratch to reveal! ♡', w / 2, h / 2 + 36)

    ctx.font = '500 13px "DM Sans", sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,.95)'
    ctx.fillText(`hint: ${hint}`, w / 2, h - 18)
  }, [hint, theme])

  useEffect(() => {
    let alive = true
    document.fonts?.ready.then(() => alive && !started.current && paintCover())
    paintCover()
    const ro = new ResizeObserver(() => {
      if (!started.current) paintCover()
    })
    if (wrapRef.current) ro.observe(wrapRef.current)
    return () => {
      alive = false
      ro.disconnect()
    }
  }, [paintCover])

  const pos = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const measure = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { willReadFrequently: true })
    if (!canvas || !ctx) return
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
    let clear = 0
    let total = 0
    for (let i = 3; i < data.length; i += 4 * 24) {
      total++
      if (data[i] < 40) clear++
    }
    const pct = clear / total
    setProgress(pct)
    if (pct > REVEAL_AT) reveal()
  }

  const reveal = () => {
    if (revealed) return
    setRevealed(true)
    setProgress(1)
    onReveal()
  }

  const scratch = (e: React.PointerEvent) => {
    const ctx = canvasRef.current?.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    const p = pos(e)
    const from = last.current ?? p
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 46
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    last.current = p
    moves.current++
    if (moves.current % 6 === 0) {
      const id = Date.now() + Math.random()
      setSparkles(s => [...s.slice(-10), { id, x: p.x, y: p.y, s: ['✦', '♡', '✧', '♥'][moves.current % 4] }])
      window.setTimeout(() => setSparkles(s => s.filter(k => k.id !== id)), 700)
    }
    if (moves.current % 14 === 0) measure()
  }

  const reset = () => {
    started.current = false
    moves.current = 0
    setRevealed(false)
    setProgress(0)
    paintCover()
  }

  return (
    <div className={`scratch-card ${revealed ? 'revealed' : ''}`}>
      <div ref={wrapRef} className="scratch-surface no-tap-hearts">
        <img src={src} alt="A photo of Jitisha, revealed by scratching" loading="lazy" draggable={false} />
        <canvas
          ref={canvasRef}
          className="scratch-canvas"
          onPointerDown={e => {
            if (revealed) return
            drawing.current = true
            started.current = true
            last.current = null
            e.currentTarget.setPointerCapture(e.pointerId)
            scratch(e)
          }}
          onPointerMove={e => drawing.current && !revealed && scratch(e)}
          onPointerUp={() => {
            drawing.current = false
            last.current = null
            if (!revealed) measure()
          }}
          onPointerCancel={() => {
            drawing.current = false
            last.current = null
          }}
        />
        {sparkles.map(s => (
          <span key={s.id} className="scratch-sparkle" style={{ left: s.x, top: s.y }}>{s.s}</span>
        ))}
        <AnimatePresence>
          {revealed && (
            <motion.div className="scratch-burst" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1.6, delay: 0.6 }}>
              {Array.from({ length: 14 }, (_, i) => {
                const a = (i / 14) * Math.PI * 2
                return (
                  <motion.i
                    key={i}
                    initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                    animate={{ x: Math.cos(a) * 130, y: Math.sin(a) * 130, scale: 1.2, opacity: 0 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                  >
                    {i % 2 ? '♥' : '✦'}
                  </motion.i>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="scratch-foot">
        <AnimatePresence mode="wait">
          {revealed ? (
            <motion.p key="msg" className="scratch-message" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              {message}
            </motion.p>
          ) : (
            <motion.div key="bar" className="scratch-progress" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <i style={{ width: `${Math.min(100, (progress / REVEAL_AT) * 100)}%` }} />
            </motion.div>
          )}
        </AnimatePresence>
        {revealed && (
          <button className="scratch-reset" onClick={reset} aria-label="Cover the photo again">
            <RotateCcw size={14} />
          </button>
        )}
      </div>
    </div>
  )
}

export function ScratchRevealSection() {
  const [count, setCount] = useState(0)
  return (
    <section id="scratch" className="scratch-section section-pad">
      <div className="games-title">
        <span>a little game, just for you</span>
        <h2>Scratch to Reveal <em>♡</em></h2>
        <p>Use your finger (or mouse) to scratch away the foil. Something pretty is hiding underneath.</p>
      </div>
      <div className="scratch-grid">
        {scratchCards.map((c, i) => (
          <motion.div
            key={c.src}
            initial={{ opacity: 0, y: 30, rotate: i === 1 ? 0 : i ? 2 : -2 }}
            whileInView={{ opacity: 1, y: 0, rotate: i === 1 ? 0 : i ? 1.2 : -1.2 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: i * 0.12 }}
          >
            <ScratchCard {...c} theme={THEMES[i % THEMES.length]} onReveal={() => setCount(n => n + 1)} />
          </motion.div>
        ))}
      </div>
      <AnimatePresence>
        {count >= scratchCards.length && (
          <motion.p className="scratch-all" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            All revealed! And still, none of them are as pretty as you in real life. ♡
          </motion.p>
        )}
      </AnimatePresence>
    </section>
  )
}
