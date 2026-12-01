import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../data/questions'
import { isCorrectAnswer, normalizeAnswer } from './answers'

describe('normalizeAnswer', () => {
  it('trims, lowercases, and collapses spacing', () => {
    expect(normalizeAnswer('  Sanju   Samson ')).toBe('sanju samson')
  })

  it('keeps percent signs for love answers', () => {
    expect(normalizeAnswer('Infinite%')).toBe('infinite%')
  })
})

describe('isCorrectAnswer', () => {
  const byId = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]))

  it('accepts typed variants for cricket player and comfort food', () => {
    expect(isCorrectAnswer(byId['cricket-player'], 'Sanju Samson')).toBe(true)
    expect(isCorrectAnswer(byId['cricket-player'], 'sanju')).toBe(true)
    expect(isCorrectAnswer(byId['comfort-food'], 'Dal Chawal')).toBe(true)
    expect(isCorrectAnswer(byId['comfort-food'], 'pizza')).toBe(false)
  })

  it('accepts Atacama desert and dessert spellings', () => {
    expect(isCorrectAnswer(byId.atacama, 'Atacama Desert')).toBe(true)
    expect(isCorrectAnswer(byId.atacama, 'atacama dessert')).toBe(true)
  })

  it('checks multiple choice answers', () => {
    expect(isCorrectAnswer(byId['free-time'], 'play cricket')).toBe(true)
    expect(isCorrectAnswer(byId['free-time'], 'sleep')).toBe(false)
    expect(isCorrectAnswer(byId['love-amount'], 'infinite%')).toBe(true)
  })

  it('accepts typed Spider-Man variants', () => {
    expect(isCorrectAnswer(byId.become, 'Spider-Man')).toBe(true)
    expect(isCorrectAnswer(byId.become, 'spiderman')).toBe(true)
    expect(isCorrectAnswer(byId.become, 'spider man')).toBe(true)
    expect(isCorrectAnswer(byId.become, 'batman')).toBe(false)
  })

  it('accepts Deepshree variants for bestfriend and heroine', () => {
    expect(isCorrectAnswer(byId.bestfriend, 'Deepshree')).toBe(true)
    expect(isCorrectAnswer(byId.bestfriend, 'DP')).toBe(true)
    expect(isCorrectAnswer(byId.heroine, 'deep shree')).toBe(true)
    expect(isCorrectAnswer(byId.color, 'Navy Blue')).toBe(true)
  })
})
