import { motion } from 'framer-motion'
import { CHARACTER_META, CONTROLS_HELP } from '../constants'
import type { CharacterId, Preferences, SavedProgress } from '../types'
import { GirlAvatar } from '../../components/avatars/GirlAvatar'
import { BoyAvatar } from '../../components/avatars/BoyAvatar'

type Props = {
  progress: SavedProgress
  prefs: Preferences
  onPick: (id: CharacterId) => void
  onToggleMute: () => void
  onToggleMotion: () => void
}

export function TitleScreen({
  progress,
  prefs,
  onPick,
  onToggleMute,
  onToggleMotion,
}: Props) {
  return (
    <section className="game-screen title-screen">
      <div className="title-atmosphere" aria-hidden="true" />
      <motion.div
        className="game-panel title-panel"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <p className="eyebrow">A Pune-inspired love run</p>
        <h1>
          Kashu <span className="heart-mark" aria-hidden="true">❤️</span> Dan
        </h1>
        <p className="title-tagline">Distance Can’t Catch Us</p>
        <p className="invite">
          One of you starts the run. Long Distance will try to keep you apart —
          five stages, heart sparks, and a reunion under a pink sky.
        </p>

        <div className="landing-avatars" aria-hidden="true">
          <GirlAvatar />
          <span className="heart-trail">♡ ♡ ♡</span>
          <BoyAvatar />
        </div>

        <div className="character-picks">
          <button
            type="button"
            className="character-pick kashu-pick"
            onClick={() => onPick('kashu')}
          >
            <strong>Play as Kashu</strong>
            <span>Starts in {CHARACTER_META.kashu.start}</span>
            <em>Run toward Dan</em>
          </button>
          <button
            type="button"
            className="character-pick dan-pick"
            onClick={() => onPick('dan')}
          >
            <strong>Play as Dan</strong>
            <span>Starts in {CHARACTER_META.dan.start}</span>
            <em>Run toward Kashu</em>
          </button>
        </div>

        <div className="title-meta">
          <p>
            Best score <strong>{progress.bestScore}</strong> · Hearts{' '}
            <strong>{progress.bestHearts}</strong> · Stage unlocked{' '}
            <strong>{progress.highestStageUnlocked}</strong>
          </p>
          <div className="title-toggles">
            <button type="button" className="ghost-btn" onClick={onToggleMute}>
              Sound: {prefs.muted ? 'Off' : 'On'}
            </button>
            <button type="button" className="ghost-btn" onClick={onToggleMotion}>
              Motion: {prefs.reducedMotion ? 'Reduced' : 'Full'}
            </button>
          </div>
        </div>

        <details className="controls-help">
          <summary>Controls</summary>
          <ul>
            {CONTROLS_HELP.map((row) => (
              <li key={row.action}>
                <strong>{row.action}</strong>
                <span>{row.keys}</span>
                <span>{row.touch}</span>
              </li>
            ))}
          </ul>
        </details>
      </motion.div>
    </section>
  )
}
