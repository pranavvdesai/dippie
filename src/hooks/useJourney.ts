import { useCallback, useEffect, useMemo, useState } from 'react'
import { QUESTIONS, STORAGE_KEY } from '../data/questions'
import { isCorrectAnswer } from '../utils/answers'

export type Phase = 'landing' | 'journey' | 'finale'

type PersistedState = {
  phase: Phase
  currentIndex: number
  completedIds: string[]
}

const defaultState: PersistedState = {
  phase: 'landing',
  currentIndex: 0,
  completedIds: [],
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState
    const parsed = JSON.parse(raw) as Partial<PersistedState>
    return {
      phase: parsed.phase ?? 'landing',
      currentIndex: Math.min(
        Math.max(parsed.currentIndex ?? 0, 0),
        QUESTIONS.length,
      ),
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds
        : [],
    }
  } catch {
    return defaultState
  }
}

export function useJourney() {
  const [state, setState] = useState<PersistedState>(() => loadState())
  const [feedback, setFeedback] = useState<string | null>(null)
  const [isAdvancing, setIsAdvancing] = useState(false)
  const [stayHere, setStayHere] = useState(false)

  const [audioPrimed, setAudioPrimed] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const currentQuestion = useMemo(() => {
    if (state.currentIndex >= QUESTIONS.length) return null
    return QUESTIONS[state.currentIndex]
  }, [state.currentIndex])

  const progress = state.completedIds.length / QUESTIONS.length
  const chapterId = currentQuestion?.chapter ?? 'mountain'

  const beginJourney = useCallback(() => {
    setFeedback(null)
    setAudioPrimed(true)
    setState((prev) => ({
      ...prev,
      phase: 'journey',
      currentIndex: prev.completedIds.length,
    }))
  }, [])

  const submitAnswer = useCallback(
    (value: string) => {
      if (!currentQuestion || isAdvancing) return false

      if (!isCorrectAnswer(currentQuestion, value)) {
        setFeedback(currentQuestion.hint)
        return false
      }

      setFeedback('Perfect. Walk a little closer…')
      setIsAdvancing(true)

      window.setTimeout(() => {
        setState((prev) => {
          const nextIndex = prev.currentIndex + 1
          const completedIds = prev.completedIds.includes(currentQuestion.id)
            ? prev.completedIds
            : [...prev.completedIds, currentQuestion.id]

          if (nextIndex >= QUESTIONS.length) {
            return {
              ...prev,
              currentIndex: nextIndex,
              completedIds,
              phase: 'finale',
            }
          }

          return {
            ...prev,
            currentIndex: nextIndex,
            completedIds,
            phase: 'journey',
          }
        })
        setFeedback(null)
        setIsAdvancing(false)
      }, 750)

      return true
    },
    [currentQuestion, isAdvancing],
  )

  const replay = useCallback(() => {
    setFeedback(null)
    setIsAdvancing(false)
    setStayHere(false)
    setState({
      phase: 'landing',
      currentIndex: 0,
      completedIds: [],
    })
  }, [])

  const stay = useCallback(() => {
    setStayHere(true)
  }, [])

  return {
    phase: state.phase,
    currentIndex: state.currentIndex,
    completedIds: state.completedIds,
    currentQuestion,
    chapterId,
    progress,
    feedback,
    isAdvancing,
    stayHere,
    audioPrimed,
    totalQuestions: QUESTIONS.length,
    beginJourney,
    submitAnswer,
    replay,
    stay,
  }
}
