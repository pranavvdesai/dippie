import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { playReunionMusic, playSfx, primeAudio, setMuted, stopMusic } from './audio'
import {
  advanceStage,
  createRuntime,
  requestJump,
  requestLane,
  requestSlide,
  snapshotOf,
  stepRuntime,
  type Runtime,
  type RuntimeSnapshot,
} from './runtime'
import { getStage } from './stages'
import { loadProgress, recordRunResult, savePrefs } from './storage'
import type {
  CharacterId,
  GamePhase,
  Preferences,
  SavedProgress,
  StageId,
} from './types'
import { useInput, type InputCommand } from './useInput'

const UI_TICK_MS = 50

export function useGame() {
  const [phase, setPhase] = useState<GamePhase>('title')
  const [character, setCharacter] = useState<CharacterId | null>(null)
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress())
  const [prefs, setPrefs] = useState<Preferences>(() => loadProgress().prefs)
  const [snapshot, setSnapshot] = useState<RuntimeSnapshot | null>(null)
  const [webglOk, setWebglOk] = useState(true)
  const [musicBlocked, setMusicBlocked] = useState(false)

  const runtimeRef = useRef<Runtime | null>(null)
  const phaseRef = useRef(phase)
  phaseRef.current = phase

  useEffect(() => {
    setMuted(prefs.muted)
  }, [prefs.muted])

  const publish = useCallback(() => {
    if (runtimeRef.current) {
      setSnapshot(snapshotOf(runtimeRef.current))
    }
  }, [])

  const beginWithCharacter = useCallback(
    async (id: CharacterId) => {
      await primeAudio()
      playSfx('ui')
      setCharacter(id)
      setProgress((prev) => {
        const next = { ...prev, lastCharacter: id, prefs }
        return next
      })
      setPhase('intro')
    },
    [prefs],
  )

  const continueFromIntro = useCallback(() => {
    playSfx('ui')
    setPhase('briefing')
  }, [])

  const startRun = useCallback(
    (stageId: StageId = 1) => {
      if (!character) return
      playSfx('stage')
      stopMusic()
      runtimeRef.current = createRuntime(character, stageId)
      setPhase('playing')
      publish()
    },
    [character, publish],
  )

  const toggleMute = useCallback(() => {
    setPrefs((prev) => {
      const next = { ...prev, muted: !prev.muted }
      setMuted(next.muted)
      const saved = savePrefs(next)
      setProgress(saved)
      return next
    })
    playSfx('ui')
  }, [])

  const toggleReducedMotion = useCallback(() => {
    setPrefs((prev) => {
      const next = { ...prev, reducedMotion: !prev.reducedMotion }
      const saved = savePrefs(next)
      setProgress(saved)
      return next
    })
    playSfx('ui')
  }, [])

  const persistRun = useCallback(
    (runtime: Runtime, stageReached: StageId) => {
      if (!character) return
      const saved = recordRunResult({
        score: Math.floor(runtime.score),
        hearts: runtime.hearts,
        stageReached,
        character,
        prefs,
      })
      setProgress(saved)
    },
    [character, prefs],
  )

  const handleStageClear = useCallback(() => {
    const runtime = runtimeRef.current
    if (!runtime || !character) return
    playSfx('stage')
    persistRun(runtime, runtime.stageId)
    setPhase('stageClear')
    publish()
  }, [character, persistRun, publish])

  const continueNextStage = useCallback(() => {
    const runtime = runtimeRef.current
    if (!runtime) return
    playSfx('ui')
    runtimeRef.current = advanceStage(runtime)
    setPhase('playing')
    publish()
  }, [publish])

  const handleReunion = useCallback(async () => {
    const runtime = runtimeRef.current
    if (!runtime || !character) return
    playSfx('reunion')
    persistRun(runtime, 5)
    setPhase('reunion')
    publish()
    const ok = await playReunionMusic()
    setMusicBlocked(!ok && !prefs.muted)
  }, [character, persistRun, prefs.muted, publish])

  const handleDeath = useCallback(() => {
    const runtime = runtimeRef.current
    if (!runtime || !character) return
    playSfx('hit')
    persistRun(runtime, runtime.stageId)
    setPhase('gameover')
    publish()
  }, [character, persistRun, publish])

  const pause = useCallback(() => {
    if (phaseRef.current !== 'playing') return
    playSfx('ui')
    setPhase('paused')
  }, [])

  const resume = useCallback(() => {
    playSfx('ui')
    setPhase('playing')
  }, [])

  const restartStage = useCallback(() => {
    if (!character || !runtimeRef.current) return
    playSfx('ui')
    const stageId = runtimeRef.current.stageId
    const score = runtimeRef.current.score * 0 // fresh stage score keep hearts? better full restart of stage with score carry optional
    runtimeRef.current = createRuntime(character, stageId)
    // Keep accumulated score from previous stages approximately by using progress best? Simpler: restart whole run from stage 1 if from gameover, or same stage from pause.
    void score
    setPhase('playing')
    publish()
  }, [character, publish])

  const restartRun = useCallback(() => {
    if (!character) return
    playSfx('ui')
    stopMusic()
    runtimeRef.current = createRuntime(character, 1)
    setPhase('playing')
    publish()
  }, [character, publish])

  const backToTitle = useCallback(() => {
    playSfx('ui')
    stopMusic()
    runtimeRef.current = null
    setSnapshot(null)
    setCharacter(null)
    setPhase('title')
    setMusicBlocked(false)
  }, [])

  const onCommand = useCallback(
    (cmd: InputCommand) => {
      const runtime = runtimeRef.current
      if (cmd === 'pause') {
        if (phaseRef.current === 'playing') pause()
        else if (phaseRef.current === 'paused') resume()
        return
      }
      if (cmd === 'restart') {
        if (phaseRef.current === 'gameover' || phaseRef.current === 'paused') {
          restartRun()
        }
        return
      }
      if (phaseRef.current !== 'playing' || !runtime) return
      if (cmd === 'left' && requestLane(runtime, -1)) playSfx('lane')
      if (cmd === 'right' && requestLane(runtime, 1)) playSfx('lane')
      if (cmd === 'jump' && requestJump(runtime)) playSfx('jump')
      if (cmd === 'slide' && requestSlide(runtime)) playSfx('slide')
    },
    [pause, resume, restartRun],
  )

  useInput({
    onCommand,
    enabled:
      phase === 'playing' ||
      phase === 'paused' ||
      phase === 'gameover',
  })

  // Simulation loop
  useEffect(() => {
    if (phase !== 'playing') return
    let frame = 0
    let last = performance.now()
    let uiAcc = 0

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const rawDt = Math.min(0.05, (now - last) / 1000)
      last = now
      const dt = prefs.reducedMotion ? rawDt * 0.85 : rawDt
      const runtime = runtimeRef.current
      if (!runtime) return

      const events = stepRuntime(runtime, dt)
      if (events.heart) playSfx('heart')
      if (events.power) playSfx('power')
      if (events.shield) playSfx('shield')
      if (events.villain) playSfx('villain')
      if (events.hit) {
        handleDeath()
        return
      }
      if (events.reunion) {
        void handleReunion()
        return
      }
      if (events.stageClear) {
        handleStageClear()
        return
      }

      uiAcc += rawDt * 1000
      if (uiAcc >= UI_TICK_MS) {
        uiAcc = 0
        publish()
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [
    phase,
    prefs.reducedMotion,
    handleDeath,
    handleReunion,
    handleStageClear,
    publish,
  ])

  // Pause on blur
  useEffect(() => {
    const onBlur = () => {
      if (phaseRef.current === 'playing') setPhase('paused')
    }
    window.addEventListener('blur', onBlur)
    return () => window.removeEventListener('blur', onBlur)
  }, [])

  const stage = useMemo(
    () => getStage(snapshot?.stageId ?? 1),
    [snapshot?.stageId],
  )

  return {
    phase,
    character,
    progress,
    prefs,
    snapshot,
    stage,
    webglOk,
    musicBlocked,
    setWebglOk,
    beginWithCharacter,
    continueFromIntro,
    startRun,
    continueNextStage,
    pause,
    resume,
    restartStage,
    restartRun,
    backToTitle,
    toggleMute,
    toggleReducedMotion,
    onCommand,
    setMusicBlocked,
    retryMusic: async () => {
      const ok = await playReunionMusic()
      setMusicBlocked(!ok)
    },
  }
}

export type GameController = ReturnType<typeof useGame>
