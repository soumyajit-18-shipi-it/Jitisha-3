import { useMemo, type CSSProperties } from 'react'
import { motion } from 'framer-motion'
import { LeafArt, LilyArt, RoseArt, seeded, type LilyTone, type RoseTone } from './flowers'

type Kind = { rose: RoseTone } | { lily: LilyTone }

interface BloomItem {
  x: number
  y: number
  size: number
  rot: number
  delay: number
  kind: Kind
  leaf: number | null
  /** where the flower flies to when the scene parts on scroll */
  dx: number
  dy: number
  spin: number
  /** 0 at the heart, 1 at the far corners */
  dist: number
}

/**
 * Scene 1 of the journey: roses and lilies burst out of the heart and cover the
 * whole screen. The bloom itself is time-based (it plays the moment the arrow
 * sinks in); scrolling then parts the flowers like a curtain (see LoveJourney).
 */
export function BloomScene({ bloomed, vw, vh }: { bloomed: boolean; vw: number; vh: number }) {
  const items = useMemo<BloomItem[]>(() => {
    const rand = seeded(1402)
    const cell = Math.max(78, Math.min(vw, vh) / 4.6)
    const cols = Math.ceil(vw / cell) + 1
    const rows = Math.ceil(vh / cell) + 1
    const cx = vw / 2
    const cy = vh * 0.45
    const maxDist = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy))
    const reach = Math.max(vw, vh) * 0.75
    const list: BloomItem[] = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - 0.25 + (r % 2) * 0.5) * cell + (rand() - 0.5) * cell * 0.45
        const y = (r - 0.2) * cell + (rand() - 0.5) * cell * 0.45
        const d = Math.hypot(x - cx, y - cy) / maxDist
        const roll = rand()
        const kind: Kind =
          roll < 0.3 ? { rose: 'red' } : roll < 0.55 ? { rose: 'pink' } : roll < 0.65 ? { rose: 'blush' } : roll < 0.88 ? { lily: 'white' } : { lily: 'pink' }
        const angle = d < 0.08 ? rand() * Math.PI * 2 : Math.atan2(y - cy, x - cx)
        const fly = reach * (0.85 + rand() * 0.4)
        list.push({
          x,
          y,
          size: cell * (1.15 + rand() * 0.55),
          rot: rand() * 360,
          delay: d * 1.25 + rand() * 0.18,
          kind,
          leaf: rand() < 0.7 ? rand() * 360 : null,
          dx: Math.cos(angle) * fly,
          dy: Math.sin(angle) * fly,
          spin: (rand() - 0.5) * 120,
          dist: d,
        })
      }
    }
    // Draw far flowers first so the centre ones sit on top.
    return list.sort((a, b) => b.delay - a.delay)
  }, [vw, vh])

  const petals = useMemo(() => {
    const rand = seeded(77)
    return Array.from({ length: 18 }, (_, i) => ({
      left: rand() * 100,
      delay: 0.8 + rand() * 4,
      dur: 5 + rand() * 4,
      size: 10 + rand() * 12,
      hue: i % 3,
    }))
  }, [])

  const sparkles = useMemo(() => {
    const rand = seeded(5)
    return Array.from({ length: 9 }, () => ({ left: 8 + rand() * 84, top: 8 + rand() * 80, delay: 1.4 + rand() * 3, size: 12 + rand() * 10 }))
  }, [])

  return (
    <div className="jr-bloom">
      <div className="jb-bg" aria-hidden="true" />
      <div className="jb-flash" aria-hidden="true" />
      <div className="jb-field" aria-hidden="true">
        {items.map((f, i) => (
          <div
            key={i}
            className="jb-pos"
            data-dx={f.dx.toFixed(0)}
            data-dy={f.dy.toFixed(0)}
            data-spin={f.spin.toFixed(0)}
            data-dist={f.dist.toFixed(3)}
            style={{ left: f.x, top: f.y }}
          >
            <div className="bloom-flower" data-d={f.delay.toFixed(3)} data-r={f.rot.toFixed(1)} style={{ width: f.size, height: f.size, '--d': `${f.delay}s` } as CSSProperties}>
              <svg viewBox="-60 -60 120 120" width="100%" height="100%">
                {f.leaf !== null && (
                  <g className="bloom-leaves">
                    <g transform={`rotate(${f.leaf}) translate(22 0) scale(.95)`}><LeafArt /></g>
                    <g transform={`rotate(${f.leaf + 140}) translate(22 0) scale(.8)`}><LeafArt deep /></g>
                  </g>
                )}
                <g className="bloom-head">{'rose' in f.kind ? <RoseArt tone={f.kind.rose} /> : <LilyArt tone={f.kind.lily} />}</g>
              </svg>
            </div>
          </div>
        ))}
      </div>

      <div className="jb-sparkles" aria-hidden="true">
        {sparkles.map((s, i) => (
          <i key={i} style={{ left: `${s.left}%`, top: `${s.top}%`, fontSize: s.size, animationDelay: `${s.delay}s` }}>✦</i>
        ))}
      </div>

      <div className="jb-petals bloom-petals" aria-hidden="true">
        {petals.map((p, i) => (
          <i
            key={i}
            className={`bloom-petal p${p.hue}`}
            style={{ left: `${p.left}%`, width: p.size, height: p.size * 0.8, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s` }}
          />
        ))}
      </div>

      <div className="jb-card-wrap">
        <motion.div
          className="bloom-card"
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={bloomed ? { opacity: 1, scale: 1, y: 0 } : undefined}
          transition={{ delay: 1.35, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="bloom-eyebrow">straight into my heart ♡</span>
          <h2>
            You've got my heart,
            <br />
            <em>and it's yours to keep.</em>
          </h2>
          <p>A whole world of roses and lilies, because you deserve every flower there is, Jitisha.</p>
        </motion.div>
        <div className="jr-cue jb-cue" aria-hidden="true">
          <span>scroll slowly, our story grows from here</span>
          <i className="jr-cue-mouse"><b /></i>
        </div>
      </div>
    </div>
  )
}
