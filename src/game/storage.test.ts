import { beforeEach, describe, expect, it } from 'vitest'
import { loadProgress, recordRunResult, savePrefs } from './storage'

describe('game storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('loads defaults when empty', () => {
    const progress = loadProgress()
    expect(progress.bestScore).toBe(0)
    expect(progress.highestStageUnlocked).toBe(1)
    expect(progress.lastCharacter).toBeNull()
  })

  it('records best score and unlocks stages', () => {
    const saved = recordRunResult({
      score: 1200,
      hearts: 18,
      stageReached: 3,
      character: 'kashu',
      prefs: { muted: false, reducedMotion: true },
    })
    expect(saved.bestScore).toBe(1200)
    expect(saved.bestHearts).toBe(18)
    expect(saved.highestStageUnlocked).toBe(3)
    expect(saved.lastCharacter).toBe('kashu')
    expect(saved.prefs.reducedMotion).toBe(true)
  })

  it('keeps the higher best score', () => {
    recordRunResult({
      score: 900,
      hearts: 4,
      stageReached: 2,
      character: 'dan',
      prefs: { muted: true, reducedMotion: false },
    })
    const saved = recordRunResult({
      score: 400,
      hearts: 10,
      stageReached: 2,
      character: 'dan',
      prefs: { muted: true, reducedMotion: false },
    })
    expect(saved.bestScore).toBe(900)
    expect(saved.bestHearts).toBe(10)
  })

  it('saves preferences', () => {
    const saved = savePrefs({ muted: true, reducedMotion: true })
    expect(saved.prefs.muted).toBe(true)
    expect(loadProgress().prefs.reducedMotion).toBe(true)
  })
})
