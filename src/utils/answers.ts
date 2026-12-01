import type { Question } from '../data/questions'

export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9%]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function isCorrectAnswer(question: Question, value: string): boolean {
  if (question.type === 'choice') {
    return normalizeAnswer(value) === normalizeAnswer(question.correctChoice)
  }

  const normalized = normalizeAnswer(value)
  return question.acceptedAnswers.some(
    (answer) => normalizeAnswer(answer) === normalized,
  )
}
