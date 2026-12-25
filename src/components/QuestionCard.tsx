import { useState } from 'react'
import type { AnswerValue, Question } from '../data/types'
import { SpeakButton } from './ui'
import { YesNoMark } from './YesNoMark'

interface Props {
  question: Question
  /** 題目上方的小字，例如「第 3 題」 */
  label: string
  /** 修改答案時，標出上次選的 */
  previous?: AnswerValue
  onAnswer: (v: AnswerValue) => void
  onBack?: () => void
  backLabel?: string
}

function Chosen() {
  return <small className="chosen-note">✓ 上次選的</small>
}

export function QuestionCard({ question, label, previous, onAnswer, onBack, backLabel = '上一題' }: Props) {
  const [num, setNum] = useState(previous !== undefined ? String(previous) : '')
  const spoken = [question.text, question.hint].filter(Boolean).join('。')
  const n = Number(num)
  const pressed = (v: AnswerValue) => (previous === undefined ? undefined : previous === v)
  const numOk = num.trim() !== '' && Number.isFinite(n) && n >= (question.min ?? -Infinity) && n <= (question.max ?? Infinity)

  return (
    <section className="question" aria-labelledby={`q-${question.id}`}>
      <p className="question-step">{label}</p>
      <h2 id={`q-${question.id}`} className="question-text">
        {question.text}
      </h2>
      {question.hint && <p className="question-hint">{question.hint}</p>}
      <SpeakButton text={spoken} />

      {question.kind === 'yesno' && (
        <div className="answers answers-yesno">
          <button type="button" className="btn btn-yes" aria-pressed={pressed('yes')} onClick={() => onAnswer('yes')}>
            <span className="yn-label">
              <YesNoMark value="yes" />
              是
            </span>
            {previous === 'yes' && <Chosen />}
          </button>
          <button type="button" className="btn btn-no" aria-pressed={pressed('no')} onClick={() => onAnswer('no')}>
            <span className="yn-label">
              <YesNoMark value="no" />
              否
            </span>
            {previous === 'no' && <Chosen />}
          </button>
          {question.allowUnsure && (
            <button type="button" className="btn btn-unsure" aria-pressed={pressed('unsure')} onClick={() => onAnswer('unsure')}>
              <span className="yn-label">
                <YesNoMark value="unsure" />
                不確定
              </span>
              {previous === 'unsure' && <Chosen />}
            </button>
          )}
        </div>
      )}

      {question.kind === 'choice' && (
        <div className="answers answers-choice">
          {question.options?.map((o) => (
            <button key={o.value} type="button" className="btn btn-choice" aria-pressed={pressed(o.value)} onClick={() => onAnswer(o.value)}>
              <span>{o.label}</span>
              {o.hint && <small>{o.hint}</small>}
              {previous === o.value && <Chosen />}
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
            {previous === undefined ? '下一步' : '改好了'}
          </button>
        </form>
      )}

      {onBack && (
        <button type="button" className="btn-back" onClick={onBack}>
          ← {backLabel}
        </button>
      )}
    </section>
  )
}
