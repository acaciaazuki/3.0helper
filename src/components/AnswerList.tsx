import { PageHead } from './ui'
import { EditIcon } from './Icons'
import { YesNoMark } from './YesNoMark'
import { answerLabel, answeredPath } from '../data/flows'
import type { Answers, Flow } from '../data/types'

interface Props {
  flow: Flow
  answers: Answers
  /** 剛剛有改過答案 */
  changed: boolean
  onPick: (id: string) => void
  onDone: () => void
}

/** 列出答過的每一題，按哪一題就改哪一題 */
export function AnswerList({ flow, answers, changed, onPick, onDone }: Props) {
  const done = (
    <button type="button" className="btn btn-yes" onClick={onDone}>
      {changed ? '看新的結果' : '回到結果'}
    </button>
  )
  return (
    <div>
      <PageHead title="修改答案" tone="sky" icon={<EditIcon />} />
      {changed ? (
        <div className="edited-note">
          <p role="status">✓ 答案改好了。還要改的話，再按那一題。</p>
          {done}
        </div>
      ) : (
        <p className="intro">想改哪一題，就按那一題。</p>
      )}
      <ol className="answer-list">
        {answeredPath(flow, answers).map((id) => (
          <li key={id}>
            <button type="button" className="answer-row" onClick={() => onPick(id)}>
              <span className="answer-row-text">
                <span>{flow.questions[id].text}</span>
                <strong className="yn-inline">
                  {flow.questions[id].kind === 'yesno' && <YesNoMark value={answers[id]!} />}
                  {answerLabel(flow.questions[id], answers[id]!)}
                </strong>
              </span>
              <span className="answer-row-edit">修改</span>
            </button>
          </li>
        ))}
      </ol>
      {done}
    </div>
  )
}
