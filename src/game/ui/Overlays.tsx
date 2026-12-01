import { motion } from 'framer-motion'
import { STAGES } from '../stages'
import type { RuntimeSnapshot } from '../runtime'
import type { CharacterId, StageConfig } from '../types'

type PauseProps = {
  onResume: () => void
  onRestart: () => void
  onTitle: () => void
  muted: boolean
  reducedMotion: boolean
  onToggleMute: () => void
  onToggleMotion: () => void
}

export function PauseOverlay({
  onResume,
  onRestart,
  onTitle,
  muted,
  reducedMotion,
  onToggleMute,
  onToggleMotion,
}: PauseProps) {
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Paused">
      <div className="game-panel overlay-panel">
        <p className="eyebrow">Paused</p>
        <h2>Take a breath</h2>
        <p className="invite">Long Distance can wait. Your lane will be here.</p>
        <div className="finale-actions">
          <button type="button" className="primary-btn" onClick={onResume}>
            Resume
          </button>
          <button type="button" className="ghost-btn" onClick={onRestart}>
            Restart run
          </button>
          <button type="button" className="ghost-btn" onClick={onTitle}>
            Character select
          </button>
          <button type="button" className="ghost-btn" onClick={onToggleMute}>
            Sound: {muted ? 'Off' : 'On'}
          </button>
          <button type="button" className="ghost-btn" onClick={onToggleMotion}>
            Motion: {reducedMotion ? 'Reduced' : 'Full'}
          </button>
        </div>
      </div>
    </div>
  )
}

type StageClearProps = {
  stage: StageConfig
  snapshot: RuntimeSnapshot
  onContinue: () => void
}

export function StageClearOverlay({ stage, snapshot, onContinue }: StageClearProps) {
  const next = STAGES.find((s) => s.id === stage.id + 1)
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Stage cleared">
      <motion.div
        className="game-panel overlay-panel"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="eyebrow">Stage {stage.id} clear</p>
        <h2>{stage.name}</h2>
        <p className="invite">{stage.storyBeat}</p>
        <p className="music-note">
          Score {Math.floor(snapshot.score)} · Hearts {snapshot.hearts}
          {next ? ` · Next: ${next.name}` : ''}
        </p>
        <button type="button" className="primary-btn" onClick={onContinue}>
          {next ? `Continue to ${next.name}` : 'Continue'}
        </button>
      </motion.div>
    </div>
  )
}

type GameOverProps = {
  snapshot: RuntimeSnapshot
  stage: StageConfig
  onRetry: () => void
  onTitle: () => void
}

export function GameOverOverlay({ snapshot, stage, onRetry, onTitle }: GameOverProps) {
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Game over">
      <div className="game-panel overlay-panel">
        <p className="eyebrow">Separated — for now</p>
        <h2>Long Distance got a hit</h2>
        <p className="invite">
          You reached stage {stage.id}: {stage.name}. Fair reminder: lanes, jumps,
          and slides beat chaos every time.
        </p>
        <p className="music-note">
          Score {Math.floor(snapshot.score)} · Hearts {snapshot.hearts}
        </p>
        <div className="finale-actions">
          <button type="button" className="primary-btn" onClick={onRetry}>
            Try again
          </button>
          <button type="button" className="ghost-btn" onClick={onTitle}>
            Character select
          </button>
        </div>
      </div>
    </div>
  )
}

type ReunionProps = {
  character: CharacterId
  snapshot: RuntimeSnapshot
  musicBlocked: boolean
  onPlayAgain: () => void
  onTitle: () => void
  onRetryMusic: () => void
}

export function ReunionOverlay({
  character,
  snapshot,
  musicBlocked,
  onPlayAgain,
  onTitle,
  onRetryMusic,
}: ReunionProps) {
  const other = character === 'kashu' ? 'Dan' : 'Kashu'
  return (
    <div className="overlay reunion-overlay" role="dialog" aria-modal="true" aria-label="Reunion">
      <div className="heart-rain reunion-rain" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className="falling-heart"
            style={{
              left: `${(i * 19) % 100}%`,
              animationDelay: `${(i % 10) * 0.25}s`,
              animationDuration: `${5 + (i % 4)}s`,
            }}
          >
            ♥
          </span>
        ))}
      </div>
      <motion.div
        className="game-panel overlay-panel reunion-panel"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="eyebrow">You made it</p>
        <h2>Kashu ❤️ Dan</h2>
        <p className="final-message">
          Distance tried. The city stretched. Still, {character === 'kashu' ? 'Kashu' : 'Dan'}{' '}
          found {other}. The sky turns pink — and the gap finally closes.
        </p>
        <p className="music-note">
          Final score <strong>{Math.floor(snapshot.score)}</strong> · Hearts collected{' '}
          <strong>{snapshot.hearts}</strong>
        </p>
        {musicBlocked && (
          <button type="button" className="ghost-btn" onClick={onRetryMusic}>
            Tap to play reunion music
          </button>
        )}
        <div className="finale-actions">
          <button type="button" className="primary-btn" onClick={onPlayAgain}>
            Play again
          </button>
          <button type="button" className="ghost-btn" onClick={onTitle}>
            Back to title
          </button>
        </div>
      </motion.div>
    </div>
  )
}
