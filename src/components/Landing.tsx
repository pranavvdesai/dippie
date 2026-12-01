import { motion } from 'framer-motion'
import { GirlAvatar } from './avatars/GirlAvatar'
import { BoyAvatar } from './avatars/BoyAvatar'
import { SceneBackdrop } from './scenery/SceneBackdrop'

type Props = {
  onBegin: () => void
  canContinue: boolean
}

export function Landing({ onBegin, canContinue }: Props) {
  return (
    <section className="landing">
      <SceneBackdrop chapter="garden" time="night" />
      <motion.div
        className="landing-card"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <p className="eyebrow">For Deepshree</p>
        <h1>A little journey for Deepshree</h1>
        <p className="invite">
          The night is glowing with fireflies. Walk through gardens,
          waterfalls, and mountains — answer questions about Ram, and by
          sunrise you will reach him.
        </p>
        <div className="landing-avatars" aria-hidden="true">
          <GirlAvatar />
          <span className="heart-trail">♡ ♡ ♡</span>
          <BoyAvatar />
        </div>
        <button type="button" className="primary-btn" onClick={onBegin}>
          {canContinue ? 'Continue our journey' : 'Begin our journey'}
        </button>
        <p className="music-note">
          A soft romantic instrumental will play when you reach Ram.
        </p>
      </motion.div>
    </section>
  )
}
