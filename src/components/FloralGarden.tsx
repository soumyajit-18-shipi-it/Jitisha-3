import { useMemo, type CSSProperties } from 'react'
import { INK, LeafArt, LilyArt, RoseArt, seeded, type LilyTone, type RoseTone } from './flowers'

/* ============================================================================
   Scene 3 of the journey: the enchanted rose & lily garden. Static, layered
   illustration; LoveJourney's scroll timeline raises each layer from the
   bottom of the screen, grows every stem and blooms every flower head.
   Layers: sky -> far hills -> hedges with tall flowers -> message -> corner
   bouquets -> falling petals and soft glowing motes.
   ============================================================================ */

type Kind = { rose: RoseTone } | { lily: LilyTone }
const KINDS: Kind[] = [{ rose: 'red' }, { lily: 'white' }, { rose: 'pink' }, { rose: 'red' }, { rose: 'blush' }, { lily: 'pink' }, { rose: 'pink' }, { lily: 'white' }]

function Flower({ kind }: { kind: Kind }) {
  return 'rose' in kind ? <RoseArt tone={kind.rose} /> : <LilyArt tone={kind.lily} />
}

/** A hedge drawn as overlapping circles: ink pass first, flat fill on top, so only the outer edge is outlined. */
function Hedge({ seed, y, color, count }: { seed: number; y: number; color: string; count: number }) {
  const blobs = useMemo(() => {
    const rand = seeded(seed)
    return Array.from({ length: count }, (_, i) => ({ x: -40 + (i / (count - 1)) * 1680 + (rand() - 0.5) * 30, y: y + rand() * 26, r: 58 + rand() * 30 }))
  }, [seed, y, count])
  return (
    <g>
      {blobs.map((b, i) => <circle key={`i${i}`} cx={b.x} cy={b.y} r={b.r + 2.5} fill={INK} />)}
      {blobs.map((b, i) => <circle key={`f${i}`} cx={b.x} cy={b.y} r={b.r} fill={color} />)}
      <rect x="-60" y={y + 30} width="1720" height="400" fill={color} />
    </g>
  )
}

/** A stem that grows up from the ground, a leaf along the way, and a flower head that blooms at its tip. */
function GrowingStem({ d, tip, size, kind, leaf, order, sway, width = 5 }: {
  d: string; tip: [number, number]; size: number; kind: Kind; leaf: { at: [number, number]; rot: number; s: number }; order: number; sway: number; width?: number
}) {
  return (
    <g className="jg-plant" data-o={order.toFixed(3)}>
      <path className="jg-stem" pathLength={1} d={d} stroke={INK} strokeWidth={width + 3} fill="none" strokeLinecap="round" />
      <path className="jg-stem" pathLength={1} d={d} stroke="#4d8a55" strokeWidth={width} fill="none" strokeLinecap="round" />
      <g transform={`translate(${leaf.at[0]} ${leaf.at[1]}) rotate(${leaf.rot}) scale(${leaf.s})`}>
        <g className="jg-leaf"><LeafArt deep={order > 0.5} /></g>
      </g>
      <g transform={`translate(${tip[0]} ${tip[1]})`}>
        <g className="jg-head">
          <g className={sway ? 'garden-sway' : undefined} style={sway ? ({ '--sw': `${sway}deg`, animationDelay: `${-order * 4}s` } as CSSProperties) : undefined}>
            <g transform={`scale(${size})`}><Flower kind={kind} /></g>
          </g>
        </g>
      </g>
    </g>
  )
}

/** One foreground corner bouquet: stems, leaves and big blooms. */
function CornerBouquet({ flip = false }: { flip?: boolean }) {
  const stems = [
    { x2: 120, y2: 150, size: 1.55, kind: KINDS[0], leaf: 200 },
    { x2: 250, y2: 245, size: 1.2, kind: KINDS[1], leaf: 260 },
    { x2: 60, y2: 300, size: 1.35, kind: KINDS[2], leaf: 120 },
    { x2: 330, y2: 340, size: 0.95, kind: KINDS[4], leaf: 240 },
    { x2: 180, y2: 330, size: 1.1, kind: KINDS[5], leaf: 300 },
  ]
  return (
    <svg viewBox="0 0 420 460" className={`jg-corner ${flip ? 'right' : 'left'}`} aria-hidden="true">
      <g transform={flip ? 'translate(420 0) scale(-1 1)' : undefined}>
        {stems.map((st, i) => {
          const x0 = 40 + i * 30
          return (
            <GrowingStem
              key={i}
              d={`M${x0} 470 C ${x0} 400 ${st.x2 - 20} ${st.y2 + 90} ${st.x2} ${st.y2}`}
              tip={[st.x2, st.y2]}
              size={st.size}
              kind={st.kind}
              leaf={{ at: [(st.x2 + x0) / 2, (st.y2 + 470) / 2 + 30], rot: st.leaf, s: 1.3 }}
              order={[0.1, 0.45, 0.25, 0.7, 0.55][i]}
              sway={3 + i}
            />
          )
        })}
      </g>
    </svg>
  )
}

function Words({ text }: { text: string }) {
  const words = text.split(' ')
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className="jg-word">{w}</span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  )
}

export function GardenScene() {
  const hedgeFlowers = useMemo(() => {
    const rand = seeded(61)
    return Array.from({ length: 26 }, (_, i) => ({
      x: 20 + (i / 25) * 1560 + (rand() - 0.5) * 40,
      y: 500 + rand() * 70,
      size: 0.42 + rand() * 0.22,
      rot: rand() * 360,
      kind: KINDS[i % KINDS.length],
      // bloom from the middle of the screen outwards
      o: Math.abs(i - 12.5) / 12.5 * 0.8 + rand() * 0.2,
    }))
  }, [])

  const tall = useMemo(() => {
    const rand = seeded(33)
    const xs = [520, 1080, 700, 900, 360, 1240, 610, 990, 200, 1400, 800, 60, 1540]
    return xs.map((x, i) => {
      const tipY = 330 + rand() * 130
      const bend = (rand() - 0.5) * 90
      return {
        d: `M${x} 720 C ${x} 620 ${x + bend} ${tipY + 120} ${x + bend * 0.6} ${tipY}`,
        tip: [x + bend * 0.6, tipY] as [number, number],
        size: 0.75 + rand() * 0.35,
        kind: KINDS[(i * 3) % KINDS.length],
        leaf: { at: [x + bend * 0.3, tipY + 110] as [number, number], rot: rand() > 0.5 ? -40 : 220, s: 0.9 },
        order: i / xs.length,
        // only the foreground bouquets sway; animating these would repaint the whole hedge layer
        sway: rand() * 0,
      }
    })
  }, [])

  const farBuds = useMemo(() => {
    const rand = seeded(12)
    return Array.from({ length: 40 }, (_, i) => ({ x: (i / 39) * 1600 + (rand() - 0.5) * 30, y: 528 + rand() * 40, r: 5 + rand() * 4, c: ['#e94e6b', '#fffaf2', '#f8a5b8', '#c8324f'][i % 4] }))
  }, [])

  const petals = useMemo(() => {
    const rand = seeded(91)
    return Array.from({ length: 20 }, (_, i) => ({ left: rand() * 100, delay: rand() * 6, dur: 6 + rand() * 5, size: 10 + rand() * 12, hue: i % 3 }))
  }, [])

  const motes = useMemo(() => {
    const rand = seeded(47)
    return Array.from({ length: 12 }, () => ({ left: rand() * 100, top: 30 + rand() * 60, delay: rand() * 5, size: 4 + rand() * 4 }))
  }, [])

  return (
    <div className="jg-layer" aria-label="An illustrated garden of roses and lilies">
      <div className="jg-sky" aria-hidden="true" />
      <div className="jg-sun" aria-hidden="true" />

      <div className="jg-back" aria-hidden="true">
        <svg viewBox="0 0 1600 700" preserveAspectRatio="xMidYMax slice">
          <path d="M0 520 C 200 450 380 470 560 500 C 760 440 980 450 1160 495 C 1320 455 1480 460 1600 490 L1600 700 L0 700 Z" fill="#f0bccb" />
          <path d="M0 560 C 260 515 480 530 720 555 C 960 520 1240 525 1600 545 L1600 700 L0 700 Z" fill="#e6a3b8" />
          {[140, 420, 690, 980, 1270, 1500].map((x, i) => (
            <g key={x} fill="#d98ea9">
              <rect x={x - 3} y={505 - (i % 2) * 18} width="6" height="40" />
              <circle cx={x} cy={492 - (i % 2) * 18} r={26 + (i % 3) * 6} />
            </g>
          ))}
          {farBuds.map((b, i) => <circle key={i} className="jg-bud" cx={b.x.toFixed(0)} cy={b.y.toFixed(0)} r={b.r.toFixed(1)} fill={b.c} opacity=".75" />)}
        </svg>
      </div>

      <div className="jg-mid" aria-hidden="true">
        <svg viewBox="0 0 1600 700" preserveAspectRatio="xMidYMax slice">
          <Hedge seed={3} y={560} color="#4f8c57" count={22} />
          {tall.map((t, i) => <GrowingStem key={i} {...t} />)}
          <Hedge seed={9} y={610} color="#6aa765" count={20} />
          {hedgeFlowers.map((f, i) => (
            <g key={i} transform={`translate(${f.x.toFixed(0)} ${f.y.toFixed(0)})`}>
              <g className="jg-pop" data-o={f.o.toFixed(3)}>
                <g transform={`rotate(${f.rot.toFixed(0)}) scale(${f.size.toFixed(2)})`}><Flower kind={f.kind} /></g>
              </g>
            </g>
          ))}
        </svg>
      </div>

      <div className="jg-card-wrap">
        <div className="garden-message jg-card">
          <span className="garden-tape" aria-hidden="true" />
          <span className="garden-eyebrow">a garden, just for you</span>
          <h2><Words text="In a garden full of flowers, you'd still be the first thing I notice." /></h2>
          <p><Words text="Red roses for how much you mean to me, pink ones for every smile, and lilies, because you make everything feel soft and calm." /></p>
        </div>
      </div>

      <div className="jg-front" aria-hidden="true">
        <CornerBouquet />
        <CornerBouquet flip />
      </div>

      <div className="jg-petals bloom-petals" aria-hidden="true">
        {petals.map((p, i) => (
          <i key={i} className={`bloom-petal p${p.hue}`} style={{ left: `${p.left}%`, width: p.size, height: p.size * 0.8, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s` }} />
        ))}
      </div>

      <div className="jg-motes" aria-hidden="true">
        {motes.map((m, i) => <i key={i} style={{ left: `${m.left}%`, top: `${m.top}%`, width: m.size, height: m.size, animationDelay: `${m.delay}s` }} />)}
      </div>
    </div>
  )
}
