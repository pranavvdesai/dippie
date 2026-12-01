import { useEffect, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import type { Question } from '../data/questions'

type Props = {
  question: Question
  step: number
  total: number
  feedback: string | null
  isAdvancing: boolean
  onSubmit: (value: string) => boolean
}

export function CheckpointCard({
  question,
  step,
  total,
  feedback,
  isAdvancing,
  onSubmit,
}: Props) {
  const [typed, setTyped] = useState('')
  const [selected, setSelected] = useState<string | null>(null)

  useEffect(() => {
    setTyped('')
    setSelected(null)
  }, [question.id])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const value = question.type === 'choice' ? selected ?? '' : typed
    if (!value.trim() || isAdvancing) return
    onSubmit(value)
  }

  return (
    <motion.form
      className="checkpoint-card"
      onSubmit={handleSubmit}
      key={question.id}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      aria-labelledby="checkpoint-title"
    >
      <p className="step-label">
        Checkpoint {step} of {total}
      </p>
      <h3 id="checkpoint-title">{question.prompt}</h3>

      {question.type === 'typed' ? (
        <label className="field">
          <span className="sr-only">Your answer</span>
          <input
            type="text"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={question.placeholder ?? 'Type your answer…'}
            autoComplete="off"
            disabled={isAdvancing}
          />
        </label>
      ) : (
        <div className="choices" role="radiogroup" aria-label="Answer choices">
          {question.choices.map((choice) => (
            <button
              key={choice}
              type="button"
              className={`choice-btn ${selected === choice ? 'selected' : ''}`}
              onClick={() => setSelected(choice)}
              aria-pressed={selected === choice}
              disabled={isAdvancing}
            >
              {choice}
            </button>
          ))}
        </div>
      )}

      {feedback && (
        <p
          className={`feedback ${feedback.startsWith('Perfect') ? 'good' : 'hint'}`}
          role="status"
        >
          {feedback}
        </p>
      )}

      <button
        type="submit"
        className="primary-btn"
        disabled={
          isAdvancing ||
          (question.type === 'typed' ? !typed.trim() : !selected)
        }
      >
        {isAdvancing ? 'Walking…' : 'Answer'}
      </button>
    </motion.form>
  )
}
