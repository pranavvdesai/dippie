import type { CharacterId, Preferences, SavedProgress, StageId } from './types'

const KEY = 'kashu-dan-runner-v1'

const defaultPrefs: Preferences = {
  muted: false,
  reducedMotion: false,
}

const defaultProgress: SavedProgress = {
  bestScore: 0,
  bestHearts: 0,
  highestStageUnlocked: 1,
  lastCharacter: null,
  prefs: defaultPrefs,
}

function clampStage(value: number): StageId {
  return Math.max(1, Math.min(5, Math.round(value))) as StageId
}

export function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...defaultProgress, prefs: { ...defaultPrefs } }
    const parsed = JSON.parse(raw) as Partial<SavedProgress>
    return {
      bestScore: Number(parsed.bestScore) || 0,
      bestHearts: Number(parsed.bestHearts) || 0,
      highestStageUnlocked: clampStage(Number(parsed.highestStageUnlocked) || 1),
      lastCharacter:
        parsed.lastCharacter === 'kashu' || parsed.lastCharacter === 'dan'
          ? parsed.lastCharacter
          : null,
      prefs: {
        muted: Boolean(parsed.prefs?.muted),
        reducedMotion: Boolean(parsed.prefs?.reducedMotion),
      },
    }
  } catch {
    return { ...defaultProgress, prefs: { ...defaultPrefs } }
  }
}

export function saveProgress(next: SavedProgress) {
  localStorage.setItem(KEY, JSON.stringify(next))
}

export function recordRunResult(input: {
  score: number
  hearts: number
  stageReached: StageId
  character: CharacterId
  prefs: Preferences
}): SavedProgress {
  const prev = loadProgress()
  const merged: SavedProgress = {
    bestScore: Math.max(prev.bestScore, input.score),
    bestHearts: Math.max(prev.bestHearts, input.hearts),
    highestStageUnlocked: clampStage(
      Math.max(prev.highestStageUnlocked, input.stageReached),
    ),
    lastCharacter: input.character,
    prefs: input.prefs,
  }
  saveProgress(merged)
  return merged
}

export function savePrefs(prefs: Preferences): SavedProgress {
  const prev = loadProgress()
  const merged = { ...prev, prefs }
  saveProgress(merged)
  return merged
}
