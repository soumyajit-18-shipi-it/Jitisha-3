import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { BloomScene } from './FlowerBloom'
import { LIMBS, TRUNK_LIMB, TreeScene, treeFrame } from './LoveTreeScene'
import { GardenScene } from './FloralGarden'

gsap.registerPlugin(ScrollTrigger)

/* ============================================================================
   The scroll-driven intro: one pinned, full-screen stage that plays like a
   short animated film the reader controls by scrolling (forwards & back).

     0 ── flowers part ── T ── tree grows ── H ── hearts form the crown ── C
     C ── couple on the bench ── G ── garden rises & blooms ── E
     ── then the pin releases and the original website begins at #home.

   Units are arbitrary; the whole timeline is spread across SCROLL_SCREENS
   viewport heights of scrolling.
   ============================================================================ */

const T = 1.8
const H = T + 4.0
const HEARTS_SPAN = 3.4
const C = H + HEARTS_SPAN + 0.4
const G = C + 2.4
const E = G + 8.4
const SCROLL_SCREENS = 6.2

function useViewport() {
  const [vp, setVp] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  useEffect(() => {
    // Only react to width changes, so mobile address-bar show/hide doesn't rebuild the scene.
    const onResize = () => setVp(cur => (Math.abs(cur.w - window.innerWidth) > 40 ? { w: window.innerWidth, h: window.innerHeight } : cur))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return vp
}

const num = (t: Element, key: string) => Number((t as HTMLElement).dataset[key] ?? 0)

export function scrollToJourneyPoint(point: 'tree' | 'garden') {
  const st = ScrollTrigger.getById('journey')
  if (!st) return false
  const at = point === 'tree' ? (C + 1.6) / st.animation!.duration() : (G + 7) / st.animation!.duration()
  window.scrollTo({ top: st.start + (st.end - st.start) * at, behavior: 'smooth' })
  return true
}

export function LoveJourney({ bloomed }: { bloomed: boolean }) {
  const root = useRef<HTMLElement>(null)
  const vp = useViewport()
  const [coupleOn, setCoupleOn] = useState(false)

  /* The flower burst. It is driven by GSAP rather than CSS keyframes on purpose: ScrollTrigger
     briefly lifts the pinned stage out of the page whenever it re-measures (a photo finishing
     loading, a resize), and browsers restart CSS animations on anything that is re-inserted,
     which made the burst play a second time. GSAP writes each flower's state directly, so the
     burst plays exactly once and then stays open, whatever happens to the DOM around it. */
  useEffect(() => {
    const el = root.current
    if (!el || !bloomed) return
    el.classList.add('bloomed')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = gsap.context(() => {
      const flowers = gsap.utils.toArray<HTMLElement>('.bloom-flower')
      const open = (f: HTMLElement) => ({ xPercent: -50, yPercent: -50, rotation: num(f, 'r'), scale: 1, opacity: 1 })
      if (reduce) {
        flowers.forEach(f => gsap.set(f, open(f)))
        gsap.set('.jb-cue, .jr-skip', { opacity: 1 })
        return
      }
      const tl = gsap.timeline()
      tl.fromTo('.jb-flash', { xPercent: -50, yPercent: -50, scale: 0, opacity: 1 }, { scale: 70, opacity: 0, duration: 1.3, ease: 'power2.out' }, 0)
      flowers.forEach(f => {
        tl.fromTo(f, { xPercent: -50, yPercent: -50, rotation: num(f, 'r') - 120, scale: 0, opacity: 0 }, { ...open(f), duration: 1.1, ease: 'back.out(1.5)' }, num(f, 'd'))
      })
      tl.fromTo('.jb-cue', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 2.6)
      tl.fromTo('.jr-skip', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 2.8)
    }, el)
    return () => ctx.revert()
  }, [bloomed])

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let coupleShown = false
    // size of one drawing unit on screen, so layer-level moves match the drawing
    const unit = treeFrame(vp.w, vp.h).scale
    // scenes that are off screen are taken out of rendering entirely (added back after the build,
    // because GSAP measures transform origins while building)
    el.classList.remove('garden-off', 'tree-off', 'bloom-gone')

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el)

      const tl: gsap.core.Timeline = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: () => {
          const t = tl.time()
          el.classList.toggle('bloom-gone', t > T + 0.2)
          el.classList.toggle('garden-off', t < G - 0.05)
          el.classList.toggle('tree-off', t > G + 2.3)
          el.classList.toggle('tree-grown', t > H + HEARTS_SPAN * 0.7 && t < G + 2.4)
          el.classList.toggle('garden-live', t > G + 2)
          if (!coupleShown && t > C) {
            coupleShown = true
            setCoupleOn(true)
          }
        },
        scrollTrigger: {
          id: 'journey',
          trigger: el,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * SCROLL_SCREENS)}`,
          pin: true,
          scrub: reduce ? true : 1.1,
          anticipatePin: 1,
          onLeave: () => el.classList.add('jr-off'),
          onEnterBack: () => el.classList.remove('jr-off'),
        },
      })

      /* ---------- Scene 1 → 2: the flower curtain parts ---------- */
      tl.fromTo(
        q('.jb-pos'),
        { x: 0, y: 0, rotation: 0, scale: 1 },
        {
          x: (_i: number, t: Element) => num(t, 'dx'),
          y: (_i: number, t: Element) => num(t, 'dy'),
          rotation: (_i: number, t: Element) => num(t, 'spin'),
          scale: 1.3,
          duration: 1.3,
          ease: 'power2.in',
          stagger: ((_i: number, t: Element) => num(t, 'dist') * 0.45) as unknown as number,
        },
        0,
      )
      tl.fromTo(q('.jb-card-wrap'), { y: 0, autoAlpha: 1 }, { y: -90, autoAlpha: 0, duration: 0.8, ease: 'power1.in' }, 0)
      tl.fromTo(q('.jb-sparkles, .jb-petals'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.8 }, 0.2)
      tl.fromTo(q('.jb-bg'), { opacity: 1 }, { opacity: 0, duration: 1.1 }, 0.35)
      tl.set(q('.jr-bloom'), { autoAlpha: 0 }, T + 0.2)

      /* ---------- Scene 2: the love tree ---------- */
      tl.fromTo(q('.jt-stars, .jt-moon'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 0.5)
      tl.fromTo(q('.jt-moon'), { y: 50 }, { y: 0, duration: 3, ease: 'power1.out' }, 0.5)
      if (!reduce) tl.fromTo(q('.jt-camera'), { scale: 1.42 }, { scale: 1, duration: 6.4, ease: 'power1.inOut' }, 0.6)
      tl.fromTo(q('.jt-patch'), { scale: 0.4, autoAlpha: 0, transformOrigin: '50% 50%' }, { scale: 1, autoAlpha: 1, duration: 0.8, ease: 'back.out(1.6)' }, 0.9)
      tl.fromTo(q('.jt-title'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1 }, T + 0.4)
      tl.fromTo(q('.jt-horizon'), { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'sine.out' }, 0.6)
      // trunk rises, main limbs extend, secondary branches spread, twigs reach the edges
      tl.fromTo(q('.jt-mtrunk'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: TRUNK_LIMB.dur, ease: 'sine.inOut' }, T + TRUNK_LIMB.delay)
      LIMBS.forEach((b, i) => {
        tl.fromTo(q(`.jt-branch[data-i="${i}"]`), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: b.dur, ease: 'sine.out' }, T + b.delay)
      })
      tl.fromTo(q('.jt-l-hills, .jt-l-front'), { y: 170 * unit }, { y: 0, duration: 2.6, ease: 'power2.out' }, T + 0.8)
      // the starting patch melts into the ground once the hills have risen around it
      tl.to(q('.jt-patch'), { autoAlpha: 0, duration: 0.7 }, T + 1.5)
      tl.fromTo(q('.jt-carved'), { opacity: 0 }, { opacity: 1, duration: 0.6 }, T + 2.6)
      tl.fromTo(q('.jt-sign'), { scale: 0, transformOrigin: '50% 100%' }, { scale: 1, duration: 0.6, ease: 'back.out(1.8)' }, T + 3.2)
      tl.fromTo(
        q('.jt-rose'),
        { scale: 0, autoAlpha: 0, transformOrigin: '50% 100%' },
        { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(1.8)', stagger: ((_i: number, t: Element) => num(t, 'u') * 2.2) as unknown as number },
        T + 3.4,
      )

      // hundreds of tiny hearts sprout along the branches and settle into one giant heart
      tl.fromTo(
        q('.jt-leaf'),
        { scale: 0, autoAlpha: 0, transformOrigin: '50% 50%' },
        { scale: 1, autoAlpha: 1, duration: 0.9, ease: 'back.out(1.4)', stagger: ((_i: number, t: Element) => num(t, 'u') * HEARTS_SPAN) as unknown as number },
        H,
      )
      tl.fromTo(q('.jt-glow'), { opacity: 0 }, { opacity: 1, duration: HEARTS_SPAN }, H)
      tl.fromTo(q('.jt-crown-fill'), { opacity: 0 }, { opacity: 0.92, duration: HEARTS_SPAN * 0.85, ease: 'power1.in' }, H + 0.5)
      tl.fromTo(q('.jt-fireflies'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, H + 1)

      tl.fromTo(q('.jt-couple'), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out' }, C)
      const aspect = vp.w / vp.h
      tl.to(q('.jt-title'), { autoAlpha: 0, y: -16, duration: 0.6 }, aspect >= 1.5 || aspect < 0.9 ? C - 0.2 : H + 1.2)
      tl.fromTo(q('.jt-caption'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7 }, C + 0.5)
      tl.fromTo(q('.jt-cue'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, C + 1.2)
      tl.to(q('.jt-cue'), { autoAlpha: 0, duration: 0.4 }, G)

      /* ---------- Scene 2 → 3: look down from the tree into the garden ---------- */
      tl.fromTo(q('.jg-layer'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, G)
      if (!reduce) tl.to(q('.jt-layer'), { yPercent: -55, duration: 2.4, ease: 'power1.in' }, G)
      tl.to(q('.jt-layer'), { autoAlpha: 0, duration: 1.3, ease: 'power1.in' }, G + 0.7)
      tl.fromTo(q('.jg-sky'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.8 }, G + 0.4)
      tl.fromTo(q('.jg-sun'), { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 2.6, ease: 'power1.out' }, G + 1.6)

      /* ---------- Scene 3: the garden grows up from the bottom of the screen ---------- */
      tl.fromTo(q('.jg-back'), { yPercent: 75 }, { yPercent: 0, duration: 2.4, ease: 'power2.out' }, G + 0.7)
      tl.fromTo(q('.jg-mid'), { yPercent: 95 }, { yPercent: 0, duration: 2.6, ease: 'power2.out' }, G + 1.1)
      tl.fromTo(q('.jg-front'), { yPercent: 60 }, { yPercent: 0, duration: 2.4, ease: 'power2.out' }, G + 2.2)
      tl.fromTo(q('.jg-bud'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, stagger: 0.03 }, G + 1.8)

      q('.jg-plant').forEach(plant => {
        const o = num(plant, 'o')
        const at = G + (plant.closest('.jg-front') ? 2.8 : 2) + o * 2.2
        const kids = gsap.utils.selector(plant)
        tl.fromTo(kids('.jg-stem'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power1.out' }, at)
        tl.fromTo(kids('.jg-leaf'), { scale: 0, transformOrigin: '0% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(2)' }, at + 0.5)
        tl.fromTo(kids('.jg-head'), { scale: 0, rotation: -100, transformOrigin: '50% 50%' }, { scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.7)' }, at + 0.9)
      })
      tl.fromTo(
        q('.jg-pop'),
        { scale: 0, rotation: -90, transformOrigin: '50% 50%' },
        { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.6)', stagger: ((_i: number, t: Element) => num(t, 'o') * 1.8) as unknown as number },
        G + 2.4,
      )
      tl.fromTo(q('.jg-petals, .jg-motes'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, G + 3)

      tl.fromTo(q('.jg-card'), { autoAlpha: 0, y: 40, rotation: -4 }, { autoAlpha: 1, y: 0, rotation: -1, duration: 1, ease: 'power2.out' }, G + 3.6)
      tl.fromTo(q('.jg-word'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.07, ease: 'power1.out' }, G + 4.1)

      // gentle parallax: each layer drifts at its own speed while she reads
      if (!reduce) {
        const span = E - (G + 4.6)
        tl.to(q('.jg-back'), { yPercent: -2, duration: span }, G + 4.6)
        tl.to(q('.jg-mid'), { yPercent: -5, duration: span }, G + 4.6)
        tl.to(q('.jg-front'), { yPercent: -6, duration: span }, G + 4.6)
        tl.to(q('.jg-card-wrap'), { y: -36, duration: span }, G + 4.6)
      }

      /* ---------- the flower quote gets a moment; the main website follows directly ---------- */
      tl.to(q('.jr-skip-wrap'), { autoAlpha: 0, duration: 0.4 }, E - 0.6)
      tl.to({}, { duration: 0.01 }, E)
    }, el)

    el.classList.add('garden-off')
    return () => {
      ctx.revert()
      el.classList.remove('garden-off', 'tree-off', 'bloom-gone')
    }
  }, [vp.w, vp.h])

  const skip = () => {
    const home = document.getElementById('home')
    if (home) window.scrollTo({ top: home.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' })
  }

  return (
    <div className="journey-wrap">
      <section ref={root} id="journey" className="journey" aria-label="An animated love story: flowers, a tree of hearts and a garden">
        <div className="jr-sky" aria-hidden="true" />
        <TreeScene vw={vp.w} vh={vp.h} coupleOn={coupleOn} />
        <GardenScene />
        <BloomScene bloomed={bloomed} vw={vp.w} vh={vp.h} />


        {/* darkens as the main website rises in (driven by useSiteAnimations) */}
        <div className="jr-exit" aria-hidden="true" />

        <div className="jr-skip-wrap">
          <button type="button" className="jr-skip" onClick={skip}>skip to our story ↓</button>
        </div>
      </section>
    </div>
  )
}
