import { useMemo, type CSSProperties } from 'react'
import { HEART_PATH, INK, LeafArt, RoseArt, seeded, type RoseTone } from './flowers'
import { AnimeCouple } from './AnimeCouple'

/* ============================================================================
   Scene 2 of the journey: the love tree. Every piece here is static markup;
   LoveJourney's scroll timeline grows it: the ground patch, then the trunk,
   the branches, and finally ~900 little hearts that settle into one giant
   heart-shaped crown. The couple appears on the bench once it is complete.
   ============================================================================ */

const CANOPY = { cx: 400, cy: 262, s: 17 }
const LEAF_COLORS = ['#e94e6b', '#f27a93', '#f8a5b8', '#d63458', '#fbc4d0', '#c8324f']

/** Points evenly spaced (by arc length) along the classic parametric heart. */
function heartOutline(samples = 720) {
  const pts: [number, number][] = []
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2
    const x = 16 * Math.sin(t) ** 3
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
    pts.push([x, y])
  }
  const cum = [0]
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const total = cum[cum.length - 1]
  return (u: number) => {
    const target = (((u % 1) + 1) % 1) * total
    let lo = 0
    let hi = cum.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (cum[mid] < target) lo = mid + 1
      else hi = mid
    }
    return pts[lo]
  }
}

/* ---------------------------------------------------------------------------
   Tree structure. Every limb is a cubic centre line with a width that tapers
   from base to tip; it is drawn as a filled, ink-outlined shape and revealed
   by a mask stroke along its centre line, so it grows outward as she scrolls.
   The left side is drawn once and mirrored, so the tree is symmetrical.
   `delay` / `dur` are timeline units measured from the start of the tree scene.
   --------------------------------------------------------------------------- */
type Pt = [number, number]
export interface Limb { p: [Pt, Pt, Pt, Pt]; w0: number; w1: number; delay: number; dur: number; main?: boolean }

const TRUNK: Limb = { p: [[400, 720], [392, 640], [412, 560], [400, 466]], w0: 58, w1: 30, delay: 0.3, dur: 2.0, main: true }

const CENTRE: Limb[] = [
  { p: [[400, 474], [403, 400], [397, 300], [400, 212]], w0: 18, w1: 6, delay: 1.9, dur: 1.4, main: true },
  { p: [[400, 300], [382, 284], [368, 262], [360, 240]], w0: 6, w1: 2.4, delay: 2.9, dur: 0.7 },
  { p: [[400, 300], [418, 284], [432, 262], [440, 240]], w0: 6, w1: 2.4, delay: 2.9, dur: 0.7 },
]

const LEFT: Limb[] = [
  // main limbs
  { p: [[398, 482], [370, 444], [282, 396], [230, 292]], w0: 27, w1: 10, delay: 1.8, dur: 1.4, main: true },
  { p: [[400, 470], [386, 402], [352, 300], [324, 174]], w0: 21, w1: 8, delay: 1.9, dur: 1.4, main: true },
  // secondary branches
  { p: [[296, 362], [268, 350], [230, 326], [200, 292]], w0: 12, w1: 4, delay: 2.5, dur: 0.9 },
  { p: [[262, 336], [240, 300], [214, 262], [194, 220]], w0: 11, w1: 4, delay: 2.6, dur: 0.9 },
  { p: [[240, 308], [236, 270], [240, 230], [252, 188]], w0: 9, w1: 3.4, delay: 2.75, dur: 0.85 },
  { p: [[352, 302], [330, 272], [300, 242], [266, 222]], w0: 10, w1: 3.6, delay: 2.6, dur: 0.85 },
  { p: [[338, 240], [320, 200], [300, 160], [280, 126]], w0: 9, w1: 3.2, delay: 2.75, dur: 0.85 },
  { p: [[330, 196], [340, 178], [350, 162], [362, 150]], w0: 7, w1: 2.6, delay: 2.9, dur: 0.75 },
  { p: [[352, 414], [334, 404], [316, 390], [298, 370]], w0: 8, w1: 2.8, delay: 2.7, dur: 0.8 },
  // twigs reaching into the edges of the heart
  { p: [[232, 282], [214, 276], [198, 266], [184, 256]], w0: 4.5, w1: 1.8, delay: 3.25, dur: 0.6 },
  { p: [[210, 250], [194, 238], [176, 228], [160, 224]], w0: 4.5, w1: 1.8, delay: 3.3, dur: 0.6 },
  { p: [[296, 150], [278, 138], [262, 128], [244, 124]], w0: 4, w1: 1.6, delay: 3.3, dur: 0.6 },
  { p: [[246, 214], [232, 196], [222, 176], [218, 156]], w0: 4, w1: 1.6, delay: 3.35, dur: 0.6 },
]

const mirror = (l: Limb): Limb => ({ ...l, p: l.p.map(([x, y]) => [800 - x, y]) as Limb['p'] })

/** Every limb except the trunk, in growth order. */
export const LIMBS: Limb[] = [...CENTRE, ...LEFT, ...LEFT.map(mirror)]
export const TRUNK_LIMB = TRUNK

function bez(p: Limb['p'], t: number): Pt {
  const u = 1 - t
  const a = u * u * u
  const b = 3 * u * u * t
  const c = 3 * u * t * t
  const d = t * t * t
  return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]]
}

const centreLine = (l: Limb) => `M${l.p[0].join(' ')} C ${l.p[1].join(' ')} ${l.p[2].join(' ')} ${l.p[3].join(' ')}`

/** A limb as a closed, tapered outline with a rounded tip. */
function tapered(l: Limb, n = 20) {
  const left: Pt[] = []
  const right: Pt[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const [x, y] = bez(l.p, t)
    const [x2, y2] = bez(l.p, Math.min(1, t + 0.01))
    const [x1, y1] = bez(l.p, Math.max(0, t - 0.01))
    const dx = x2 - x1
    const dy = y2 - y1
    const len = Math.hypot(dx, dy) || 1
    const w = (l.w0 + (l.w1 - l.w0) * Math.pow(t, 0.85)) / 2
    left.push([x - (dy / len) * w, y + (dx / len) * w])
    right.push([x + (dy / len) * w, y - (dx / len) * w])
  }
  const f = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`
  const r = (l.w1 / 2).toFixed(1)
  return `M${f(left[0])} ${left.slice(1).map(p => `L${f(p)}`).join(' ')} A${r} ${r} 0 0 1 ${f(right[n])} ${right.slice(0, n).reverse().map(p => `L${f(p)}`).join(' ')} Z`
}

/** The heart silhouette itself (deep rose), sitting behind the little hearts so the crown never shows gaps. */
function crownPath(k: number) {
  const pts: string[] = []
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 2
    const x = CANOPY.cx + 16 * Math.sin(t) ** 3 * CANOPY.s * k
    const y = CANOPY.cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * CANOPY.s * k
    pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`)
  }
  return `M${pts[0]} L${pts.slice(1).join(' L')} Z`
}

const ROOT_FLARE = 'M346 726 C 370 716 378 698 380 676 L 420 676 C 422 698 430 716 454 726 C 430 732 370 732 346 726 Z'

interface LeafHeart { x: number; y: number; rot: number; scale: number; color: string; u: number; front: boolean }

function useCanopy() {
  return useMemo(() => {
    const at = heartOutline()
    const rand = seeded(2024)
    // points along every limb: hearts near the branches sprout first
    const branchPts = [TRUNK, ...LIMBS].flatMap(l => [0.3, 0.55, 0.8, 1].map(t => bez(l.p, t)))
    const rings = Array.from({ length: 14 }, (_, i) => 1 - i * 0.071)
    const leaves: LeafHeart[] = []
    rings.forEach((k, ri) => {
      const count = Math.max(6, Math.round((ri === 0 ? 128 : ri < 5 ? 124 : 110) * k))
      for (let i = 0; i < count; i++) {
        const [hx, hy] = at((i + (ri % 2) * 0.5) / count)
        const jitter = ri === 0 ? 1.2 : 6
        const x = CANOPY.cx + hx * CANOPY.s * k + (rand() - 0.5) * jitter
        const y = CANOPY.cy - hy * CANOPY.s * k + (rand() - 0.5) * jitter
        const near = Math.min(...branchPts.map(([bx, by]) => Math.hypot(bx - x, by - y)))
        leaves.push({
          x,
          y,
          rot: (rand() - 0.5) * 50,
          scale: (ri === 0 ? 1.45 : 1.1) + rand() * 0.55,
          color: LEAF_COLORS[Math.floor(rand() * LEAF_COLORS.length)],
          // sprout along the branches first, finish with the crisp outline ring
          u: Math.min(1, 0.5 * Math.min(1, near / 120) + 0.38 * k + 0.12 * rand()),
          front: ri < 5,
        })
      }
    })
    const back = leaves.filter(l => !l.front).reverse()
    const front = leaves.filter(l => l.front).reverse()
    const falling = Array.from({ length: 10 }, (_, i) => {
      const leaf = front[Math.floor(rand() * front.length)]
      return { x: leaf.x, y: leaf.y, color: leaf.color, delay: i * 0.9 + rand(), dur: 6 + rand() * 4, drift: (rand() - 0.5) * 120 }
    })
    return { back, front, falling, total: leaves.length }
  }, [])
}

/** Trunk and limbs, drawn as tapered shapes and grown by a mask (see LoveJourney). */
function TreeBody() {
  const limbs = useMemo(() => ({ trunk: tapered(TRUNK, 24), limbs: LIMBS.map(l => tapered(l)) }), [])
  const mainLimbs = [TRUNK, ...LIMBS.filter(l => l.main)]
  return (
    <>
      <defs>
        <mask id="jt-grow-mask" maskUnits="userSpaceOnUse" x="-300" y="0" width="1400" height="860">
          <path className="jt-grow jt-mtrunk" pathLength={1} d={centreLine(TRUNK)} stroke="#fff" strokeWidth="96" strokeLinecap="round" fill="none" />
          <path className="jt-grow jt-mtrunk" pathLength={1} d="M400 760 L400 640" stroke="#fff" strokeWidth="130" fill="none" />
          {LIMBS.map((l, i) => (
            <path key={i} className="jt-grow jt-branch" data-i={i} pathLength={1} d={centreLine(l)} stroke="#fff" strokeWidth={l.w0 + 14} strokeLinecap="round" fill="none" />
          ))}
        </mask>
      </defs>
      <g mask="url(#jt-grow-mask)">
        {/* ink pass first, flat bark on top: only the outer silhouette keeps an outline */}
        <g fill={INK} stroke={INK} strokeWidth="5" strokeLinejoin="round">
          <path d={ROOT_FLARE} />
          <path d={limbs.trunk} />
          {limbs.limbs.map((d, i) => <path key={i} d={d} />)}
        </g>
        <g fill="#8a5a3c">
          <path d={ROOT_FLARE} />
          <path d={limbs.trunk} />
          {limbs.limbs.map((d, i) => <path key={i} d={d} />)}
        </g>
        {/* light catching the left side of the trunk and main limbs, plus a few bark lines */}
        <g fill="none" strokeLinecap="round">
          {mainLimbs.map((l, i) => (
            <path key={i} d={centreLine({ ...l, p: l.p.map(([x, y]) => [x - l.w1 * 0.22, y]) as Limb['p'] })} stroke="#a8734f" strokeWidth={Math.max(2, l.w1 * 0.22)} opacity=".8" />
          ))}
          <path d="M412 690 C 414 668 410 650 414 628" stroke="#6e4430" strokeWidth="2.4" />
          <path d="M388 572 C 386 556 390 540 388 524" stroke="#6e4430" strokeWidth="2.2" />
          <path d="M414 520 C 416 506 412 494 414 482" stroke="#6e4430" strokeWidth="2" />
        </g>
        <path className="jt-carved" d="M402 612 C 398 604 388 606 389 614 C 390 620 398 625 402 629 C 406 625 414 620 415 614 C 416 606 406 604 402 612 Z" fill="none" stroke={INK} strokeWidth="2.4" />
      </g>
    </>
  )
}

/**
 * The camera framing for the tree scene. Whatever the screen's shape, the whole tree (top of the
 * crown down to the bench and signpost) is always inside the view; the ground, hills and roses
 * extend sideways far enough to fill even ultra-wide screens.
 */
const NEED = { x0: 80, x1: 720, y0: 8, y1: 860 }
export function treeFrame(vw: number, vh: number) {
  const aspect = vw / vh
  const needW = NEED.x1 - NEED.x0
  const needH = NEED.y1 - NEED.y0
  const h = aspect >= needW / needH ? needH : needW / aspect
  const w = h * aspect
  const x = 400 - w / 2
  const y = NEED.y1 - h
  return { viewBox: `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`, x, w, scale: vw / w, baseY: (715 - y) / h }
}

const SPAN = { x0: -1100, x1: 1900 }

function useRoses(x0: number, x1: number) {
  const all = useMemo(() => {
    const rand = seeded(99)
    const tones: RoseTone[] = ['red', 'pink', 'red', 'blush', 'pink']
    const roses: { x: number; y: number; size: number; tone: RoseTone; u: number; rot: number; leaf: number }[] = []
    for (let row = 0; row < 2; row++) {
      const count = row === 0 ? 73 : 64
      for (let i = 0; i < count; i++) {
        const x = SPAN.x0 + (i + 0.5) * ((SPAN.x1 - SPAN.x0) / count) + (rand() - 0.5) * 22 + (row ? 18 : 0)
        // keep the bench's front clear on the back row
        if (row === 0 && x > 468 && x < 672) continue
        roses.push({
          x,
          y: row === 0 ? 712 + rand() * 14 : 752 + rand() * 18,
          size: row === 0 ? 0.36 + rand() * 0.1 : 0.46 + rand() * 0.12,
          tone: tones[Math.floor(rand() * tones.length)],
          u: Math.min(1, Math.abs(x - 400) / 700) * 0.8 + row * 0.1 + rand() * 0.1,
          rot: rand() * 360,
          leaf: rand() * 360,
        })
      }
    }
    return roses
  }, [])
  // only the roses that can actually be seen are drawn
  return useMemo(() => all.filter(r => r.x > x0 - 40 && r.x < x1 + 40), [all, x0, x1])
}

function Hearts({ list }: { list: LeafHeart[] }) {
  return (
    <>
      {list.map((l, i) => {
        const heart = <path d={HEART_PATH} transform={`rotate(${l.rot.toFixed(0)}) scale(${l.scale.toFixed(2)})`} fill={l.color} stroke={INK} strokeWidth=".55" strokeLinejoin="round" />
        return (
          <g key={i} transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)})`}>
            <g className="jt-leaf" data-u={l.u.toFixed(3)}>
              {heart}
            </g>
          </g>
        )
      })}
    </>
  )
}

const CROWN = crownPath(0.95)

export function TreeScene({ vw, vh, coupleOn }: { vw: number; vh: number; coupleOn: boolean }) {
  const { back, front, falling, total } = useCanopy()
  const fit = treeFrame(vw, vh)
  const roses = useRoses(fit.x, fit.x + fit.w)
  const frame = { viewBox: fit.viewBox, preserveAspectRatio: 'xMidYMax meet' }
  const origin = { transformOrigin: `50% ${(fit.baseY * 100).toFixed(1)}%` }

  const stars = useMemo(() => {
    const rand = seeded(8)
    return Array.from({ length: 26 }, () => ({ left: rand() * 100, top: rand() * 42, size: 6 + rand() * 7, delay: rand() * 4 }))
  }, [])

  return (
    <div className="jt-layer" id="love-tree">
      <div className="jt-stars" aria-hidden="true">
        {stars.map((s, i) => <i key={i} className={i % 3 === 0 ? 'tw' : undefined} style={{ left: `${s.left}%`, top: `${s.top}%`, fontSize: s.size, animationDelay: `${s.delay}s`, opacity: i % 3 === 0 ? undefined : 0.25 + (i % 5) * 0.12 }}>✦</i>)}
      </div>
      <div className="jt-moon" aria-hidden="true" />

      {/* Stacked layers that share one viewBox. Each animation only repaints its own layer:
          the sway is a GPU transform on the tree layer and the couple's acting stays on its own
          layer, so ~750 hearts and ~60 roses are never re-drawn just because something else moved. */}
      <div className="jt-camera" style={origin}>
        <svg {...frame} className="jt-svg jt-l-back" role="img" aria-label={`A tree growing from the ground, its crown made of ${total} small hearts forming one giant heart, with roses below and a boy and girl sitting on a bench under it`}>
          <defs>
            <radialGradient id="jt-glow-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffd3dd" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#ff9fb6" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#ff9fb6" stopOpacity="0" />
            </radialGradient>
          </defs>

          <radialGradient id="jt-horizon-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffc9b8" stopOpacity="0.7" />
            <stop offset="60%" stopColor="#f59fb0" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#f59fb0" stopOpacity="0" />
          </radialGradient>
          <ellipse className="jt-horizon" cx="400" cy="690" rx="1500" ry="160" fill="url(#jt-horizon-grad)" />

          {/* soft light that gathers behind the crown as it fills in */}
          <ellipse className="jt-glow" cx="400" cy="290" rx="380" ry="330" fill="url(#jt-glow-grad)" />

        </svg>

        {/* ground, hills and the signpost rise into place (moved as a whole layer) */}
        <svg {...frame} className="jt-svg jt-l-hills" aria-hidden="true">
          <g className="jt-hills">
            <path d="M-1100 650 C -900 600 -620 618 -300 640 C -120 590 40 610 160 630 C 300 600 420 590 560 625 C 700 595 860 600 1100 640 C 1400 604 1640 620 1900 648 L1900 700 L-1100 700 Z" fill="#b86a86" opacity=".55" />
            <path d="M-1100 694 C -860 680 -560 706 -300 700 C -100 672 140 690 400 694 C 660 698 900 672 1100 690 C 1360 706 1640 682 1900 696 L1900 860 L-1100 860 Z" fill="#79b06d" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <g stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" opacity=".7">
              {[-1040, -880, -700, -520, -380, -240, -120, 20, 120, 250, 530, 660, 790, 930, 1040, 1180, 1330, 1490, 1640, 1800].map(x => (
                <path key={x} d={`M${x} 704 q 3 -9 6 0 q 3 -12 6 0 q 3 -8 6 0`} />
              ))}
            </g>
            <g className="jt-sign" stroke={INK} strokeWidth="2" strokeLinejoin="round">
              <rect x="196" y="610" width="9" height="90" rx="2" fill="#8a5232" />
              <rect x="158" y="602" width="84" height="36" rx="8" fill="#e3a46c" />
              <text x="200" y="626" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="20" fill={INK} stroke="none">you & me ♡</text>
            </g>
          </g>
        </svg>

        <svg {...frame} className="jt-svg jt-l-base" aria-hidden="true">
          {/* the small patch of ground everything starts from */}
          <g className="jt-patch">
            <path d="M262 724 C 290 700 340 694 400 694 C 460 694 510 700 538 724 C 500 738 300 738 262 724 Z" fill="#79b06d" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <g stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" opacity=".7">
              <path d="M318 706 q 3 -9 6 0 q 3 -12 6 0" />
              <path d="M462 706 q 3 -9 6 0 q 3 -12 6 0" />
            </g>
          </g>

        </svg>

        <svg {...frame} className="jt-svg jt-l-tree" style={origin} aria-hidden="true">
          {/* the heart itself, filling in behind the little hearts so the crown is dense and gap-free */}
          <path className="jt-crown-fill" d={CROWN} fill="#b02e55" />

          {/* inner hearts sit behind the limbs so the branches show through the crown */}
          <g className="jt-canopy">
            <Hearts list={back} />
          </g>

          <TreeBody />

          {/* outer rings in front: a crisp, continuous heart silhouette */}
          <g className="jt-canopy">
            <Hearts list={front} />
          </g>
        </svg>

        {/* hearts drifting down from the crown */}
        <svg {...frame} className="jt-svg jt-l-fall" aria-hidden="true">
          <g className="jt-falling">
            {falling.map((f, i) => (
              <g key={i} transform={`translate(${f.x.toFixed(0)} ${f.y.toFixed(0)})`}>
                <path d={HEART_PATH} fill={f.color} stroke={INK} strokeWidth=".55" style={{ animationDelay: `${f.delay}s`, animationDuration: `${f.dur}s`, '--drift': `${f.drift}px` } as CSSProperties} />
              </g>
            ))}
          </g>
        </svg>

        <svg {...frame} className="jt-svg jt-l-couple" aria-hidden="true">
          <g className="jt-couple">
            <AnimeCouple active={coupleOn} x={452} y={470} scale={1.15} delay={0.6} />
          </g>
        </svg>

        {/* front hill + rose garden */}
        <svg {...frame} className="jt-svg jt-l-front" aria-hidden="true">
          <defs>
            <linearGradient id="jt-mist" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f2a7a3" stopOpacity="0" />
              <stop offset="100%" stopColor="#f2a7a3" stopOpacity="1" />
            </linearGradient>
          </defs>
          <g className="jt-hills">
            <path d="M-1100 736 C -840 724 -560 746 -300 742 C -50 724 200 738 420 734 C 640 730 880 718 1100 730 C 1360 722 1640 744 1900 736 L1900 860 L-1100 860 Z" fill="#5f9a5c" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            {roses.map((r, i) => (
              <g key={i} transform={`translate(${r.x.toFixed(0)} ${r.y.toFixed(0)})`}>
                <g className="jt-rose" data-u={r.u.toFixed(3)}>
                  <path d="M0 0 L0 60" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
                  <path d="M0 0 L0 60" stroke="#4d8a55" strokeWidth="2.5" strokeLinecap="round" />
                  <g transform={`translate(0 22) rotate(${r.leaf > 180 ? -30 : 210}) scale(.5)`}><LeafArt /></g>
                  <g transform={`rotate(${r.rot.toFixed(0)}) scale(${r.size.toFixed(2)})`}><RoseArt tone={r.tone} /></g>
                </g>
              </g>
            ))}
            <rect x="-1100" y="770" width="3000" height="90" fill="url(#jt-mist)" />
          </g>
        </svg>
      </div>

      <div className="jt-fireflies" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} className={i % 3 === 0 ? 'mote' : undefined} style={{ left: `${(i * 37 + 11) % 100}%`, top: `${18 + ((i * 53) % 72)}%`, animationDelay: `${i * 0.55}s` }} />
        ))}
      </div>

      <div className="jt-title">
        <span>and then, slowly…</span>
        <h2>Our Little Love Tree <em>♡</em></h2>
        <p>Every "good morning", every late-night talk, every smile of yours. They all grew into this, one tiny heart at a time.</p>
      </div>

      <div className="jt-caption">
        <p>just the two of us, under a tree made of hearts ♡</p>
      </div>

      <div className="jr-cue jt-cue" aria-hidden="true">
        <span>keep scrolling, there's a garden waiting</span>
        <i className="jr-cue-mouse"><b /></i>
      </div>
    </div>
  )
}

