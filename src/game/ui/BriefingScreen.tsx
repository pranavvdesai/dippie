import { CHARACTER_META, CONTROLS_HELP } from '../constants'
import { STAGES } from '../stages'
import type { CharacterId } from '../types'

type Props = {
  character: CharacterId
  onStart: () => void
  onBack: () => void
}

export function BriefingScreen({ character, onStart, onBack }: Props) {
  const meta = CHARACTER_META[character]

  return (
    <section className="game-screen briefing-screen">
      <div className="title-atmosphere" aria-hidden="true" />
      <div className="game-panel briefing-panel">
        <p className="eyebrow">Ready to run</p>
        <h2>
          {meta.name} · {meta.start}
        </h2>
        <p className="invite">{meta.goal}. Clear five stages and meet in the middle.</p>

        <ol className="stage-list">
          {STAGES.map((stage) => (
            <li key={stage.id}>
              <strong>
                {stage.id}. {stage.name}
              </strong>
              <span>{stage.subtitle}</span>
            </li>
          ))}
        </ol>

        <div className="brief-controls">
          {CONTROLS_HELP.slice(0, 3).map((row) => (
            <div key={row.action} className="brief-chip">
              <strong>{row.action}</strong>
              <span>{row.keys}</span>
            </div>
          ))}
        </div>

        <div className="finale-actions">
          <button type="button" className="primary-btn" onClick={onStart}>
            Start the run
          </button>
          <button type="button" className="ghost-btn" onClick={onBack}>
            Back to characters
          </button>
        </div>
      </div>
    </section>
  )
}
