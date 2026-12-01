const KEY = 'kashu-dan-cute-v2'

export type Saved = {
  bestHearts: number
  muted: boolean
}

export function loadSaved(): Saved {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { bestHearts: 0, muted: false }
    const parsed = JSON.parse(raw) as Partial<Saved>
    return {
      bestHearts: Number(parsed.bestHearts) || 0,
      muted: Boolean(parsed.muted),
    }
  } catch {
    return { bestHearts: 0, muted: false }
  }
}

export function saveSaved(next: Saved) {
  localStorage.setItem(KEY, JSON.stringify(next))
}
