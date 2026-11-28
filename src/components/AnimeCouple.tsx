import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { HEART_PATH, INK, RoseArt } from './flowers'

/* ============================================================================
   Anime-style couple on a bench, drawn in the site's flat ink style.
   CSS handles the always-on life (breathing, blinking, hair sway, legs).
   A GSAP timeline handles the acting: he turns to look at her and blushes,
   she opens her eyes and looks up at him, a heart pops, then they settle.
   Local coordinates: 0..240 x 0..200, bench seat at y≈150.
   ============================================================================ */

const SKIN = '#fde3d1'
const SKIN_SHADE = '#f4c7ad'
const HIS_HAIR = '#3a2a33'
const HER_HAIR = '#5c2a25'
const BLUSH = '#f28aa2'
const S = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

function Blush({ x, y, id }: { x: number; y: number; id?: string }) {
  return (
    <g className={id}>
      <ellipse cx={x + 3} cy={y - 1} rx="5" ry="2.6" fill={BLUSH} opacity=".45" />
      <path d={`M${x} ${y} l2 -3 M${x + 3} ${y} l2 -3 M${x + 6} ${y} l2 -3`} stroke="#e0607e" strokeWidth="1.1" strokeLinecap="round" />
    </g>
  )
}

function OpenEye({ cx, cy, iris, lashes = false }: { cx: number; cy: number; iris: string; lashes?: boolean }) {
  return (
    <g>
      <path d={`M${cx - 6} ${cy} Q ${cx} ${cy - 5} ${cx + 6} ${cy} Q ${cx} ${cy + 5} ${cx - 6} ${cy} Z`} fill="#fff" />
      <g className="iris">
        <ellipse cx={cx} cy={cy + 0.6} rx="3.1" ry="3.9" fill={iris} />
        <ellipse cx={cx} cy={cy + 1.2} rx="1.6" ry="2" fill="#1e1218" />
        <circle cx={cx + 1.2} cy={cy - 1} r="1.15" fill="#fff" />
        <circle cx={cx - 1} cy={cy + 2.4} r=".55" fill="#fff" />
      </g>
      <path d={`M${cx - 6.6} ${cy - 0.4} Q ${cx} ${cy - 6} ${cx + 6.6} ${cy - 0.8}`} fill="none" stroke={INK} strokeWidth="2.3" strokeLinecap="round" />
      {lashes && <path d={`M${cx + 6.4} ${cy - 0.8} l2.4 -1.6 M${cx - 6.4} ${cy - 0.4} l-2 -1.2`} stroke={INK} strokeWidth="1.3" strokeLinecap="round" />}
    </g>
  )
}

function ClosedEye({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <path d={`M${cx - 6} ${cy - 1} Q ${cx} ${cy + 4} ${cx + 6} ${cy - 1}`} fill="none" stroke={INK} strokeWidth="2.3" strokeLinecap="round" />
      <path d={`M${cx + 6} ${cy - 1} l2.2 -1.4 M${cx - 6} ${cy - 1} l-2 -1.2`} stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
    </g>
  )
}

export function AnimeCouple({ active, x = 0, y = 0, scale = 1, delay = 1.6 }: { active: boolean; x?: number; y?: number; scale?: number; delay?: number }) {
  const ref = useRef<SVGGElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root || !active) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.set('.ac-boy-head', { svgOrigin: '80 96' })
      gsap.set('.ac-girl-head', { svgOrigin: '136 98' })

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 2.6, delay, defaults: { ease: 'sine.inOut' } })
      tl.to('.ac-boy-head', { rotation: 6, duration: 0.9 })
        .to('.ac-boy-head .iris', { x: 1.6, duration: 0.5 }, '<0.2')
        .to('.ac-blush-boy', { opacity: 1, duration: 0.6 }, '<0.3')
        .to('.ac-girl-head', { rotation: 6, duration: 0.8 }, '+=0.15')
        .set('.ac-her-closed', { opacity: 0 }, '<0.35')
        .set('.ac-her-open', { opacity: 1 }, '<')
        .fromTo('.ac-her-open .iris', { x: 0 }, { x: -1.8, duration: 0.4 }, '<')
        .to('.ac-blush-girl', { opacity: 1, duration: 0.5 }, '<0.1')
        .set('.ac-her-smile', { opacity: 0 }, '<0.2')
        .set('.ac-her-smile-big', { opacity: 1 }, '<')
        .fromTo('.ac-pop', { opacity: 0, scale: 0.2, y: 0, svgOrigin: '110 40' }, { opacity: 1, scale: 1.25, y: -10, duration: 0.45, ease: 'back.out(3)' }, '<0.1')
        .to('.ac-pop', { y: -34, opacity: 0, scale: 1, duration: 1.3, ease: 'power1.in' }, '+=0.5')
        .to('.ac-girl-head', { rotation: 0, duration: 0.9 }, '-=0.4')
        .set('.ac-her-open', { opacity: 0 }, '<0.4')
        .set('.ac-her-closed', { opacity: 1 }, '<')
        .set('.ac-her-smile-big', { opacity: 0 }, '<')
        .set('.ac-her-smile', { opacity: 1 }, '<')
        .to('.ac-boy-head', { rotation: 0, duration: 1 }, '<0.2')
        .to('.ac-boy-head .iris', { x: 0, duration: 0.5 }, '<')
        .to('.ac-blush-boy, .ac-blush-girl', { opacity: 0.35, duration: 0.8 }, '<')
    }, root)
    return () => ctx.revert()
  }, [active, delay])

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g ref={ref} className="anime-couple">
        <ellipse cx="120" cy="198" rx="104" ry="7" fill="#2d5c38" opacity=".35" />

        {/* bench back */}
        <g {...S}>
          <rect x="34" y="78" width="8" height="74" rx="2" fill="#8a5232" />
          <rect x="198" y="78" width="8" height="74" rx="2" fill="#8a5232" />
          <rect x="24" y="74" width="192" height="13" rx="5" fill="#c98a55" />
          <rect x="24" y="96" width="192" height="11" rx="5" fill="#b97a48" />
        </g>

        {/* her hair, behind everything else of hers */}
        <g className="ac-her-hair-back">
          <path d="M112 62 C 108 40 122 30 138 30 C 154 30 166 42 162 64 C 164 90 168 118 161 140 C 158 147 151 147 149 140 L 147 122 L 127 122 L 125 140 C 122 147 114 147 112 140 C 106 116 110 88 112 62 Z" fill={HER_HAIR} {...S} />
          <path d="M120 100 C 118 116 119 128 121 138 M154 100 C 157 116 156 128 154 138" fill="none" stroke="#7a3a31" strokeWidth="1.4" />
        </g>

        {/* torsos (breathe) */}
        <g className="ac-breathe-boy">
          <rect x="74" y="86" width="12" height="18" fill={SKIN_SHADE} {...S} />
          <path d="M56 152 C 54 128 56 112 64 104 C 70 100 90 100 96 104 C 104 112 106 128 104 152 Z" fill="#8fb4df" {...S} />
          <path d="M71 103 L80 115 L89 103" fill="#fff" {...S} />
          <path d="M80 115 L80 150" stroke={INK} strokeWidth="1.2" opacity=".5" />
        </g>
        <g className="ac-breathe-girl">
          <rect x="130" y="88" width="12" height="18" fill={SKIN_SHADE} {...S} />
          <path d="M117 152 C 115 130 117 114 124 107 C 129 103 143 103 148 107 C 155 114 157 130 155 152 Z" fill="#9e2a44" {...S} />
          <path d="M128 106 L136 121 L144 106" fill={SKIN} {...S} />
          <path d="M136 121 L150 136" stroke="#6e1b30" strokeWidth="1.4" />
        </g>

        {/* his head */}
        <g transform="rotate(3 80 96)"><g className="ac-boy-head">
          <circle cx="58.5" cy="68" r="4.5" fill={SKIN_SHADE} {...S} />
          <circle cx="101.5" cy="68" r="4.5" fill={SKIN_SHADE} {...S} />
          <path d="M58 62 C 58 44 68 34 80 34 C 92 34 102 44 102 62 C 102 76 94 88 80 92 C 66 88 58 76 58 62 Z" fill={SKIN} {...S} />
          <path d="M54 60 C 50 36 64 24 82 25 C 100 26 110 40 106 62 L 102 56 C 100 46 96 42 92 40 C 88 46 80 48 72 46 C 74 50 70 54 66 56 C 64 50 62 46 60 50 C 58 54 57 58 54 60 Z" fill={HIS_HAIR} {...S} />
          <path d="M59 51 L 63 61 L 67 49 L 72 59 L 77 47 L 83 58 L 87 47 L 92 57 L 96 49 L 101 59 C 103 44 95 31 80 31 C 66 31 57 40 59 51 Z" fill={HIS_HAIR} {...S} />
          <path d="M68 37 Q 80 32 92 37" fill="none" stroke="#6b5560" strokeWidth="2" strokeLinecap="round" />
          <path d="M65 60.5 Q 70.5 58 76 60 M84 60 Q 89.5 58 95 60.5" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          <g className="ac-blink-boy">
            <OpenEye cx={70.5} cy={68} iris="#4b2f3a" />
            <OpenEye cx={89.5} cy={68} iris="#4b2f3a" />
          </g>
          <path d="M80.5 72.5 L 79.4 75.5" stroke={INK} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M76.5 80 Q 80 82.6 83.5 80" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
          <Blush x={61} y={77} id="ac-blush-boy" />
          <Blush x={88} y={77} id="ac-blush-boy" />
        </g></g>

        {/* her head */}
        <g transform="rotate(-15 136 98)"><g className="ac-girl-head">
          <path d="M115 62 C 115 45 124 36 136 36 C 148 36 157 45 157 62 C 157 76 150 87 136 91 C 122 87 115 76 115 62 Z" fill={SKIN} {...S} />
          <path d="M114 60 C 112 38 126 28 140 29 C 154 30 162 42 158 62 C 156 54 152 48 146 44 C 144 52 136 56 126 56 C 130 52 131 48 130 46 C 126 50 120 54 114 60 Z" fill={HER_HAIR} {...S} />
          <path d="M115 58 C 111 72 112 86 118 96 C 117 82 118 70 121 62 Z" fill={HER_HAIR} {...S} />
          <path d="M157 58 C 161 72 160 86 154 96 C 155 82 154 70 151 62 Z" fill={HER_HAIR} {...S} />
          <path d="M124 36 Q 138 31 150 37" fill="none" stroke="#8a4a3e" strokeWidth="2" strokeLinecap="round" />
          <g transform="translate(152 41) scale(.13)"><RoseArt tone="red" /></g>
          <path d="M121 61 Q 126.5 59 131 60.5 M141 60.5 Q 145.5 59 151 61" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
          <g className="ac-her-closed">
            <ClosedEye cx={126.5} cy={68} />
            <ClosedEye cx={145.5} cy={68} />
          </g>
          <g className="ac-her-open">
            <OpenEye cx={126.5} cy={68} iris="#6b3a2e" lashes />
            <OpenEye cx={145.5} cy={68} iris="#6b3a2e" lashes />
          </g>
          <path d="M136.5 73 L 135.6 75.6" stroke={INK} strokeWidth="1" strokeLinecap="round" />
          <path className="ac-her-smile" d="M133 80 Q 136 82.4 139 80" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
          <path className="ac-her-smile-big" d="M132.4 79.4 Q 136 84.5 139.6 79.4 Z" fill="#e0607e" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
          <Blush x={117} y={77} id="ac-blush-girl" />
          <Blush x={144} y={77} id="ac-blush-girl" />
        </g></g>

        {/* seat */}
        <g {...S}>
          <rect x="18" y="148" width="204" height="13" rx="5" fill="#d6955f" />
          <rect x="32" y="160" width="9" height="36" rx="2" fill="#8a5232" />
          <rect x="199" y="160" width="9" height="36" rx="2" fill="#8a5232" />
        </g>

        {/* laps */}
        <rect x="56" y="146" width="48" height="16" rx="7" fill="#3d4a6b" {...S} />
        <rect x="117" y="146" width="40" height="16" rx="7" fill="#5d7fb0" {...S} />

        {/* swinging legs */}
        <g className="ac-leg l1"><path d="M68 158 L68 184" stroke={INK} strokeWidth="13" strokeLinecap="round" /><path d="M68 158 L68 184" stroke="#3d4a6b" strokeWidth="10" strokeLinecap="round" /><path d="M60 186 C 60 181 76 181 77 188 C 77 191 60 191 60 186 Z" fill="#fff" {...S} /></g>
        <g className="ac-leg l2"><path d="M92 158 L92 184" stroke={INK} strokeWidth="13" strokeLinecap="round" /><path d="M92 158 L92 184" stroke="#3d4a6b" strokeWidth="10" strokeLinecap="round" /><path d="M84 186 C 84 181 100 181 101 188 C 101 191 84 191 84 186 Z" fill="#fff" {...S} /></g>
        <g className="ac-leg l3"><path d="M128 158 L128 182" stroke={INK} strokeWidth="11" strokeLinecap="round" /><path d="M128 158 L128 182" stroke="#5d7fb0" strokeWidth="8" strokeLinecap="round" /><path d="M121 184 C 121 180 135 180 136 186 C 136 188.5 121 188.5 121 184 Z" fill="#9e2a44" {...S} /></g>
        <g className="ac-leg l4"><path d="M146 158 L146 182" stroke={INK} strokeWidth="11" strokeLinecap="round" /><path d="M146 158 L146 182" stroke="#5d7fb0" strokeWidth="8" strokeLinecap="round" /><path d="M139 184 C 139 180 153 180 154 186 C 154 188.5 139 188.5 139 184 Z" fill="#9e2a44" {...S} /></g>

        {/* arms, holding hands in the middle */}
        <path d="M60 112 C 54 124 56 136 64 144" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
        <path d="M60 112 C 54 124 56 136 64 144" fill="none" stroke="#8fb4df" strokeWidth="8" strokeLinecap="round" />
        <circle cx="66" cy="146" r="5" fill={SKIN} {...S} />
        <path d="M151 112 C 157 124 155 136 148 144" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        <path d="M151 112 C 157 124 155 136 148 144" fill="none" stroke="#9e2a44" strokeWidth="7" strokeLinecap="round" />
        <circle cx="146" cy="146" r="4.6" fill={SKIN} {...S} />
        <path d="M99 112 C 105 122 108 132 109 140" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
        <path d="M99 112 C 105 122 108 132 109 140" fill="none" stroke="#8fb4df" strokeWidth="8" strokeLinecap="round" />
        <path d="M122 112 C 117 122 114 132 113 140" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
        <path d="M122 112 C 117 122 114 132 113 140" fill="none" stroke="#9e2a44" strokeWidth="7" strokeLinecap="round" />
        <circle cx="109" cy="143" r="5.2" fill={SKIN_SHADE} {...S} />
        <circle cx="114" cy="142" r="4.8" fill={SKIN} {...S} />

        {/* the heart that pops when their eyes meet */}
        <g className="ac-pop"><path d={HEART_PATH} transform="translate(110 40) scale(1.9)" fill="#e94e6b" stroke={INK} strokeWidth=".8" /></g>
      </g>
    </g>
  )
}
