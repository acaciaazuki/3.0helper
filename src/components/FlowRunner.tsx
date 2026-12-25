import { PageHead, type HeadTone } from './ui'
import { BuildingIcon, DocIcon, EditIcon, HandsIcon, HomeIcon, ListIcon } from './Icons'
import { useState, type ReactNode } from 'react'
import { FLOWS, answeredPath, editAnswer } from '../data/flows'
import type { Answers, FlowId } from '../data/types'
import { sameAnswers, useStore } from '../store'
import { stopSpeaking } from '../speech'
import { AnswerList } from './AnswerList'
import { QuestionCard } from './QuestionCard'
import { ResultActions } from './ResultActions'

const FLOW_LOOK: Record<FlowId, { tone: HeadTone; icon: ReactNode }> = {
  ltc: { tone: 'mint', icon: <HomeIcon /> },
  carer: { tone: 'apricot', icon: <HandsIcon /> },
  barthel: { tone: 'apricot', icon: <ListIcon /> },
  disability: { tone: 'lavender', icon: <DocIcon /> },
  facility: { tone: 'sand', icon: <BuildingIcon /> },
}

interface Props {
  flowId: FlowId
  intro?: ReactNode
  renderResult: (answers: Answers, actions: ReactNode) => ReactNode
}

/**
 * 修改答案的進度。改到一半的答案只放在 draft，全部答完才存進去，
 * 所以中途離開或按「不改了」，原本的答案都還在。
 */
type Editing = { view: 'list'; changed: boolean } | { view: 'ask'; id: string; first: boolean; draft: Answers; changed: boolean }

/** 一頁一題；答完就顯示結果 */
export function FlowRunner({ flowId, intro, renderResult }: Props) {
  const flow = FLOWS[flowId]
  const answers = useStore((s) => s.answers[flowId])
  const answer = useStore((s) => s.answer)
  const setAnswers = useStore((s) => s.setAnswers)
  const back = useStore((s) => s.back)
  const reset = useStore((s) => s.reset)
  const [editing, setEditing] = useState<Editing | null>(null)

  const nextId = flow.next(answers)
  const path = answeredPath(flow, answers)
  const show = (next: Editing | null) => {
    stopSpeaking()
    setEditing(next)
    window.scrollTo({ top: 0 })
  }

  if (!nextId && editing?.view === 'list') {
    return (
      <AnswerList
        flow={flow}
        answers={answers}
        changed={editing.changed}
        onPick={(id) => show({ view: 'ask', id, first: true, draft: answers, changed: editing.changed })}
        onDone={() => show(null)}
      />
    )
  }

  if (!nextId && editing?.view === 'ask') {
    const { id, first, draft, changed } = editing
    return (
      <div>
        <PageHead title="修改答案" tone="sky" icon={<EditIcon />} />
        {!first && <p className="note">改了答案後，要再多回答這一題。</p>}
        <QuestionCard
          key={id}
          question={flow.questions[id]}
          label={first ? '修改這一題' : '多問一題'}
          previous={draft[id]}
          onAnswer={(v) => {
            const next = editAnswer(flow, draft, id, v)
            if (next.nextId) {
              show({ view: 'ask', id: next.nextId, first: false, draft: next.draft, changed })
              return
            }
            setAnswers(flowId, next.draft)
            show({ view: 'list', changed: changed || !sameAnswers(answers, useStore.getState().answers[flowId]) })
          }}
          onBack={() => show({ view: 'list', changed })}
          backLabel="不改了，回到答案"
        />
      </div>
    )
  }

  if (!nextId) {
    return (
      <div className="result">
        <PageHead title={flow.title} {...FLOW_LOOK[flowId]} />
        {renderResult(
          answers,
          <ResultActions
            flowId={flowId}
            onEdit={() => show({ view: 'list', changed: false })}
            onRestart={() => {
              show(null)
              reset(flowId)
            }}
          />,
        )}
      </div>
    )
  }

  const question = flow.questions[nextId]
  return (
    <div>
      <PageHead title={flow.title} {...FLOW_LOOK[flowId]} />
      {path.length === 0 && intro}
      <QuestionCard
        key={question.id}
        question={question}
        label={`第 ${path.length + 1} 題`}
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
