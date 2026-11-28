import type { CSSProperties } from 'react'

/* ============================================================================
   Shared hand-drawn flower art. Flat colours + one consistent ink outline,
   so every flower on the site reads as part of the same 2D illustration set.
   Each *Art component draws inside a -50..50 box so it can be dropped into
   any SVG; the plain components wrap it in their own <svg>.
   ============================================================================ */

export type RoseTone = 'red' | 'pink' | 'blush'
export type LilyTone = 'white' | 'pink'

/** One ink colour for every outline in the new illustrations. */
export const INK = '#3b1d2a'

export const HEART_PATH =
  'M0 -3 C -1.5 -6.2 -6 -5.8 -6 -1.8 C -6 1.6 -2.6 3.9 0 6 C 2.6 3.9 6 1.6 6 -1.8 C 6 -5.8 1.5 -6.2 0 -3 Z'

const ROSE_TONES: Record<RoseTone, { outer: string; mid: string; core: string; shine: string }> = {
  red: { outer: '#c8324f', mid: '#de4a63', core: '#a3203f', shine: '#f39aac' },
  pink: { outer: '#ef7f9d', mid: '#f7a2b8', core: '#dc5f86', shine: '#ffd3df' },
  blush: { outer: '#f8bfcd', mid: '#fdd9e2', core: '#ee9fb4', shine: '#ffffff' },
}

const ROSE_PETAL = 'M0 0 C -27 -6 -34 -38 0 -44 C 34 -38 27 -6 0 0 Z'
const LILY_PETAL = 'M0 0 C -10 -11 -11.5 -30 0 -47 C 11.5 -30 10 -11 0 0 Z'

/** Kept for compatibility: the flat style needs no shared gradients. */
export function FlowerDefs() {
  return null
}

export function RoseArt({ tone = 'red' }: { tone?: RoseTone }) {
  const c = ROSE_TONES[tone]
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {[0, 72, 144, 216, 288].map(a => (
        <g key={`o${a}`} transform={`rotate(${a})`}>
          <path d={ROSE_PETAL} fill={c.outer} stroke={INK} strokeWidth="2.2" />
          <path d="M -9 -33 Q 0 -38 9 -33" fill="none" stroke={c.shine} strokeWidth="2" opacity=".8" />
        </g>
      ))}
      {[36, 108, 180, 252, 324].map(a => (
        <path key={`m${a}`} d={ROSE_PETAL} fill={c.mid} stroke={INK} strokeWidth="3" transform={`rotate(${a}) scale(.68)`} />
      ))}
      <circle r="13" fill={c.core} stroke={INK} strokeWidth="2.2" />
      <path d="M -2 2 C -6 -4 2 -9 7 -4 C 11 1 4 9 -3 7 C -9 4 -10 -5 -5 -10" fill="none" stroke={INK} strokeWidth="2" />
    </g>
  )
}

export function LilyArt({ tone = 'white' }: { tone?: LilyTone }) {
  const fill = tone === 'white' ? '#fffaf2' : '#f6a3c0'
  const rib = tone === 'white' ? '#f2c7d2' : '#e0678f'
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {[30, 150, 270].map(a => (
        <path key={`b${a}`} d={LILY_PETAL} fill={tone === 'white' ? '#f6ece2' : '#ec8fb0'} stroke={INK} strokeWidth="2" transform={`rotate(${a}) scale(.9)`} />
      ))}
      {[90, 210, 330].map(a => (
        <g key={`f${a}`} transform={`rotate(${a})`}>
          <path d={LILY_PETAL} fill={fill} stroke={INK} strokeWidth="2" />
          <path d="M0 -6 L0 -38" stroke={rib} strokeWidth="2" />
          {tone === 'pink' && (
            <g fill="#9c1446">
              <circle cx="-3" cy="-14" r="1.2" />
              <circle cx="3" cy="-19" r="1.1" />
              <circle cx="-2" cy="-24" r="1" />
            </g>
          )}
        </g>
      ))}
      {[0, 60, 120, 180, 240, 300].map(a => (
        <g key={`s${a}`} transform={`rotate(${a + 15})`}>
          <path d="M0 0 L0 -20" stroke="#7d8f4a" strokeWidth="1.4" />
          <ellipse cx="0" cy="-21" rx="1.9" ry="3.4" fill="#d9772f" stroke={INK} strokeWidth="1" />
        </g>
      ))}
      <circle r="4" fill="#d4e08a" stroke={INK} strokeWidth="1.4" />
    </g>
  )
}

export function LeafArt({ deep = false }: { deep?: boolean }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M0 0 C 10 -10 30 -11 44 0 C 30 11 10 10 0 0 Z" fill={deep ? '#5a9460' : '#7fb36f'} stroke={INK} strokeWidth="2" />
      <path d="M3 0 Q 22 -1 38 0" fill="none" stroke={INK} strokeWidth="1.3" opacity=".55" />
    </g>
  )
}

interface FlowerProps {
  size?: number | string
  className?: string
  style?: CSSProperties
}

export function Rose({ tone = 'red', size = 80, className, style }: FlowerProps & { tone?: RoseTone }) {
  return (
    <svg viewBox="-52 -52 104 104" width={size} height={size} className={className} style={style} aria-hidden="true">
      <RoseArt tone={tone} />
    </svg>
  )
}

export function Lily({ tone = 'white', size = 80, className, style }: FlowerProps & { tone?: LilyTone }) {
  return (
    <svg viewBox="-52 -52 104 104" width={size} height={size} className={className} style={style} aria-hidden="true">
      <LilyArt tone={tone} />
    </svg>
  )
}

/** Tiny deterministic PRNG so layouts look random but stay stable between renders. */
export function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
