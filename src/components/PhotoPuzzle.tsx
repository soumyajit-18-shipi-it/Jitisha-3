import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion'
import { Eye, RotateCcw } from 'lucide-react'
import { puzzlePhotos } from '../content'
import { seeded } from './flowers'

/* ============================================================================
   Drag-and-drop jigsaw. Pieces have real tabs and blanks, sit scattered in a
   tray below the board, snap + lock when dropped close to their spot, and
   glide back to the tray when dropped anywhere else.
   ============================================================================ */

type Size = 3 | 4
const C = 100 // cell size in piece-SVG units
const T = 22 // room for tabs around each cell
const COMPLETE_MESSAGE = 'Some things are worth putting together, piece by piece. Just like this little surprise.'

interface Edges { top: number; right: number; bottom: number; left: number }

function makeEdges(n: number, rand: () => number): Edges[] {
  const flip = () => (rand() < 0.5 ? 1 : -1)
  const H = Array.from({ length: n + 1 }, (_, r) => Array.from({ length: n }, () => (r === 0 || r === n ? 0 : flip())))
  const V = Array.from({ length: n }, () => Array.from({ length: n + 1 }, (_, c) => (c === 0 || c === n ? 0 : flip())))
  const out: Edges[] = []
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) out.push({ top: -H[r][c], bottom: H[r + 1][c], left: -V[r][c], right: V[r][c + 1] })
  return out
}

function side(x0: number, y0: number, ux: number, uy: number, nx: number, ny: number, sign: number) {
  const p = (s: number, h: number) => `${(x0 + ux * s * C + nx * h * C * sign).toFixed(1)} ${(y0 + uy * s * C + ny * h * C * sign).toFixed(1)}`
  if (!sign) return `L ${p(1, 0)}`
  return [
    `L ${p(0.34, 0)}`,
    `C ${p(0.4, 0)} ${p(0.42, 0.06)} ${p(0.38, 0.12)}`,
    `C ${p(0.32, 0.22)} ${p(0.68, 0.22)} ${p(0.62, 0.12)}`,
    `C ${p(0.58, 0.06)} ${p(0.6, 0)} ${p(0.66, 0)}`,
    `L ${p(1, 0)}`,
  ].join(' ')
}

function piecePath(e: Edges) {
  return `M 0 0 ${side(0, 0, 1, 0, 0, -1, e.top)} ${side(C, 0, 0, 1, 1, 0, e.right)} ${side(C, C, -1, 0, 0, 1, e.bottom)} ${side(0, C, 0, -1, -1, 0, e.left)} Z`
}

/** Center-crops a photo to a square data URL so the pieces line up perfectly. */
function useSquareImage(src: string) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    setUrl(null)
    const img = new Image()
    img.onload = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight)
      const out = 900
      const c = document.createElement('canvas')
      c.width = out
      c.height = out
      const ctx = c.getContext('2d')
      if (!ctx) return
      // bias the crop slightly upward so faces stay in frame
      const sx = (img.naturalWidth - side) / 2
      const sy = Math.max(0, (img.naturalHeight - side) * 0.3)
      ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out)
      if (alive) setUrl(c.toDataURL('image/jpeg', 0.9))
    }
    img.src = src
    return () => {
      alive = false
    }
  }, [src])
  return url
}

interface Pt { x: number; y: number }

function Piece({
  id, n, img, path, cell, tray, slot, rot, locked, z, gameKey, onGrab, onLock,
}: {
  id: number; n: number; img: string; path: string; cell: number; tray: Pt; slot: Pt; rot: number; locked: boolean; z: number; gameKey: string
  onGrab: (id: number) => void; onLock: (id: number) => void
}) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const r = useMotionValue(rot)
  const scale = useMotionValue(1)
  const tab = (cell * T) / C
  const col = id % n
  const row = Math.floor(id / n)
  const clipId = `pz-${gameKey}-${id}`

  // Keep pieces in the right place when the layout is resized.
  useEffect(() => {
    if (locked) {
      x.set(slot.x - tray.x)
      y.set(slot.y - tray.y)
      r.set(0)
    } else {
      x.set(0)
      y.set(0)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tray.x, tray.y, slot.x, slot.y])

  const spring = { type: 'spring' as const, stiffness: 320, damping: 28 }

  const drop = () => {
    const cx = tray.x + x.get()
    const cy = tray.y + y.get()
    if (Math.hypot(cx - slot.x, cy - slot.y) < cell * 0.32) {
      animate(x, slot.x - tray.x, spring)
      animate(y, slot.y - tray.y, spring)
      animate(r, 0, spring)
      animate(scale, [1.08, 1], { duration: 0.45 })
      onLock(id)
    } else {
      animate(x, 0, { type: 'spring', stiffness: 170, damping: 20 })
      animate(y, 0, { type: 'spring', stiffness: 170, damping: 20 })
      animate(scale, 1, { duration: 0.2 })
    }
  }

  return (
    <motion.div
      className={`jig-piece ${locked ? 'locked' : ''}`}
      style={{ left: tray.x - tab, top: tray.y - tab, width: cell + tab * 2, height: cell + tab * 2, x, y, rotate: r, scale, zIndex: locked ? 1 : z, touchAction: 'none' }}
      drag={!locked}
      dragMomentum={false}
      onDragStart={() => {
        onGrab(id)
        animate(scale, 1.07, { duration: 0.15 })
        animate(r, 0, { duration: 0.25 })
      }}
      onDragEnd={drop}
    >
      <svg viewBox={`${-T} ${-T} ${C + 2 * T} ${C + 2 * T}`} width="100%" height="100%">
        <defs>
          <clipPath id={clipId}><path d={path} /></clipPath>
        </defs>
        <image href={img} x={-col * C} y={-row * C} width={n * C} height={n * C} preserveAspectRatio="none" clipPath={`url(#${clipId})`} />
        <path className="jig-edge" d={path} fill="transparent" />
      </svg>
    </motion.div>
  )
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function PhotoPuzzle() {
  const [photoIdx, setPhotoIdx] = useState(0)
  const [size, setSize] = useState<Size>(3)
  const [game, setGame] = useState(1)
  const [locked, setLocked] = useState<number[]>([])
  const [zs, setZs] = useState<Record<number, number>>({})
  const [peek, setPeek] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [started, setStarted] = useState(false)
  const [W, setW] = useState(0)
  const [VH, setVH] = useState(800)
  const wrapRef = useRef<HTMLDivElement>(null)
  const zTop = useRef(10)
  const image = useSquareImage(puzzlePhotos[photoIdx].src)

  const total = size * size
  const solved = locked.length === total
  const gameKey = `${game}-${size}-${photoIdx}`

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    // Height is only re-read when the width changes, so a mobile URL bar
    // sliding in and out never reshuffles pieces mid-game.
    let lastW = -1
    const measure = () => {
      if (el.clientWidth === lastW) return
      lastW = el.clientWidth
      setW(el.clientWidth)
      setVH(window.innerHeight)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    measure()
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!started || solved) return
    const t = window.setInterval(() => setSeconds(s => s + 1), 1000)
    return () => window.clearInterval(t)
  }, [started, solved])

  const restart = (opts?: { size?: Size; photo?: number }) => {
    if (opts?.size) setSize(opts.size)
    if (opts?.photo !== undefined) setPhotoIdx(opts.photo)
    setGame(g => g + 1)
    setLocked([])
    setZs({})
    setSeconds(0)
    setStarted(false)
  }

  // Shapes, tray order and tilt for this round.
  const round = useMemo(() => {
    const rand = seeded(game * 7919 + size * 31 + photoIdx)
    const edges = makeEdges(size, rand)
    const order = Array.from({ length: size * size }, (_, i) => i)
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    const jitter = order.map(() => ({ x: rand() - 0.5, y: rand() - 0.5, rot: (rand() - 0.5) * 24 }))
    return { paths: edges.map(piecePath), order, jitter }
  }, [game, size, photoIdx])

  // Board + tray geometry in pixels. The board shrinks until board + tray fit
  // on one screen, so a piece can always be dragged from the tray to the board.
  const layout = useMemo(() => {
    if (!W) return null
    const avail = Math.max(460, VH - 150)
    const build = (B: number) => {
      const cell = B / size
      const tab = (cell * T) / C
      const boardX = (W - B) / 2
      const cols = Math.max(size, Math.floor((W - 2 * tab) / (cell * 1.1)))
      const rows = Math.ceil(total / cols)
      const stepY = cell * 1.1
      const trayTop = B + 34 + tab
      return { B, cell, tab, boardX, cols, stepY, trayTop, height: trayTop + rows * stepY + tab }
    }
    let g = build(Math.min(440, W - 8))
    while (g.height > avail && g.B > 220) g = build(g.B - 10)

    const { B, cell, tab, boardX, cols, stepY, trayTop } = g
    const slots = Array.from({ length: total }, (_, i) => ({ x: boardX + (i % size) * cell, y: Math.floor(i / size) * cell }))
    const usable = W - 2 * tab - cell
    const stepX = cols > 1 ? usable / (cols - 1) : 0
    const trays = Array.from({ length: total }, () => ({ x: 0, y: 0 }))
    round.order.forEach((pieceId, k) => {
      const j = round.jitter[k]
      trays[pieceId] = {
        x: Math.min(W - tab - cell, Math.max(tab, tab + (k % cols) * stepX + j.x * cell * 0.18)),
        y: trayTop + Math.floor(k / cols) * stepY + j.y * cell * 0.12,
      }
    })
    return { B, cell, boardX, slots, trays, height: g.height }
  }, [W, VH, size, total, round])

  const grab = (id: number) => {
    setStarted(true)
    zTop.current += 1
    setZs(z => ({ ...z, [id]: zTop.current }))
  }

  const lock = (id: number) => setLocked(l => (l.includes(id) ? l : [...l, id]))

  const confetti = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        x: (Math.random() - 0.5) * 560,
        y: -100 - Math.random() * 240,
        r: (Math.random() - 0.5) * 540,
        s: ['♥', '✦', '🌸', '♡', '🌹'][i % 5],
        d: Math.random() * 0.4,
      })),
    // fresh burst every time it's completed
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [solved],
  )

  return (
    <section id="play" className="puzzle-section section-pad">
      <div className="games-title">
        <span>a little game, just for you</span>
        <h2>Put Me Back Together <em>♡</em></h2>
        <p>Your photo fell into pieces! Drag each piece onto the board. The right ones click into place.</p>
      </div>

      <div className="puzzle-console">
        <div className="puzzle-hud">
          <div className="hud-stat"><small>placed</small><strong>{locked.length}/{total}</strong></div>
          <div className="hud-stat"><small>time</small><strong>{fmt(seconds)}</strong></div>
          <div className="hud-hearts">
            <small>progress</small>
            <div className="hud-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={locked.length}>
              <i style={{ width: `${(locked.length / total) * 100}%` }} />
            </div>
          </div>
        </div>

        <div ref={wrapRef} className="jig-area no-tap-hearts" style={{ height: layout?.height ?? 600 }}>
          {layout && (
            <div className={`jig-board ${solved ? 'solved' : ''}`} style={{ left: layout.boardX, width: layout.B, height: layout.B }}>
              {image && <img className={`jig-ghost ${peek ? 'peek' : ''}`} src={image} alt="" />}
              <svg className="jig-grid" viewBox={`0 0 ${size * C} ${size * C}`} width="100%" height="100%" aria-hidden="true">
                {round.paths.map((d, i) => (
                  <path key={i} d={d} transform={`translate(${(i % size) * C} ${Math.floor(i / size) * C})`} />
                ))}
              </svg>
              <AnimatePresence>
                {solved && image && (
                  <motion.div className="jig-complete" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 1 }}>
                    <motion.img src={image} alt={`Completed puzzle: ${puzzlePhotos[photoIdx].label}`} initial={{ scale: 1.04, filter: 'brightness(1.4) blur(4px)' }} animate={{ scale: 1, filter: 'brightness(1) blur(0px)' }} transition={{ delay: 0.5, duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
                    <i className="jig-shine" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {layout && image &&
            round.paths.map((path, id) => (
              <Piece
                key={`${gameKey}-${id}`}
                id={id}
                n={size}
                img={image}
                path={path}
                cell={layout.cell}
                tray={layout.trays[id]}
                slot={layout.slots[id]}
                rot={round.jitter[round.order.indexOf(id)].rot}
                locked={locked.includes(id)}
                z={zs[id] ?? 5}
                gameKey={gameKey}
                onGrab={grab}
                onLock={lock}
              />
            ))}

          {!image && <div className="puzzle-loading">getting your photo ready ♡</div>}

          <AnimatePresence>
            {solved && layout && (
              <motion.div
                className="jig-done"
                style={{ top: layout.B + 30 }}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 1.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="puzzle-confetti" aria-hidden="true">
                  {confetti.map((c, i) => (
                    <motion.span
                      key={i}
                      initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.5 }}
                      animate={{ x: c.x, y: [0, c.y, c.y + 420], opacity: [1, 1, 0], rotate: c.r, scale: 1.1 }}
                      transition={{ duration: 2.6, delay: 0.2 + c.d, ease: 'easeOut' }}
                    >
                      {c.s}
                    </motion.span>
                  ))}
                </div>
                <p>{COMPLETE_MESSAGE}</p>
                <small>finished in {fmt(seconds)} ♡</small>
                <button onClick={() => restart()}><RotateCcw size={15} /> play again</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="puzzle-controls">
          <button onClick={() => restart()}><RotateCcw size={15} /> restart</button>
          <button
            className="peek-btn"
            onPointerDown={() => setPeek(true)}
            onPointerUp={() => setPeek(false)}
            onPointerLeave={() => setPeek(false)}
            onContextMenu={e => e.preventDefault()}
          >
            <Eye size={15} /> hold to peek
          </button>
          <div className="puzzle-size" role="group" aria-label="Difficulty">
            {([3, 4] as Size[]).map(n => (
              <button key={n} className={size === n ? 'on' : ''} onClick={() => restart({ size: n })}>
                {n === 3 ? '9 pieces' : '16 pieces'}
              </button>
            ))}
          </div>
        </div>

        <div className="puzzle-photos" role="group" aria-label="Choose a photo">
          {puzzlePhotos.map((p, i) => (
            <button key={p.src} className={i === photoIdx ? 'on' : ''} onClick={() => restart({ photo: i })} aria-label={`Use photo: ${p.label}`}>
              <img src={p.src} alt="" loading="lazy" />
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
