import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ============================================================================
// LAUNCH CONTROLS: Change the angle and position easily here
// ============================================================================
// 48 = standard diagonal (from lower-left to upper-right)
// Lower (e.g. 35) = steeper / more upright
// Higher (e.g. 58) = flatter / more horizontal
// 0 = straight vertical upwards
// Negative (e.g. -45) = from lower-right to upper-left
const LAUNCH_ANGLE = 45


interface CupidHeartArrowLoaderProps {
  /** fired the moment the arrow is fully inside: the page behind blooms into flowers */
  onBloom?: () => void
  onComplete?: () => void
}

export function CupidHeartArrowLoader({ onBloom, onComplete }: CupidHeartArrowLoaderProps) {
  // Stages: 1 heart appears, 2 bow ready, 3 drawn back, 4 arrow hits & sticks,
  // 5 arrow sinks inside the heart (glow, pulse, little hearts), 7 exiting while
  // the roses & lilies bloom on the page underneath (the first scroll scene)
  type Stage = 1 | 2 | 3 | 4 | 5 | 7
  const [stage, setStage] = useState<Stage>(1)
  const [isInteractive, setIsInteractive] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mq.matches)

    // Scrolling is locked by App until the flowers have finished bursting out of the heart.

    let isMounted = true

    // Preload critical hero photo in background
    const heroImg = new Image()
    heroImg.src = '/photos/hero-photo.png'

    // Sequence timing:
    // Stage 1 (0ms - 1000ms): Heart appears & draws
    // Stage 2 (1000ms+): Diagonal Cupid bow & arrow reveal, interaction enabled
    const timerStage2 = setTimeout(() => {
      if (!isMounted) return
      setStage(2)
      setIsInteractive(true)
    }, mq.matches ? 300 : 1050)

    return () => {
      isMounted = false
      clearTimeout(timerStage2)
    }
  }, [])

  // Handle User Interaction: Tap/Click the arrow or bow
  const handleShootArrow = () => {
    if (!isInteractive || stage >= 3) return
    setIsInteractive(false)

    const fast = prefersReducedMotion
    const at = (ms: number, fn: () => void) => setTimeout(fn, fast ? Math.min(ms, 300) : ms)

    // 1. Pull the bowstring back, 2. release: the arrow strikes and sticks,
    // 3. it slowly sinks all the way inside the heart, 4. flowers bloom out of it.
    setStage(3)
    at(280, () => {
      setStage(4)
      at(750, () => {
        setStage(5)
        at(1500, () => {
          onBloom?.()
          finishAndDismiss()
        })
      })
    })
  }

  const finishAndDismiss = () => {
    setStage(current => {
      if (current === 7) return current
      setTimeout(() => onComplete?.(), 700)
      return 7
    })
  }

  // Heart SVG path centered at (160, 110)
  const heartPath =
    'M 160, 155 C 160, 155 105, 122 105, 90 C 105, 68 122, 55 140, 55 C 150, 55 158, 61 160, 61 C 162, 61 170, 55 180, 55 C 198, 55 215, 68 215, 90 C 215, 122 160, 155 160, 155 Z'

  return (
    <AnimatePresence>
      {stage !== 7 && (
        <motion.div
          key="cupid-loader-overlay"
          className="cupid-loader-overlay"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: prefersReducedMotion ? 1 : 1.12,
            transition: { duration: 0.7, ease: [0.4, 0, 0.2, 1] },
          }}
          role="status"
          aria-live="polite"
          aria-label="Cupid love intro loader"
        >
          {/* Ambient Warm Blush Vignette Glow */}
          <div className="cupid-ambient-glow" aria-hidden="true" />

          {/* Floating Miniature Background Hearts */}
          {!prefersReducedMotion && (
            <div className="cupid-floating-particles" aria-hidden="true">
              <span className="cupid-bg-heart h1">♡</span>
              <span className="cupid-bg-heart h2">🌸</span>
              <span className="cupid-bg-heart h3">♡</span>
              <span className="cupid-bg-heart h4">✦</span>
            </div>
          )}

          <div className="cupid-content-card">
            {/* Upper Heading Text */}
            <div className="cupid-text-zone">
              <AnimatePresence mode="wait">
                {stage === 1 && (
                  <motion.div
                    key="stage-1-text"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    <span className="cupid-eyebrow">A little romantic world...</span>
                    <h2 className="cupid-title">Some things are worth falling for...</h2>
                  </motion.div>
                )}

                {stage === 2 && (
                  <motion.div
                    key="stage-2-text"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                  >
                    <span className="cupid-eyebrow">A question for your heart ♡</span>
                    <h2 className="cupid-title">Ready to fall in love?</h2>
                  </motion.div>
                )}

                {stage >= 3 && stage < 5 && (
                  <motion.div
                    key="stage-3-text"
                    initial={{ opacity: 0, scale: 0.94, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="cupid-eyebrow hit-pulse">✦ Direct hit! ✦</span>
                    <h2 className="cupid-title cupid-title-loved">You've got my heart. ♡</h2>
                  </motion.div>
                )}

                {stage >= 5 && (
                  <motion.div
                    key="stage-5-text"
                    initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="cupid-eyebrow hit-pulse">✦ right inside ✦</span>
                    <h2 className="cupid-title cupid-title-loved">And it's staying there forever. ♡</h2>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Cupid Stage SVG Canvas */}
            <div className="cupid-stage-wrap">
              <svg
                viewBox="0 0 320 340"
                width="300"
                height="320"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="cupid-svg"
              >
                <defs>
                  {/* Soft Blush-to-Rose Fluid Fill Gradient */}
                  <linearGradient id="cupidHeartGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#e94e6b" />
                    <stop offset="100%" stopColor="#e94e6b" />
                  </linearGradient>

                  {/* Elegant Cupid Bow Limb Gradient */}
                  <linearGradient id="bowLimbGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#d98297" />
                    <stop offset="30%" stopColor="#b53355" />
                    <stop offset="50%" stopColor="#e0758e" />
                    <stop offset="70%" stopColor="#b53355" />
                    <stop offset="100%" stopColor="#d98297" />
                  </linearGradient>

                  {/* Sharp Triangular Arrowhead Gradient */}
                  <linearGradient id="arrowheadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#eb5b7d" />
                    <stop offset="100%" stopColor="#a31a38" />
                  </linearGradient>

                  {/* Arrow Feather Gradient */}
                  <linearGradient id="featherGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffd8e2" />
                    <stop offset="100%" stopColor="#e26a87" />
                  </linearGradient>

                  {/* Clip used while the arrow sinks: anything past the heart's centre line disappears */}
                  <clipPath id="arrowSinkClip" clipPathUnits="userSpaceOnUse">
                    <rect x="-90" y="-24" width="180" height="520" />
                  </clipPath>

                  <radialGradient id="cupidHaloGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ffd6e0" stopOpacity="0.95" />
                    <stop offset="45%" stopColor="#f7a1b6" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#f7a1b6" stopOpacity="0" />
                  </radialGradient>

                  <radialGradient id="cupidHeartLight" cx="45%" cy="40%" r="60%">
                    <stop offset="0%" stopColor="#fff6f8" stopOpacity="0.95" />
                    <stop offset="60%" stopColor="#ffb3c4" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#ff8fab" stopOpacity="0" />
                  </radialGradient>

                  {/* Drop Shadow Filter */}
                  <filter id="cupidSoftShadow" x="-25%" y="-20%" width="150%" height="145%">
                    <feDropShadow dx="4" dy="5" stdDeviation="0" floodColor="#3b1d2a" floodOpacity="0.16" />
                  </filter>
                </defs>

                {/* Soft halo that blooms behind the heart as the arrow sinks in */}
                {stage >= 5 && (
                  <motion.circle
                    cx="160"
                    cy="108"
                    r="70"
                    fill="url(#cupidHaloGrad)"
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: [0, 1, 0.8], scale: [0.4, 1.6, 1.35] }}
                    transition={{ duration: 1.3, ease: 'easeOut' }}
                    style={{ transformOrigin: '160px 108px' }}
                  />
                )}

                {/* Cupid arrow, drawn behind the heart so it can go inside it */}
                <g transform={`translate(160, 110) rotate(${LAUNCH_ANGLE})`}>
                  <g clipPath={stage >= 4 ? 'url(#arrowSinkClip)' : undefined}>
                  {/* Complete Illustrated Cupid Arrow */}
                  {/* Drawn BEHIND the heart and clipped, so the tip disappears inside it on impact */}
                  <motion.g
                    className="cupid-arrow-group"
                    initial={{ opacity: 0 }}
                    animate={
                      stage === 1
                        ? { opacity: 0 }
                        : stage === 2
                          ? {
                            opacity: 1,
                            y: [0, -4, 0],
                            transition: {
                              y: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
                              opacity: { duration: 0.4 },
                            },
                          }
                          : stage === 3
                            ? {
                              opacity: 1,
                              y: 30, // Pulled back with bowstring
                              transition: { duration: 0.22, ease: 'easeOut' },
                            }
                            : stage === 4
                              ? {
                                // SHOT! The tip buries itself in the heart and the shaft quivers
                                opacity: 1,
                                y: [30, -94, -86, -92, -88, -90],
                                transition: { duration: 0.6, times: [0, 0.38, 0.55, 0.7, 0.85, 1], ease: 'easeOut' },
                              }
                              : {
                                // Stage 5+: the whole arrow slides in and vanishes inside the heart
                                opacity: 1,
                                y: -220,
                                transition: { duration: 1.05, ease: [0.55, 0, 0.3, 1] },
                              }
                    }
                    onClick={handleShootArrow}
                    style={{ cursor: isInteractive ? 'pointer' : 'default', transformOrigin: '0px 185px' }}
                  >
                    {/* Generous touch target for mobile */}
                    <rect x="-24" y="65" width="48" height="135" fill="transparent" />

                    {/* Arrow Shaft Shadow / Base Line */}
                    <line
                      x1="0"
                      y1="87"
                      x2="0"
                      y2="184"
                      stroke="#7a1a32"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />

                    {/* Main Slender Arrow Shaft */}
                    <line
                      x1="0"
                      y1="87"
                      x2="0"
                      y2="183"
                      stroke="#d65171"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />

                    {/* Delicate Highlight Along Shaft */}
                    <line
                      x1="-0.6"
                      y1="90"
                      x2="-0.6"
                      y2="178"
                      stroke="#ffe5ec"
                      strokeWidth="0.8"
                      strokeLinecap="round"
                      opacity="0.85"
                    />

                    {/* Sharp Sculpted Triangular Arrowhead (Tip at Y=72, Shoulders at Y=88) */}
                    <path
                      d="M 0 72 C 2 76 8 82 8 88 C 8 90 5 90 0 84 C -5 90 -8 90 -8 88 C -8 82 -2 76 0 72 Z"
                      fill="url(#arrowheadGrad)"
                      stroke="#7a1a32"
                      strokeWidth="1"
                    />
                    {/* Arrowhead Central Ridge Highlight */}
                    <path d="M 0 75 L 0 83" stroke="#fff0f4" strokeWidth="1" strokeLinecap="round" opacity="0.9" />

                    {/* Left Symmetrical Fletching (Feather) */}
                    <path
                      d="M -1 156 C -6 158 -11 163 -11 170 C -11 174 -8 177 -1 178 L -1 156 Z"
                      fill="url(#featherGrad)"
                      stroke="#7a1a32"
                      strokeWidth="0.8"
                    />
                    <line x1="-1" y1="161" x2="-8" y2="165" stroke="#7a1a32" strokeWidth="0.6" opacity="0.75" />
                    <line x1="-1" y1="167" x2="-9" y2="171" stroke="#7a1a32" strokeWidth="0.6" opacity="0.75" />
                    <line x1="-1" y1="173" x2="-7" y2="176" stroke="#7a1a32" strokeWidth="0.6" opacity="0.75" />

                    {/* Right Symmetrical Fletching (Feather) */}
                    <path
                      d="M 1 156 C 6 158 11 163 11 170 C 11 174 8 177 1 178 L 1 156 Z"
                      fill="url(#featherGrad)"
                      stroke="#7a1a32"
                      strokeWidth="0.8"
                    />
                    <line x1="1" y1="161" x2="8" y2="165" stroke="#7a1a32" strokeWidth="0.6" opacity="0.75" />
                    <line x1="1" y1="167" x2="9" y2="171" stroke="#7a1a32" strokeWidth="0.6" opacity="0.75" />
                    <line x1="1" y1="173" x2="7" y2="176" stroke="#7a1a32" strokeWidth="0.6" opacity="0.75" />

                    {/* Clearly Defined Nock at Tail End (Y = 183 to 187) */}
                    <path
                      d="M -2.2 183 L -2.2 187 C -1.5 185 1.5 185 2.2 187 L 2.2 183 Z"
                      fill="#fce4ec"
                      stroke="#7a1a32"
                      strokeWidth="0.8"
                    />
                  </motion.g>
                  </g>
                </g>

                {/* 1. Impact Shockwave Ripple at Heart Center (160, 110) */}
                {stage === 4 && !prefersReducedMotion && (
                  <motion.circle
                    cx="160"
                    cy="110"
                    r="15"
                    stroke="#e26a87"
                    strokeWidth="2.5"
                    fill="none"
                    initial={{ r: 15, opacity: 0.95 }}
                    animate={{ r: 90, opacity: 0 }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                  />
                )}

                {/* 2. Impact Burst Sparkles & Mini Hearts around (160, 110) */}
                {stage === 4 && !prefersReducedMotion && (
                  <g className="cupid-sparkle-burst">
                    {[0, 60, 120, 180, 240, 300].map((angle, idx) => {
                      const rad = (angle * Math.PI) / 180
                      const x2 = 160 + Math.cos(rad) * 52
                      const y2 = 110 + Math.sin(rad) * 48
                      return (
                        <motion.circle
                          key={idx}
                          cx="160"
                          cy="110"
                          r="2.5"
                          fill="#f79bb0"
                          initial={{ cx: 160, cy: 110, opacity: 1, scale: 1 }}
                          animate={{ cx: x2, cy: y2, opacity: 0, scale: 0.4 }}
                          transition={{ duration: 0.65, ease: 'easeOut', delay: 0.05 }}
                        />
                      )
                    })}
                  </g>
                )}

                {/* 3. Central Heart Illustration at (160, 110) */}
                <motion.g
                  className="cupid-heart-group"
                  filter="url(#cupidSoftShadow)"
                  animate={
                    stage === 4
                      ? {
                        // Impact bounce followed by two soft heartbeat pulses
                        scale: [1, 1.22, 0.95, 1.12, 0.98, 1],
                        rotate: [0, -3, 2, -1, 0],
                        y: 0,
                      }
                      : stage === 5
                        ? { scale: [1, 1.08, 1, 1.16, 1.04, 1.1], rotate: 0, y: 0 }
                        : prefersReducedMotion
                            ? {}
                            : { y: [-3, 3, -3] }
                  }
                  transition={
                    stage === 4
                      ? { duration: 0.9, ease: 'easeInOut' }
                      : stage === 5
                        ? { duration: 1.3, ease: 'easeInOut' }
                        : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
                  }
                  style={{ transformOrigin: '160px 110px' }}
                >
                  {/* Filled Heart Body */}
                  <motion.path
                    d={heartPath}
                    fill="url(#cupidHeartGrad)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.25 }}
                  />

                  {/* Delicate Outline Drawing */}
                  <motion.path
                    d={heartPath}
                    stroke="#3b1d2a"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: prefersReducedMotion ? 0.1 : 1.0, ease: 'easeOut' }}
                  />

                  {/* Warm light filling the heart once the arrow is inside */}
                  {stage >= 5 && (
                    <motion.path
                      d={heartPath}
                      fill="url(#cupidHeartLight)"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, 0.6, 0.3, 0.65, 0.45] }}
                      transition={{ duration: 1.4, ease: 'easeInOut' }}
                    />
                  )}

                  {/* Cartoon shine on the left lobe */}
                  <path d="M 122 78 C 124 68 132 63 140 64" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
                  <circle cx="119" cy="88" r="2.8" fill="#fff" opacity="0.85" />
                </motion.g>

                {/* Little hearts floating out once the arrow is absorbed */}
                {stage >= 5 && !prefersReducedMotion && (
                  <g>
                    {[-70, -35, 0, 35, 70, 110, -110, 150].map((a, idx) => {
                      const rad = ((a - 90) * Math.PI) / 180
                      const dist = 70 + (idx % 3) * 16
                      return (
                        <motion.path
                          key={idx}
                          d="M0 -3 C -1.5 -6.2 -6 -5.8 -6 -1.8 C -6 1.6 -2.6 3.9 0 6 C 2.6 3.9 6 1.6 6 -1.8 C 6 -5.8 1.5 -6.2 0 -3 Z"
                          fill={idx % 2 ? '#f48fb1' : '#e2557a'}
                          initial={{ x: 160, y: 108, scale: 0.2, opacity: 0 }}
                          animate={{ x: 160 + Math.cos(rad) * dist, y: 108 + Math.sin(rad) * dist, scale: 1 + (idx % 2) * 0.4, opacity: [0, 1, 0] }}
                          transition={{ duration: 1.4, delay: 0.35 + idx * 0.06, ease: 'easeOut' }}
                        />
                      )
                    })}
                  </g>
                )}

                {/* DIAGONAL CUPID BOW (fades away once the arrow is inside the heart) */}
                <g transform={`translate(160, 110) rotate(${LAUNCH_ANGLE})`}>
                  {/* Cupid Recurve Bow (sits at local Y = 185) */}
                  <motion.g
                    className="cupid-bow-group"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={stage >= 5 ? { opacity: 0, scale: 0.9 } : stage >= 2 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    onClick={handleShootArrow}
                    style={{ cursor: isInteractive ? 'pointer' : 'default' }}
                  >
                    {/* Bowstring: At rest straight; under tension pulls back to Y = 215; releases on shot */}
                    <motion.path
                      d={
                        stage === 3
                          ? 'M -56 187 L 0 215 L 56 187'
                          : 'M -56 185 Q 0 186 56 185'
                      }
                      stroke="rgba(196, 75, 102, 0.75)"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      fill="none"
                      transition={{ duration: 0.2 }}
                    />

                    {/* Symmetrical Cupid Recurve Bow Limbs */}
                    <motion.path
                      d="M -56 185 C -46 172 -22 175 0 185 C 22 175 46 172 56 185 C 44 178 20 182 0 190 C -20 182 -44 178 -56 185 Z"
                      fill="url(#bowLimbGrad)"
                      stroke="#8e1e3b"
                      strokeWidth="0.8"
                      filter="drop-shadow(0 2px 5px rgba(180, 50, 75, 0.25))"
                      animate={
                        stage === 3
                          ? { scaleY: 0.94 } // Limbs flex slightly under tension
                          : { scaleY: 1 }
                      }
                      transition={{ duration: 0.2 }}
                      style={{ transformOrigin: '0px 185px' }}
                    />

                    {/* Central Grip with Tiny Heart Detail */}
                    <rect x="-6" y="182" width="12" height="9" rx="2.5" fill="#8e1e3b" />
                    <path
                      d="M 0 188 C -2.5 185 -5 187 -5 189 C -5 191 0 194 0 194 C 0 194 5 191 5 189 C 5 187 2.5 185 0 188 Z"
                      fill="#ffd4de"
                    />

                    {/* Bow Tip Finials */}
                    <circle cx="-56" cy="185" r="2.2" fill="#ffd4de" stroke="#8e1e3b" strokeWidth="0.8" />
                    <circle cx="56" cy="185" r="2.2" fill="#ffd4de" stroke="#8e1e3b" strokeWidth="0.8" />
                  </motion.g>

                </g>
              </svg>
            </div>

            {/* Stage 2 & 3: Interactive Trigger Button */}
            <div className="cupid-action-zone">
              <AnimatePresence>
                {stage === 2 && (
                  <motion.button
                    type="button"
                    className="cupid-shoot-btn"
                    onClick={handleShootArrow}
                    initial={{ opacity: 0, scale: 0.92, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 5 }}
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.94 }}
                    aria-label="Tap the arrow to shoot Cupid's heart"
                  >
                    <span className="btn-arrow-icon">🏹</span>
                    <span className="btn-text">Tap the arrow to begin ♡</span>
                  </motion.button>
                )}

                {stage === 3 && (
                  <motion.div
                    className="cupid-status-pill"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <span>Aiming straight for your heart... ♡</span>
                  </motion.div>
                )}

                {(stage === 4 || stage === 5) && (
                  <motion.div
                    className="cupid-status-pill success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <span>Opening Jitisha's world... 🌸</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

        </motion.div>
      )}
    </AnimatePresence>
  )
}
