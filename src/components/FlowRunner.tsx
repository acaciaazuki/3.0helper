import type { ReactNode } from 'react'
import { FLOWS, answeredPath } from '../data/flows'
import type { Answers, FlowId } from '../data/types'
import { useStore } from '../store'
import { stopSpeaking } from '../speech'
import { QuestionCard } from './QuestionCard'

interface Props {
  flowId: FlowId
  intro?: ReactNode
  renderResult: (answers: Answers, restart: () => void) => ReactNode
}

/** 一頁一題；答完就顯示結果 */
export function FlowRunner({ flowId, intro, renderResult }: Props) {
  const flow = FLOWS[flowId]
  const answers = useStore((s) => s.answers[flowId])
  const answer = useStore((s) => s.answer)
  const back = useStore((s) => s.back)
  const reset = useStore((s) => s.reset)

  const nextId = flow.next(answers)
  const path = answeredPath(flow, answers)
  const restart = () => {
    stopSpeaking()
    reset(flowId)
    window.scrollTo({ top: 0 })
  }

  if (!nextId) {
    return (
      <div className="result">
        <h1 className="page-title">{flow.title}</h1>
        {renderResult(answers, restart)}
      </div>
    )
  }

  const question = flow.questions[nextId]
  return (
    <div>
      <h1 className="page-title">{flow.title}</h1>
      {path.length === 0 && intro}
      <QuestionCard
        key={question.id}
        question={question}
        step={path.length + 1}
        previous={answers[question.id]}
        onAnswer={(v) => {
          stopSpeaking()
          answer(flowId, question.id, v)
          window.scrollTo({ top: 0 })
        }}
        onBack={
          path.length > 0
            ? () => {
                stopSpeaking()
                back(flowId)
              }
            : undefined
        }
      />
    </div>
  )
}
