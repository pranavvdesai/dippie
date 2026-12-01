import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BoyAvatar } from '../components/avatars/BoyAvatar'
import { GirlAvatar } from '../components/avatars/GirlAvatar'
import { loadSaved, saveSaved } from './storage'
import { useRunner, type CharacterId } from './useRunner'
import './game.css'

export function GameRoot() {
  const reduceMotion = useReducedMotion()
  const [saved, setSaved] = useState(() => loadSaved())
  const [musicOn, setMusicOn] = useState(false)
  const musicRef = useRef<HTMLAudioElement | null>(null)
  const game = useRunner(saved.muted)

  useEffect(() => {
    document.title = 'Kashu ❤️ Dan'
  }, [])

  useEffect(() => {
    const audio = new Audio('/music/heartwarming.mp3')
    audio.loop = true
    audio.volume = 0.65
    musicRef.current = audio
    return () => {
      audio.pause()
      audio.src = ''
      musicRef.current = null
    }
  }, [])

  useEffect(() => {
    const audio = musicRef.current
    if (!audio) return
    if (game.phase === 'reunion' && !saved.muted) {
      void audio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
    } else {
      audio.pause()
      audio.currentTime = 0
      setMusicOn(false)
    }
  }, [game.phase, saved.muted])

  useEffect(() => {
    if (game.phase !== 'reunion') return
    const next = {
      ...saved,
      bestHearts: Math.max(saved.bestHearts, game.hearts),
    }
    saveSaved(next)
    setSaved(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.phase])

  const toggleMute = () => {
    const next = { ...saved, muted: !saved.muted }
    saveSaved(next)
    setSaved(next)
    if (next.muted && musicRef.current) {
      musicRef.current.pause()
      setMusicOn(false)
    }
  }

  const pick = (who: CharacterId) => {
    game.resetRun(who)
  }

  const partner = game.character === 'kashu' ? 'dan' : 'kashu'

  return (
    <div className={`cute-game phase-${game.phase}`}>
      {game.phase === 'title' && (
        <section className="cute-screen">
          <motion.div
            className="cute-card"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="eyebrow">A tiny love run</p>
            <h1>
              Kashu <span aria-hidden="true">❤️</span> Dan
            </h1>
            <p className="blurb">
              One sweet dash across the city. Collect hearts, hop the bumps, and
              meet in the middle.
            </p>
            <div className="cute-pair" aria-hidden="true">
              <GirlAvatar />
              <span className="heart-trail">♡ ♡ ♡</span>
              <BoyAvatar />
            </div>
            <div className="pick-row">
              <button type="button" className="primary-btn" onClick={() => pick('kashu')}>
                Play as Kashu
              </button>
              <button type="button" className="primary-btn dan-btn" onClick={() => pick('dan')}>
                Play as Dan
              </button>
            </div>
            <p className="tiny">Best hearts: {saved.bestHearts}</p>
            <button type="button" className="ghost-btn soft-btn" onClick={toggleMute}>
              Sound: {saved.muted ? 'Off' : 'On'}
            </button>
            <p className="tiny tip">← → move · Space / ↑ jump · or tap the buttons</p>
          </motion.div>
        </section>
      )}

      {game.phase === 'playing' && (
        <section className="run-screen" aria-label="Running">
          <header className="run-hud">
            <div>
              <p className="eyebrow">Almost there</p>
              <strong>{game.character === 'kashu' ? 'Kashu → Dan' : 'Dan → Kashu'}</strong>
            </div>
            <div className="hud-stats">
              <span>♥ {game.hearts}</span>
              <button type="button" className="ghost-btn soft-btn" onClick={toggleMute}>
                {saved.muted ? 'Sound off' : 'Sound on'}
              </button>
            </div>
          </header>

          <div className={`track ${game.hurtFlash ? 'hurt' : ''}`}>
            <div className="sky" />
            <div className="hills" />
            <div className="road">
              {[0, 1, 2].map((l) => (
                <div key={l} className="lane">
                  {game.things
                    .filter((t) => t.lane === l)
                    .map((t) => (
                      <div
                        key={t.id}
                        className={`thing ${t.kind}`}
                        style={{ top: `${t.y}%` }}
                      >
                        {t.kind === 'heart' ? '♥' : '▮'}
                      </div>
                    ))}
                </div>
              ))}

              <motion.div
                className={`runner ${game.jumping ? 'is-jump' : ''}`}
                animate={{ left: `${16.6 + game.lane * 33.3}%` }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              >
                {game.character === 'kashu' ? <GirlAvatar /> : <BoyAvatar />}
              </motion.div>

              <div className="goal-glow" aria-hidden="true">
                {partner === 'kashu' ? <GirlAvatar /> : <BoyAvatar />}
              </div>
            </div>

            <div
              className="meter"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(game.progress * 100)}
              aria-label="Progress to reunion"
            >
              <div className="meter-fill" style={{ width: `${game.progress * 100}%` }} />
            </div>
          </div>

          <div className="touch-bar" aria-label="Controls">
            <button type="button" onClick={() => game.move(-1)} aria-label="Left">
              ←
            </button>
            <button type="button" onClick={game.jump} aria-label="Jump">
              Jump
            </button>
            <button type="button" onClick={() => game.move(1)} aria-label="Right">
              →
            </button>
          </div>
        </section>
      )}

      <AnimatePresence>
        {game.phase === 'reunion' && (
          <motion.section
            className="cute-screen reunion-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="heart-rain" aria-hidden="true">
              {Array.from({ length: 18 }, (_, i) => (
                <span
                  key={i}
                  className="falling-heart"
                  style={{
                    left: `${(i * 17) % 100}%`,
                    animationDelay: `${(i % 8) * 0.2}s`,
                    animationDuration: `${4 + (i % 3)}s`,
                  }}
                >
                  ♥
                </span>
              ))}
            </div>
            <motion.div
              className="cute-card"
              initial={reduceMotion ? false : { y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
            >
              <p className="eyebrow">You found each other</p>
              <h2>Distance can’t catch us</h2>
              <div className="hug-row" aria-hidden="true">
                <GirlAvatar hugging />
                <BoyAvatar hugging />
              </div>
              <p className="blurb">
                Hearts collected: <strong>{game.hearts}</strong>
              </p>
              {!musicOn && !saved.muted && (
                <button
                  type="button"
                  className="ghost-btn soft-btn"
                  onClick={() => {
                    void musicRef.current?.play().then(() => setMusicOn(true))
                  }}
                >
                  Play soft music
                </button>
              )}
              <div className="pick-row">
                <button type="button" className="primary-btn" onClick={() => pick(game.character)}>
                  Play again
                </button>
                <button type="button" className="ghost-btn soft-btn" onClick={game.backToTitle}>
                  Title
                </button>
              </div>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
