import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { FINAL_MESSAGE } from '../data/questions'
import { BoyAvatar } from './avatars/BoyAvatar'
import { GirlAvatar } from './avatars/GirlAvatar'
import { SceneBackdrop } from './scenery/SceneBackdrop'

type Props = {
  stayHere: boolean
  onReplay: () => void
  onStay: () => void
}

type FinaleStage = 'walk' | 'hug' | 'message'

const HEARTS = Array.from({ length: 32 }, (_, i) => i)
const BURST_HEARTS = Array.from({ length: 10 }, (_, i) => i)

export function Finale({ stayHere, onReplay, onStay }: Props) {
  const reduceMotion = useReducedMotion()
  const [stage, setStage] = useState<FinaleStage>(
    reduceMotion ? 'message' : 'walk',
  )

  useEffect(() => {
    if (reduceMotion) return
    const hugTimer = window.setTimeout(() => setStage('hug'), 2700)
    const messageTimer = window.setTimeout(() => setStage('message'), 4600)
    return () => {
      window.clearTimeout(hugTimer)
      window.clearTimeout(messageTimer)
    }
  }, [reduceMotion])

  const hugging = stage !== 'walk'

  return (
    <section className="finale" aria-label="Journey finale">
      <SceneBackdrop chapter="mountain" finale />

      {hugging && (
        <div className="heart-rain" aria-hidden="true">
          {HEARTS.map((heart) => (
            <span
              key={heart}
              className="falling-heart"
              style={{
                left: `${(heart * 17) % 100}%`,
                animationDelay: `${(heart % 12) * 0.3}s`,
                animationDuration: `${5.5 + (heart % 5)}s`,
                fontSize: `${0.85 + (heart % 4) * 0.22}rem`,
              }}
            >
              ♥
            </span>
          ))}
        </div>
      )}

      <div className="finale-stage" aria-hidden="true">
        <div className="finale-ground" />

        <motion.div
          className="finale-girl"
          initial={reduceMotion ? false : { x: '-36vw' }}
          animate={{
            x: 0,
            rotate: hugging ? 5 : 0,
          }}
          transition={{
            x: { duration: 2.6, ease: [0.45, 0.05, 0.35, 1] },
            rotate: { duration: 0.5, ease: 'easeOut' },
          }}
        >
          <motion.div
            animate={
              reduceMotion || hugging ? { y: 0 } : { y: [0, -7, 0, -5, 0] }
            }
            transition={{ duration: 0.65, repeat: hugging ? 0 : 4 }}
          >
            <GirlAvatar hugging={hugging} />
          </motion.div>
        </motion.div>

        <motion.div
          className="finale-boy"
          animate={{ rotate: hugging ? -5 : 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <motion.div
            animate={
              reduceMotion || hugging ? { y: 0 } : { y: [0, -4, 0] }
            }
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <BoyAvatar hugging={hugging} />
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {hugging && (
            <>
              <motion.div
                className="hug-glow"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
              />
              {BURST_HEARTS.map((heart) => (
                <motion.span
                  key={heart}
                  className="burst-heart"
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
                  animate={{
                    opacity: 0,
                    x: Math.cos((heart / BURST_HEARTS.length) * Math.PI * 2) * 130,
                    y:
                      Math.sin((heart / BURST_HEARTS.length) * Math.PI * 2) * 90 -
                      60,
                    scale: 1.3,
                  }}
                  transition={{ duration: 1.6, ease: 'easeOut', delay: 0.15 }}
                >
                  ♥
                </motion.span>
              ))}
            </>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {stage === 'message' && (
          <motion.div
            className="finale-card"
            initial={{ opacity: 0, y: 34 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <p className="eyebrow">You found him</p>
            <h2>Deepshree reached Ram</h2>
            <p className="final-message">{FINAL_MESSAGE}</p>

            {!stayHere ? (
              <div className="finale-actions">
                <button type="button" className="primary-btn" onClick={onReplay}>
                  Replay our journey
                </button>
                <button type="button" className="ghost-btn" onClick={onStay}>
                  Stay here
                </button>
              </div>
            ) : (
              <p className="stay-note" role="status">
                Stay as long as you like. The pink sky is yours.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
