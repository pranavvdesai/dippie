import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QUESTIONS, STORAGE_KEY } from '../data/questions'
import { useJourney } from './useJourney'

describe('useJourney', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts on landing and begins the journey', () => {
    const { result } = renderHook(() => useJourney())
    expect(result.current.phase).toBe('landing')

    act(() => {
      result.current.beginJourney()
    })

    expect(result.current.phase).toBe('journey')
    expect(result.current.currentQuestion?.id).toBe(QUESTIONS[0].id)
  })

  it('keeps the same question on wrong answers and advances on correct ones', () => {
    const { result } = renderHook(() => useJourney())

    act(() => {
      result.current.beginJourney()
    })

    act(() => {
      const ok = result.current.submitAnswer('wrong')
      expect(ok).toBe(false)
    })
    expect(result.current.currentIndex).toBe(0)
    expect(result.current.feedback).toContain('Hint')

    act(() => {
      result.current.submitAnswer('Sanju Samson')
    })

    act(() => {
      vi.runAllTimers()
    })

    expect(result.current.currentIndex).toBe(1)
    expect(result.current.completedIds).toContain('cricket-player')
  })

  it('restores progress from localStorage', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        phase: 'journey',
        currentIndex: 3,
        completedIds: ['cricket-player', 'comfort-food', 'atacama'],
      }),
    )

    const { result } = renderHook(() => useJourney())
    expect(result.current.phase).toBe('journey')
    expect(result.current.currentIndex).toBe(3)
    expect(result.current.completedIds).toHaveLength(3)
    expect(result.current.currentQuestion?.id).toBe('free-time')
  })

  it('reaches finale after all questions and can replay', () => {
    const { result } = renderHook(() => useJourney())

    act(() => {
      result.current.beginJourney()
    })

    const answers = [
      'Sanju Samson',
      'daal chawal',
      'atacama desert',
      'play cricket',
      'infinite%',
      'Spider-Man',
      'Deepshree',
      'navy blue',
      'Deepshree',
    ]

    for (const answer of answers) {
      act(() => {
        const ok = result.current.submitAnswer(answer)
        expect(ok).toBe(true)
      })
      act(() => {
        vi.runAllTimers()
      })
    }

    expect(result.current.phase).toBe('finale')
    expect(result.current.completedIds).toHaveLength(9)

    act(() => {
      result.current.replay()
    })

    expect(result.current.phase).toBe('landing')
    expect(result.current.completedIds).toHaveLength(0)
    expect(result.current.currentIndex).toBe(0)

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(saved.phase).toBe('landing')
    expect(saved.completedIds).toEqual([])
  })
})
