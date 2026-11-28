import { motion, useReducedMotion } from 'framer-motion'
import type { ElementType } from 'react'

/**
 * Reveals text letter by letter (words never break mid-way) once it scrolls
 * into view. Each letter fades up out of a soft blur.
 */
export function LetterReveal({
  text,
  as = 'p',
  className,
  delay = 0,
  speed = 0.018,
}: {
  text: string
  as?: ElementType
  className?: string
  delay?: number
  speed?: number
}) {
  const reduce = useReducedMotion()
  const Tag = motion[as as 'p'] ?? motion.p
  let i = 0
  const words = text.split(' ')

  if (reduce) {
    const Plain = as
    return <Plain className={className}>{text}</Plain>
  }

  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.5 }}
      aria-label={text}
    >
      {words.map((word, w) => (
        <span key={w} className="lr-word" aria-hidden="true">
          {Array.from(word).map(ch => {
            const d = delay + i++ * speed
            return (
              <motion.span
                key={i}
                className="lr-char"
                variants={{
                  hidden: { opacity: 0, y: '0.45em', filter: 'blur(6px)' },
                  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { delay: d, duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
                }}
              >
                {ch}
              </motion.span>
            )
          })}
          {w < words.length - 1 && <span className="lr-space"> </span>}
        </span>
      ))}
    </Tag>
  )
}
