import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { loveMessages, loveNotes, romanticQuotes, smilePhoto } from '../content'
import { LetterReveal } from './LetterReveal'
import { HEART_PATH, INK, Lily, Rose } from './flowers'

const ease = [0.22, 1, 0.36, 1] as const

/* ---------------------------------------------------------------------------
   Love meter: fills up, overflows, and breaks the scale.
   --------------------------------------------------------------------------- */
function LoveMeter() {
  const [phase, setPhase] = useState<'idle' | 'measuring' | 'overflow'>('idle')
  const [value, setValue] = useState(0)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearInterval(timer.current), [])

  const measure = () => {
    if (phase === 'measuring') return
    setPhase('measuring')
    setValue(0)
    let v = 0
    window.clearInterval(timer.current)
    timer.current = window.setInterval(() => {
      v += v < 80 ? 3 : v < 100 ? 1 : v < 200 ? 7 : 61
      setValue(v)
      if (v >= 999) {
        window.clearInterval(timer.current)
        setPhase('overflow')
      }
    }, 38)
  }

  const label =
    phase === 'idle'
      ? 'Tap to measure ♡'
      : phase === 'measuring'
        ? value <= 100
          ? 'Calculating…'
          : 'Wait… that’s not possible'
        : 'Measure again ♡'

  return (
    <motion.div
      className={`love-meter ${phase}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.7, ease }}
    >
      <div className="love-meter-head">
        <span>the official love-o-meter</span>
        <h3>How much do I like you?</h3>
      </div>

      <div className="love-meter-track" aria-hidden="true">
        <motion.i
          className="love-meter-fill"
          animate={{ width: `${Math.min(value, 100)}%` }}
          transition={{ duration: 0.12 }}
        />
        {[25, 50, 75].map(t => <b key={t} style={{ left: `${t}%` }} />)}
        <AnimatePresence>
          {phase === 'overflow' && (
            <motion.div className="love-meter-cracks" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {Array.from({ length: 10 }, (_, i) => (
                <motion.em
                  key={i}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
                  animate={{ x: (i - 4.5) * 26, y: -60 - (i % 3) * 22, opacity: 0, scale: 1.4, rotate: (i - 5) * 20 }}
                  transition={{ duration: 1.3, ease: 'easeOut', delay: i * 0.03 }}
                >
                  ♡
                </motion.em>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="love-meter-readout" aria-live="polite">
        <motion.strong key={phase === 'overflow' ? 'inf' : 'num'} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          {phase === 'overflow' ? '∞' : `${value}%`}
        </motion.strong>
        <p>
          {phase === 'overflow'
            ? 'Error: feelings exceed every scale ever invented. Turns out I like you more than words, numbers, and this whole website can hold. ♡'
            : phase === 'measuring'
              ? 'Hold on, the meter is getting a little overwhelmed…'
              : 'I tried to put a number on it. Let’s see what happens.'}
        </p>
      </div>

      <button className="love-meter-btn" onClick={measure} disabled={phase === 'measuring'}>
        {label}
      </button>
    </motion.div>
  )
}

/* ---------------------------------------------------------------------------
   Card 1: her smile, inside a ring of orbiting hearts.
   --------------------------------------------------------------------------- */
function SmileCard() {
  return (
    <div className="feel-visual smile-visual" aria-hidden="true">
      {/* hand-drawn frame: a sketchy double ring with little doodled hearts */}
      <svg className="smile-frame" viewBox="-105 -105 210 210">
        <path d="M -92 4 C -94 -52 -52 -94 2 -93 C 56 -92 95 -50 92 6 C 90 58 50 94 -4 93 C -56 92 -91 54 -92 4" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="7 5" strokeLinecap="round" />
        {[-62, -20, 28, 70, 118, 160, 205, 250].map((a, i) => {
          const r = (a * Math.PI) / 180
          return (
            <g key={a} transform={`translate(${(Math.cos(r) * 92).toFixed(1)} ${(Math.sin(r) * 92).toFixed(1)})`}>
              <g className="smile-doodle" style={{ animationDelay: `${-i * 0.3}s` }}>
                <path d={HEART_PATH} transform={`scale(${i % 3 ? 1.1 : 1.5})`} fill={i % 2 ? '#f8a5b8' : '#e94e6b'} stroke={INK} strokeWidth=".9" />
              </g>
            </g>
          )
        })}
      </svg>
      <div className="smile-photo">
        <img src={smilePhoto} alt="" loading="lazy" />
      </div>
      <Rose tone="pink" size={46} className="smile-rose r1" />
      <Lily tone="white" size={52} className="smile-rose r2" />
    </div>
  )
}

/* ---------------------------------------------------------------------------
   Card 2: a grey sky that turns into a sunny one once we start talking.
   --------------------------------------------------------------------------- */
function DayCard() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  return (
    <div ref={ref} className={`feel-visual day-visual ${inView ? 'sunny' : ''}`} aria-hidden="true">
      <div className="day-sky" />
      <div className="day-sun">
        <svg viewBox="-50 -50 100 100" width="74" height="74">
          <g className="rays" stroke={INK} strokeWidth="3" strokeLinecap="round">
            {Array.from({ length: 10 }, (_, i) => (
              <path key={i} d="M0 -34 L0 -45" transform={`rotate(${i * 36})`} />
            ))}
          </g>
          <circle r="25" fill="#ffd36e" stroke={INK} strokeWidth="3" />
          <path d="M -9 4 Q 0 12 9 4" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="-8" cy="-5" r="2.6" fill={INK} />
          <circle cx="8" cy="-5" r="2.6" fill={INK} />
        </svg>
      </div>
      <div className="day-cloud c1" />
      <div className="day-cloud c2" />
      <div className="day-rain">
        {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ left: `${8 + i * 7.5}%`, animationDelay: `${(i % 4) * 0.18}s` }} />)}
      </div>
      <div className="day-chat">
        <span className="bubble her">heyy, how was your day? 🌸</span>
        <span className="bubble me">honestly? it just got so much better ♡</span>
      </div>
      <div className="day-labels">
        <span className="before">before you ☁︎</span>
        <span className="after">after you ☀︎</span>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------------------
   Card 3: the 'good morning' notification arriving on my phone.
   --------------------------------------------------------------------------- */
function MorningCard() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  return (
    <div ref={ref} className="feel-visual morning-visual" aria-hidden="true">
      <div className="phone">
        <div className="phone-notch" />
        <div className="phone-screen">
          <div className="phone-time">
            <strong>7:02</strong>
            <span>a very good morning</span>
          </div>
          <AnimatePresence>
            {inView && (
              <motion.div
                className="phone-notification"
                initial={{ y: -40, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, type: 'spring', damping: 16, stiffness: 200 }}
              >
                <span className="phone-avatar">J</span>
                <div>
                  <b>Jitisha ♡ <small>now</small></b>
                  <p>Good morning ☀️🌸</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {inView && (
            <motion.div
              className="phone-heart"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.35, 1], opacity: 1 }}
              transition={{ delay: 1.5, duration: 0.6 }}
            >
              ♥
            </motion.div>
          )}
          {inView && (
            <motion.p
              className="phone-caption"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2, duration: 0.6 }}
            >
              *smiles for the next ten minutes*
            </motion.p>
          )}
        </div>
      </div>
      <div className="morning-rays" />
    </div>
  )
}

/* ---------------------------------------------------------------------------
   Romantic quotes carousel
   --------------------------------------------------------------------------- */
function QuoteCarousel() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const t = window.setTimeout(() => setIndex(i => (i + 1) % romanticQuotes.length), 6500)
    return () => window.clearTimeout(t)
  }, [index, paused])

  const go = (d: number) => setIndex(i => (i + d + romanticQuotes.length) % romanticQuotes.length)
  const q = romanticQuotes[index]

  return (
    <motion.div
      className="quote-card"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, ease }}
    >
      <Rose tone="red" size={92} className="quote-flower f1" />
      <Lily tone="white" size={84} className="quote-flower f2" />
      <span className="quote-eyebrow">words that feel like us</span>
      <div className="quote-stage" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.figure
            key={index}
            initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
            transition={{ duration: 0.6, ease }}
          >
            <blockquote>“{q.text}”</blockquote>
            <figcaption>— {q.by}</figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      <div className="quote-controls">
        <button onClick={() => go(-1)} aria-label="Previous quote"><ChevronLeft size={18} /></button>
        <div className="quote-dots">
          {romanticQuotes.map((_, i) => (
            <button key={i} className={i === index ? 'on' : ''} onClick={() => setIndex(i)} aria-label={`Quote ${i + 1}`} />
          ))}
        </div>
        <button onClick={() => go(1)} aria-label="Next quote"><ChevronRight size={18} /></button>
      </div>
    </motion.div>
  )
}

/* ---------------------------------------------------------------------------
   Messages revealed letter by letter, with an original quote between each.
   --------------------------------------------------------------------------- */
function MessageStream() {
  return (
    <div className="message-stream">
      {loveMessages.map((m, i) => (
        <div key={m.title} className={`stream-item ${i % 2 ? 'right' : 'left'}`}>
          <motion.div
            className="stream-message"
            initial={{ opacity: 0, x: i % 2 ? 40 : -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.9, ease }}
          >
            <span className="stream-heart" aria-hidden="true">♥</span>
            <h3>{m.title}</h3>
            <LetterReveal text={m.text} delay={0.35} speed={0.012} />
          </motion.div>
          <div className="stream-quote">
            <span className="stream-line" aria-hidden="true" />
            <LetterReveal as="blockquote" text={`“${m.quote}”`} delay={0.1} speed={0.022} />
            <span className="stream-line" aria-hidden="true" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function LoveNotesSection() {
  const cards = [
    { key: 'smile', tag: '01 · your smile', title: 'That smile of yours', body: loveNotes.smile, visual: <SmileCard /> },
    { key: 'day', tag: '02 · my day', title: 'You make every day a good day', body: loveNotes.day, visual: <DayCard /> },
    { key: 'morning', tag: '03 · my mornings', title: 'Your “good morning”', body: loveNotes.morning, visual: <MorningCard /> },
  ]

  return (
    <section id="feelings" className="love-notes section-pad">
      <div className="love-notes-glow" aria-hidden="true" />
      <div className="love-notes-title">
        <motion.span initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          things I don't always say out loud
        </motion.span>
        <motion.h2 initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.1 }}>
          How Much I Like You <em>♡</em>
        </motion.h2>
        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.25 }}>
          Spoiler: a lot. More than I'm good at explaining. So I made it into a little page instead.
        </motion.p>
      </div>

      <LoveMeter />

      <div className="feel-grid">
        {cards.map((c, i) => (
          <motion.article
            key={c.key}
            className={`feel-card feel-${c.key}`}
            initial={{ opacity: 0, y: 40, rotate: i === 1 ? 0 : i === 0 ? -1.5 : 1.5 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, delay: i * 0.12, ease }}
          >
            {c.visual}
            <div className="feel-copy">
              <span>{c.tag}</span>
              <LetterReveal as="h3" text={c.title} delay={0.3 + i * 0.12} speed={0.03} />
              <p>{c.body}</p>
            </div>
          </motion.article>
        ))}
      </div>

      <MessageStream />

      <QuoteCarousel />
    </section>
  )
}
