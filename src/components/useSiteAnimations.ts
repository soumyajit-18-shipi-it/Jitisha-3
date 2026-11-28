import { useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

/* ============================================================================
   Scroll animations for the original website (everything after the intro).
   Only elements that had no entrance animation of their own are touched;
   framer-motion reveals that already exist are left alone so nothing is
   animated twice. Entrances play on the way down and reverse on the way up.
   Interactive pieces (envelopes, cards, the jigsaw) drop their transforms
   once they have arrived, so hover, drag and scratch behave exactly as before.
   ============================================================================ */

const EASE = 'power3.out'

export function useSiteAnimations(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el)
      const first = (sel: string) => q(sel)[0] as HTMLElement | undefined
      const enter = (trigger: Element | undefined, start = 'top 82%') => ({ trigger, start, toggleActions: 'play none none reverse' })

      /* ---- 1. From the flower quote straight into the main website ---- */
      const home = first('#home')
      if (home) {
        gsap.timeline({ scrollTrigger: { trigger: home, start: 'top bottom', end: 'top top', scrub: 0.8 } })
          .fromTo(q('.jr-exit'), { opacity: 0 }, { opacity: 1, ease: 'none' }, 0)
          .fromTo(q('.jg-layer'), { scale: 1, yPercent: 0 }, { scale: 1.06, yPercent: -8, ease: 'none' }, 0)
        gsap.timeline({ scrollTrigger: { trigger: home, start: 'top 92%', end: 'top 12%', scrub: 0.8 } })
          .fromTo(q('.hero-inner'), { opacity: 0, y: 110, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, ease: 'power2.out' }, 0)
          .fromTo(q('.hero-wash'), { opacity: 0.55 }, { opacity: 1, ease: 'none' }, 0)
          .fromTo(q('.hero-stamp'), { opacity: 0, rotate: -40 }, { opacity: 1, rotate: 0, ease: 'power2.out' }, 0.3)
      }

      /* ---- 2. Section headings: eyebrow, then the title letter by letter, then the line below ---- */
      q('.section-title, .games-title').forEach(t => {
        const h2 = t.querySelector('h2')
        if (!h2) return
        const split = SplitText.create(h2, { type: 'words,chars' })
        const eyebrow = t.querySelector(':scope > span')
        const copy = t.querySelector(':scope > p')
        const tl = gsap.timeline({ scrollTrigger: enter(t, 'top 86%') })
        if (eyebrow) tl.from(eyebrow, { opacity: 0, y: 14, duration: 0.5, ease: 'power2.out' })
        tl.from(split.chars, { opacity: 0, yPercent: 70, rotate: 8, duration: 0.55, ease: 'back.out(1.7)', stagger: 0.022 }, eyebrow ? '-=0.25' : 0)
        if (copy) tl.from(copy, { opacity: 0, y: 16, duration: 0.7, ease: 'power2.out' }, '-=0.35')
      })

      /* ---- 3. The letter: photo unveils, paragraphs follow, the signature writes itself ---- */
      const paper = first('.paper-letter')
      if (paper) {
        gsap.timeline({ scrollTrigger: enter(paper, 'top 72%') })
          .fromTo(q('.letter-image img'), { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.14 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.3, ease: EASE }, 0.1)
          .from(q('.letter-image span'), { opacity: 0, y: 10, duration: 0.6 }, 0.9)
          .from(q('.letter-copy > p'), { opacity: 0, y: 18, duration: 0.7, stagger: 0.14, ease: 'power2.out' }, 0.5)
          .fromTo(q('.letter-copy .signature'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power2.inOut' }, '-=0.2')
      }

      /* ---- 4. Her little world: the flower photos ---- */
      const flowers = first('.flowers')
      if (flowers) {
        gsap.timeline({ scrollTrigger: enter(flowers, 'top 78%') })
          .from(q('.flowers-copy > *'), { opacity: 0, x: -30, duration: 0.8, stagger: 0.15, ease: EASE })
          .from(q('.flower-photos figure'), { opacity: 0, y: 50, scale: 0.9, duration: 0.8, stagger: 0.12, ease: EASE, clearProps: 'transform' }, 0.2)
      }

      /* ---- 5. Gallery: the ribbon is drawn across and the handwritten notes settle ---- */
      const gallery = first('.gallery-stage')
      if (gallery) {
        gsap.timeline({ scrollTrigger: enter(gallery, 'top 80%') })
          .from(q('.gallery-ribbon'), { scaleX: 0, transformOrigin: '0% 50%', duration: 1.4, ease: 'power2.inOut' })
          .from(q('.gallery-note'), { opacity: 0, y: 16, rotate: (i: number) => (i ? 5 : -5), duration: 0.7, stagger: 0.2, ease: EASE }, 0.3)
      }

      // decorative petals drift at their own pace (parallax)
      q('.hero .petals, .gallery-petals').forEach(p => {
        gsap.fromTo(p, { y: 60 }, { y: -60, ease: 'none', scrollTrigger: { trigger: p.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })

      /* ---- 6. Games: the jigsaw console rises in (the scratch cards already have their own entrance) ---- */
      const console_ = first('.puzzle-console')
      if (console_) {
        gsap.from(console_, { opacity: 0, y: 50, scale: 0.97, duration: 0.9, ease: EASE, clearProps: 'transform', scrollTrigger: enter(console_, 'top 85%') })
      }

      /* ---- 7. Music: the record rolls in, the track details follow ---- */
      const player = first('.music-player')
      if (player) {
        gsap.timeline({ scrollTrigger: enter(player, 'top 80%') })
          .from(player, { opacity: 0, y: 50, scale: 0.96, duration: 0.9, ease: EASE, clearProps: 'transform' })
          .from(q('.music-player .record'), { opacity: 0, x: -60, rotate: -220, duration: 1.3, ease: EASE, clearProps: 'transform' }, 0.15)
          .from(q('.music-player .track-info > *'), { opacity: 0, y: 14, duration: 0.5, stagger: 0.08, ease: 'power2.out' }, 0.4)
          .from(q('.music-player .play-button'), { scale: 0, duration: 0.6, ease: 'back.out(2.2)', clearProps: 'transform' }, 0.75)
      }

      /* ---- 9. Little surprises: envelopes, the jar of reasons, the hug and the gift ---- */
      const grid = first('.letter-grid')
      if (grid) {
        gsap.from(q('.letter-grid .envelope'), {
          opacity: 0,
          y: 46,
          rotate: (i: number) => (i % 2 ? 5 : -5),
          duration: 0.8,
          ease: 'back.out(1.5)',
          stagger: 0.12,
          clearProps: 'transform',
          scrollTrigger: enter(grid, 'top 82%'),
        })
      }
      q('.love-jar-card, .hug-container, .gift-card').forEach(card => {
        gsap.from(card, { opacity: 0, y: 46, scale: 0.97, duration: 0.9, ease: EASE, clearProps: 'transform', scrollTrigger: enter(card, 'top 85%') })
      })

      /* ---- 10. The ending: the last line arrives letter by letter, then the signature ---- */
      const finalH2 = first('.final-copy h2')
      if (finalH2) {
        const split = SplitText.create(finalH2, { type: 'words,chars' })
        gsap.timeline({ scrollTrigger: enter(finalH2, 'top 85%') })
          .from(split.chars, { opacity: 0, y: 18, filter: 'blur(6px)', duration: 0.6, ease: 'power2.out', stagger: 0.025 }, 0.3)
          .fromTo(q('.final-copy .signature'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power2.inOut' }, '-=0.3')
      }
      q('.final-overlay').forEach(o => {
        gsap.fromTo(o, { opacity: 0.6 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: o.parentElement, start: 'top bottom', end: 'top top', scrub: true } })
      })
    }, el)

    // Lazy images change section heights as they arrive: re-measure the triggers (debounced).
    let timer = 0
    const onLoad = (e: Event) => {
      if ((e.target as HTMLElement).tagName !== 'IMG') return
      window.clearTimeout(timer)
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 400)
    }
    document.addEventListener('load', onLoad, true)

    return () => {
      document.removeEventListener('load', onLoad, true)
      window.clearTimeout(timer)
      ctx.revert()
    }
  }, [root])
}
