import type { RuntimeSnapshot } from '../runtime'
import type { StageConfig } from '../types'

type Props = {
  snapshot: RuntimeSnapshot
  stage: StageConfig
  muted: boolean
  onPause: () => void
  onToggleMute: () => void
}

const POWER_LABEL: Record<string, string> = {
  shield: 'Heart Shield',
  magnet: 'Love Magnet',
  dash: 'Memory Dash',
  message: 'Message Boost',
}

export function HUD({ snapshot, stage, muted, onPause, onToggleMute }: Props) {
  const progress = Math.min(1, snapshot.stageDistance / stage.length)

  return (
    <div className="hud" aria-live="polite">
      <div className="hud-top">
        <div className="hud-stage">
          <p className="eyebrow">Stage {stage.id}/5</p>
          <strong>{stage.name}</strong>
          <span>{stage.landmark}</span>
        </div>
        <div className="hud-actions">
          <button type="button" className="hud-btn" onClick={onToggleMute} aria-pressed={muted}>
            {muted ? 'Sound off' : 'Sound on'}
          </button>
          <button type="button" className="hud-btn" onClick={onPause}>
            Pause
          </button>
        </div>
      </div>

      <div className="hud-meters">
        <div className="meter">
          <span>Score</span>
          <strong>{Math.floor(snapshot.score)}</strong>
        </div>
        <div className="meter">
          <span>Hearts</span>
          <strong>♥ {snapshot.hearts}</strong>
        </div>
        <div className="meter">
          <span>Distance</span>
          <strong>{Math.floor(snapshot.stageDistance)}m</strong>
        </div>
      </div>

      <div
        className="stage-progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-label={`${stage.name} progress`}
      >
        <div className="stage-progress-fill" style={{ width: `${progress * 100}%` }} />
        <span className="stage-progress-label">Toward reunion</span>
      </div>

      {snapshot.powers.length > 0 && (
        <ul className="power-status">
          {snapshot.powers.map((p) => (
            <li key={p.kind}>
              <span>{POWER_LABEL[p.kind] ?? p.kind}</span>
              <strong>{p.remaining.toFixed(1)}s</strong>
            </li>
          ))}
        </ul>
      )}

      <div className="hud-feedback" aria-live="assertive">
        {snapshot.feedback.slice(-2).map((f) => (
          <span key={f.id} className={`fb fb-${f.kind}`}>
            {f.text}
          </span>
        ))}
      </div>
    </div>
  )
}
