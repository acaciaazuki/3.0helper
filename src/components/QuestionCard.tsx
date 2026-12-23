import { useState } from 'react'
import type { AnswerValue, Question } from '../data/types'
import { SpeakButton } from './ui'

interface Props {
  question: Question
  step: number
  previous?: AnswerValue
  onAnswer: (v: AnswerValue) => void
  onBack?: () => void
}

export function QuestionCard({ question, step, previous, onAnswer, onBack }: Props) {
  const [num, setNum] = useState(previous !== undefined ? String(previous) : '')
  const spoken = [question.text, question.hint].filter(Boolean).join('。')
  const n = Number(num)
  const numOk = num.trim() !== '' && Number.isFinite(n) && n >= (question.min ?? -Infinity) && n <= (question.max ?? Infinity)

  return (
    <section className="question" aria-labelledby={`q-${question.id}`}>
      <p className="question-step">第 {step} 題</p>
      <h2 id={`q-${question.id}`} className="question-text">
        {question.text}
      </h2>
      {question.hint && <p className="question-hint">{question.hint}</p>}
      <SpeakButton text={spoken} />

      {question.kind === 'yesno' && (
        <div className="answers answers-yesno">
          <button type="button" className="btn btn-yes" onClick={() => onAnswer('yes')}>
            是
          </button>
          <button type="button" className="btn btn-no" onClick={() => onAnswer('no')}>
            否
          </button>
          {question.allowUnsure && (
            <button type="button" className="btn btn-unsure" onClick={() => onAnswer('unsure')}>
              不確定
            </button>
          )}
        </div>
      )}

      {question.kind === 'choice' && (
        <div className="answers answers-choice">
          {question.options?.map((o) => (
            <button key={o.value} type="button" className="btn btn-choice" onClick={() => onAnswer(o.value)}>
              <span>{o.label}</span>
              {o.hint && <small>{o.hint}</small>}
            </button>
          ))}
        </div>
      )}

      {question.kind === 'number' && (
        <form
          className="answers answers-number"
          onSubmit={(e) => {
            e.preventDefault()
            if (numOk) onAnswer(n)
          }}
        >
          <label className="number-field">
            <input
              type="number"
              inputMode="numeric"
              pattern="[0-9]*"
              min={question.min}
              max={question.max}
              placeholder={question.placeholder}
              value={num}
              onChange={(e) => setNum(e.target.value)}
              aria-label={question.text}
              autoFocus
            />
            {question.unit && <span>{question.unit}</span>}
          </label>
          <button type="submit" className="btn btn-yes" disabled={!numOk}>
            下一步
          </button>
        </form>
      )}

      {onBack && (
        <button type="button" className="btn-back" onClick={onBack}>
          ← 上一題
        </button>
      )}
    </section>
  )
}
