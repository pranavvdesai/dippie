import type { ChapterId, TimePhase } from '../../data/questions'

type Props = {
  chapter: ChapterId
  time?: TimePhase
  finale?: boolean
}

const STARS = Array.from({ length: 14 }, (_, i) => i)
const FIREFLIES = Array.from({ length: 9 }, (_, i) => i)

export function SceneBackdrop({ chapter, time = 'night', finale = false }: Props) {
  return (
    <div
      className={`scene-backdrop chapter-${chapter} time-${finale ? 'morning' : time} ${finale ? 'finale-mode' : ''}`}
      aria-hidden="true"
    >
      <div className="sky-layer" />
      <div className="sky-pink-wash" />
      <div className="stars">
        {STARS.map((star) => (
          <span
            key={star}
            style={{
              top: `${4 + ((star * 13) % 42)}%`,
              left: `${(star * 23 + 7) % 96}%`,
              animationDelay: `${(star % 6) * 0.55}s`,
            }}
          />
        ))}
      </div>
      <div className="moon" />
      <div className="sun-glow" />
      <div className="cloud cloud-a" />
      <div className="cloud cloud-b" />
      <div className="cloud cloud-c" />
      <div className="bird bird-1" />
      <div className="bird bird-2" />
      <div className="bird bird-3" />
      <div className="mountains">
        <span className="peak peak-1" />
        <span className="peak peak-2" />
        <span className="peak peak-3" />
      </div>
      <div className="terrain" />
      <div className="garden-layer">
        <span className="flower f1" />
        <span className="flower f2" />
        <span className="flower f3" />
        <span className="flower f4" />
        <span className="bush b1" />
        <span className="bush b2" />
      </div>
      <div className="waterfall">
        <span className="fall-stream" />
        <span className="mist" />
        <span className="pool" />
      </div>
      <div className="fireflies">
        {FIREFLIES.map((fly) => (
          <span
            key={fly}
            className="firefly"
            style={{
              left: `${(fly * 11 + 6) % 92}%`,
              bottom: `${8 + ((fly * 7) % 30)}%`,
              animationDelay: `${(fly % 5) * 0.8}s, ${(fly % 4) * 0.6}s`,
              animationDuration: `${7 + (fly % 4)}s, ${1.8 + (fly % 3) * 0.4}s`,
            }}
          />
        ))}
      </div>
      <div className="butterflies">
        <span className="butterfly bf1" />
        <span className="butterfly bf2" />
      </div>
      <div className="sparkles">
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  )
}
