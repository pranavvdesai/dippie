import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  CHAPTERS,
  QUESTIONS,
  timePhaseFor,
  type ChapterId,
} from '../data/questions'
import { BoyAvatar } from './avatars/BoyAvatar'
import { GirlAvatar } from './avatars/GirlAvatar'
import { SceneBackdrop } from './scenery/SceneBackdrop'

type Props = {
  chapterId: ChapterId
  currentIndex: number
  completedCount: number
  isAdvancing: boolean
  children?: ReactNode
}

export function JourneyWorld({
  chapterId,
  currentIndex,
  completedCount,
  isAdvancing,
  children,
}: Props) {
  const reduceMotion = useReducedMotion()
  const chapter = CHAPTERS[chapterId]
  const girlProgress = Math.min(completedCount / QUESTIONS.length, 1)
  const girlLeft = 8 + girlProgress * 62
  const boyLeft = 78 - girlProgress * 8
  const boyScale = 0.72 + girlProgress * 0.28

  return (
    <section className="journey-world" aria-label="Journey path">
      <SceneBackdrop chapter={chapterId} time={timePhaseFor(currentIndex)} />
      <div className="world-overlay">
        <header className="chapter-banner">
          <p className="eyebrow">Chapter</p>
          <h2>{chapter.title}</h2>
          <p>{chapter.subtitle}</p>
        </header>

        <div className="progress-trail" aria-label="Journey checkpoints">
          {QUESTIONS.map((question, index) => {
            const done = index < completedCount
            const current = index === currentIndex
            return (
              <div
                key={question.id}
                className={`checkpoint-flower ${done ? 'done' : ''} ${current ? 'current' : ''}`}
                title={`Checkpoint ${index + 1}`}
              >
                <span aria-hidden="true">❀</span>
                <span className="sr-only">
                  Checkpoint {index + 1}
                  {done ? ' completed' : current ? ' current' : ''}
                </span>
              </div>
            )
          })}
        </div>

        <div className="path-stage">
          <div className="winding-path" />
          <motion.div
            className="avatar-slot girl-slot"
            style={{ left: `${girlLeft}%` }}
            animate={
              reduceMotion
                ? { left: `${girlLeft}%` }
                : {
                    left: `${girlLeft}%`,
                  }
            }
            transition={{ duration: reduceMotion ? 0.2 : 0.8, ease: 'easeInOut' }}
          >
            <motion.div
              animate={
                reduceMotion
                  ? undefined
                  : { y: isAdvancing ? [0, -10, 0, -6, 0] : [0, -4, 0] }
              }
              transition={{
                duration: isAdvancing ? 0.7 : 2.4,
                repeat: isAdvancing ? 0 : Infinity,
                ease: 'easeInOut',
              }}
            >
              <GirlAvatar className={isAdvancing ? 'walking' : ''} />
            </motion.div>
          </motion.div>

          <motion.div
            className="avatar-slot boy-slot"
            animate={{ left: `${boyLeft}%` }}
            transition={{ duration: reduceMotion ? 0.2 : 0.8 }}
          >
            <motion.div
              animate={{ scale: boyScale }}
              transition={{ duration: reduceMotion ? 0.2 : 0.8 }}
              style={{ transformOrigin: 'bottom center' }}
            >
              <BoyAvatar />
            </motion.div>
          </motion.div>
        </div>

        <div className="checkpoint-area">{children}</div>
      </div>
    </section>
  )
}
