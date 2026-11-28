import { useMemo, useRef, type CSSProperties } from 'react'
import { useInView } from 'framer-motion'
import { Lily, Rose, seeded, type RoseTone } from './flowers'

/** Decorative layer for the closing section: blooming flower borders and glowing hearts. */
export function FinalFlourish() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const border = useMemo(() => {
    const rand = seeded(777)
    const kinds: (RoseTone | 'lily')[] = ['red', 'lily', 'pink', 'red', 'blush', 'lily', 'pink']
    return Array.from({ length: 22 }, (_, i) => ({
      left: (i / 21) * 100 + (rand() - 0.5) * 4,
      bottom: -30 + rand() * 40 + (i % 2) * 18,
      size: 70 + rand() * 70,
      kind: kinds[i % kinds.length],
      delay: 0.2 + Math.abs(i - 10.5) * 0.08 + rand() * 0.2,
      spin: (rand() - 0.5) * 40,
    }))
  }, [])

  const corners = useMemo(
    () => [
      { cls: 'tl', kind: 'red' as const, size: 130 },
      { cls: 'tl2', kind: 'lily' as const, size: 96 },
      { cls: 'tr', kind: 'pink' as const, size: 120 },
      { cls: 'tr2', kind: 'lily' as const, size: 90 },
    ],
    [],
  )

  const hearts = useMemo(() => {
    const rand = seeded(1010)
    return Array.from({ length: 7 }, () => ({ left: rand() * 100, delay: rand() * 8, dur: 7 + rand() * 6, size: 12 + rand() * 18 }))
  }, [])

  return (
    <div ref={ref} className={`final-flourish ${inView ? 'in' : ''}`} aria-hidden="true">
      <div className="final-glow" />
      {hearts.map((h, i) => (
        <i key={i} className="final-heart" style={{ left: `${h.left}%`, animationDelay: `${h.delay}s`, animationDuration: `${h.dur}s`, fontSize: h.size }}>♥</i>
      ))}
      {corners.map(c => (
        <span key={c.cls} className={`final-corner ${c.cls}`}>
          {c.kind === 'lily' ? <Lily tone="white" size={c.size} /> : <Rose tone={c.kind} size={c.size} />}
        </span>
      ))}
      <div className="final-border">
        {border.map((b, i) => (
          <span
            key={i}
            className="final-bloom"
            style={{ left: `${b.left}%`, bottom: b.bottom, '--d': `${b.delay}s`, '--spin': `${b.spin}deg` } as CSSProperties}
          >
            {b.kind === 'lily' ? <Lily tone="white" size={b.size} /> : <Rose tone={b.kind} size={b.size} />}
          </span>
        ))}
      </div>
    </div>
  )
}
