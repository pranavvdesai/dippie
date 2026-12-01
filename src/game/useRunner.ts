import { useCallback, useEffect, useRef, useState } from 'react'

export type CharacterId = 'kashu' | 'dan'
export type Phase = 'title' | 'playing' | 'reunion'

export type Lane = 0 | 1 | 2

type Thing =
  | { id: number; kind: 'heart'; lane: Lane; y: number }
  | { id: number; kind: 'block'; lane: Lane; y: number }

const RUN_MS = 22000
const SPEED = 220
const SPAWN_EVERY = 1000
const PLAYER_Y = 78

let audioCtx: AudioContext | null = null

function beep(muted: boolean, freq = 520, dur = 0.08) {
  if (muted) return
  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      audioCtx = new Ctx()
    }
    if (audioCtx.state === 'suspended') void audioCtx.resume()
    const osc = audioCtx.createOscillator()
    const gain = audioCtx.createGain()
    osc.frequency.value = freq
    osc.type = 'sine'
    gain.gain.value = 0.05
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur)
    osc.connect(gain)
    gain.connect(audioCtx.destination)
    osc.start()
    osc.stop(audioCtx.currentTime + dur)
  } catch {
    // ignore audio failures
  }
}

export function useRunner(muted: boolean) {
  const [phase, setPhase] = useState<Phase>('title')
  const [character, setCharacter] = useState<CharacterId>('kashu')
  const [lane, setLane] = useState<Lane>(1)
  const [jumping, setJumping] = useState(false)
  const [hearts, setHearts] = useState(0)
  const [progress, setProgress] = useState(0)
  const [things, setThings] = useState<Thing[]>([])
  const [hurtFlash, setHurtFlash] = useState(false)

  const laneRef = useRef<Lane>(1)
  const jumpingRef = useRef(false)
  const heartsRef = useRef(0)
  const thingsRef = useRef<Thing[]>([])
  const idRef = useRef(1)
  const startedAt = useRef(0)
  const lastSpawn = useRef(0)
  const invulnUntil = useRef(0)
  const mutedRef = useRef(muted)
  mutedRef.current = muted

  const resetRun = useCallback((who: CharacterId) => {
    setCharacter(who)
    setLane(1)
    laneRef.current = 1
    setJumping(false)
    jumpingRef.current = false
    setHearts(0)
    heartsRef.current = 0
    setProgress(0)
    setThings([])
    thingsRef.current = []
    setHurtFlash(false)
    idRef.current = 1
    startedAt.current = performance.now()
    lastSpawn.current = 0
    invulnUntil.current = performance.now() + 1200
    setPhase('playing')
    beep(mutedRef.current, 640, 0.1)
  }, [])

  const finish = useCallback(() => {
    setPhase('reunion')
    beep(mutedRef.current, 520, 0.12)
    setTimeout(() => beep(mutedRef.current, 660, 0.14), 120)
    setTimeout(() => beep(mutedRef.current, 784, 0.18), 240)
  }, [])

  const move = useCallback((dir: -1 | 1) => {
    if (phase !== 'playing') return
    const next = Math.max(0, Math.min(2, laneRef.current + dir)) as Lane
    if (next === laneRef.current) return
    laneRef.current = next
    setLane(next)
    beep(mutedRef.current, 440, 0.05)
  }, [phase])

  const jump = useCallback(() => {
    if (phase !== 'playing' || jumpingRef.current) return
    jumpingRef.current = true
    setJumping(true)
    beep(mutedRef.current, 700, 0.09)
    window.setTimeout(() => {
      jumpingRef.current = false
      setJumping(false)
    }, 480)
  }, [phase])

  useEffect(() => {
    if (phase !== 'playing') return

    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const dt = Math.min(0.033, (now - last) / 1000)
      last = now

      const elapsed = now - startedAt.current
      const pct = Math.min(1, elapsed / RUN_MS)
      setProgress(pct)

      if (pct >= 1) {
        cancelAnimationFrame(frame)
        finish()
        return
      }

      if (now - lastSpawn.current > SPAWN_EVERY) {
        lastSpawn.current = now
        const laneRoll = Math.floor(Math.random() * 3) as Lane
        const makeHeart = Math.random() < 0.55
        const next: Thing = makeHeart
          ? { id: idRef.current++, kind: 'heart', lane: laneRoll, y: -8 }
          : { id: idRef.current++, kind: 'block', lane: laneRoll, y: -8 }
        // Keep first few soft: mostly hearts
        const soft = elapsed < 5000 && Math.random() < 0.7
        const item: Thing = soft
          ? { id: idRef.current++, kind: 'heart', lane: Math.floor(Math.random() * 3) as Lane, y: -8 }
          : next
        thingsRef.current = [...thingsRef.current, item]
      }

      const moved = thingsRef.current
        .map((t) => ({ ...t, y: t.y + SPEED * dt * 0.12 }))
        .filter((t) => t.y < 110)

      const kept: Thing[] = []
      for (const t of moved) {
        const near = t.y > PLAYER_Y - 8 && t.y < PLAYER_Y + 8
        const sameLane = t.lane === laneRef.current
        if (near && sameLane) {
          if (t.kind === 'heart') {
            heartsRef.current += 1
            setHearts(heartsRef.current)
            beep(mutedRef.current, 880, 0.07)
            continue
          }
          if (!jumpingRef.current && now > invulnUntil.current) {
            invulnUntil.current = now + 900
            setHurtFlash(true)
            window.setTimeout(() => setHurtFlash(false), 250)
            beep(mutedRef.current, 180, 0.12)
            // gentle: lose at most 1 heart, never game-over
            if (heartsRef.current > 0) {
              heartsRef.current -= 1
              setHearts(heartsRef.current)
            }
            continue
          }
          if (jumpingRef.current) {
            continue
          }
        }
        kept.push(t)
      }

      thingsRef.current = kept
      setThings(kept)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [phase, finish])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return
      const k = e.key.toLowerCase()
      if (k === 'arrowleft' || k === 'a') {
        e.preventDefault()
        move(-1)
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault()
        move(1)
      } else if (k === 'arrowup' || k === 'w' || k === ' ') {
        e.preventDefault()
        jump()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [move, jump])

  return {
    phase,
    character,
    lane,
    jumping,
    hearts,
    progress,
    things,
    hurtFlash,
    resetRun,
    move,
    jump,
    backToTitle: () => setPhase('title'),
  }
}
