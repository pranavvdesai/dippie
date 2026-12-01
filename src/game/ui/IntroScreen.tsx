import { motion } from 'framer-motion'
import { CHARACTER_META } from '../constants'
import type { CharacterId } from '../types'

type Props = {
  character: CharacterId
  onContinue: () => void
}

export function IntroScreen({ character, onContinue }: Props) {
  const you = CHARACTER_META[character]
  const them = CHARACTER_META[character === 'kashu' ? 'dan' : 'kashu']

  return (
    <section className="game-screen intro-screen">
      <div className="title-atmosphere intro-atmosphere" aria-hidden="true" />
      <motion.div
        className="game-panel intro-panel"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
      >
        <p className="eyebrow">Story spark</p>
        <h2>Two neighborhoods. One stubborn villain.</h2>
        <p className="invite">
          {you.name} leaves {you.start}. {them.name} waits across the city.
          Between them drifts <strong>Long Distance</strong> — a mischievous
          purple rival who stretches roads, scatters clutter, and tries to make
          love feel farther than it is.
        </p>

        <div className="intro-map" aria-hidden="true">
          <div className="intro-node">
            <span>Bibwewadi</span>
            <strong>{character === 'kashu' ? 'You' : 'Kashu'}</strong>
          </div>
          <div className="intro-gap">
            <span className="villain-chip">Long Distance</span>
            <div className="intro-dash" />
          </div>
          <div className="intro-node">
            <span>Viman Nagar</span>
            <strong>{character === 'dan' ? 'You' : 'Dan'}</strong>
          </div>
        </div>

        <p className="music-note">
          Inspired by Pune feelings — not an exact city map. Jump, slide, and
          gather heart sparks until distance can’t keep up.
        </p>

        <button type="button" className="primary-btn" onClick={onContinue}>
          Continue
        </button>
      </motion.div>
    </section>
  )
}
