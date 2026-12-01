import { useEffect, useRef, useState } from 'react'

const MUSIC_SRC = '/music/heartwarming.mp3'

type Props = {
  active: boolean
  primed?: boolean
}

export function MusicPlayer({ active, primed = false }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    const audio = new Audio(MUSIC_SRC)
    audio.preload = 'auto'
    audio.loop = true
    audio.volume = 0.85
    audioRef.current = audio

    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)

    return () => {
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.pause()
      audio.src = ''
      audioRef.current = null
    }
  }, [])

  // Unlock audio during an earlier tap so finale autoplay works.
  useEffect(() => {
    const audio = audioRef.current
    if (!primed || !audio) return

    const unlock = async () => {
      try {
        audio.muted = true
        await audio.play()
        audio.pause()
        audio.currentTime = 0
        audio.muted = false
      } catch {
        // Ignore — final play may still succeed from a later tap.
      }
    }

    void unlock()
  }, [primed])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (!active) {
      audio.pause()
      audio.currentTime = 0
      setBlocked(false)
      return
    }

    const start = async () => {
      try {
        audio.muted = false
        await audio.play()
        setBlocked(false)
      } catch {
        setBlocked(true)
      }
    }

    void start()
  }, [active])

  if (!active) return null

  const toggle = async () => {
    const audio = audioRef.current
    if (!audio) return

    try {
      if (audio.paused) {
        await audio.play()
        setBlocked(false)
      } else {
        audio.pause()
      }
    } catch {
      setBlocked(true)
    }
  }

  return (
    <aside className="music-player" aria-label="Journey music">
      <div className="music-player-label">
        <span>♪ Now playing</span>
        <strong>Heartwarming</strong>
        <em className="music-credit">Kevin MacLeod · free romantic instrumental</em>
      </div>
      <button type="button" className="music-toggle" onClick={toggle}>
        {playing ? 'Pause music' : blocked ? 'Tap to play music' : 'Play music'}
      </button>
      {blocked && (
        <p className="music-hint" role="status">
          Your browser paused autoplay — tap once to start the music.
        </p>
      )}
    </aside>
  )
}
