import type { InputCommand } from '../useInput'

type Props = {
  onCommand: (cmd: InputCommand) => void
  visible: boolean
}

export function TouchControls({ onCommand, visible }: Props) {
  if (!visible) return null

  return (
    <div className="touch-controls" aria-label="Touch controls">
      <div className="touch-cluster left-cluster">
        <button
          type="button"
          className="touch-btn"
          aria-label="Move left"
          onPointerDown={(e) => {
            e.preventDefault()
            onCommand('left')
          }}
        >
          ◀
        </button>
        <button
          type="button"
          className="touch-btn"
          aria-label="Move right"
          onPointerDown={(e) => {
            e.preventDefault()
            onCommand('right')
          }}
        >
          ▶
        </button>
      </div>
      <div className="touch-cluster right-cluster">
        <button
          type="button"
          className="touch-btn touch-jump"
          aria-label="Jump"
          onPointerDown={(e) => {
            e.preventDefault()
            onCommand('jump')
          }}
        >
          Jump
        </button>
        <button
          type="button"
          className="touch-btn touch-slide"
          aria-label="Slide"
          onPointerDown={(e) => {
            e.preventDefault()
            onCommand('slide')
          }}
        >
          Slide
        </button>
      </div>
    </div>
  )
}
