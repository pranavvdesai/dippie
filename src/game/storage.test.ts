import { beforeEach, describe, expect, it } from 'vitest'
import { loadSaved, saveSaved } from './storage'

describe('cute game storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('loads defaults', () => {
    expect(loadSaved()).toEqual({ bestHearts: 0, muted: false })
  })

  it('saves hearts and mute', () => {
    saveSaved({ bestHearts: 12, muted: true })
    expect(loadSaved()).toEqual({ bestHearts: 12, muted: true })
  })
})
