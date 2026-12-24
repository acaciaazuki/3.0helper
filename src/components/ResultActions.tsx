import type { FlowId } from '../data/types'
import { sameAnswers, useStore } from '../store'
import { EditIcon, FolderIcon, HomeIcon, PrinterIcon, RefreshIcon, SaveIcon } from './Icons'

interface Props {
  flowId: FlowId
  onEdit: () => void
  onRestart: () => void
}

/** 每一種檢測的結果頁最下面都是這幾個按鈕 */
export function ResultActions({ flowId, onEdit, onRestart }: Props) {
  const answers = useStore((s) => s.answers[flowId])
  const saved = useStore((s) => s.saved)
  const saveResult = useStore((s) => s.saveResult)
  const isSaved = saved.some((x) => x.flow === flowId && sameAnswers(x.answers, answers))

  return (
    <div className="no-print">
      <div className="result-buttons">
        <button type="button" className="btn btn-secondary" onClick={onEdit}>
          <EditIcon /> 修改答案
        </button>
        <button type="button" className={`btn btn-secondary${isSaved ? ' is-saved' : ''}`} disabled={isSaved} onClick={() => saveResult(flowId)}>
          {isSaved ? (
            '✓ 已經存好了'
          ) : (
            <>
              <SaveIcon /> 存下這次結果
            </>
          )}
        </button>
        <a className="btn btn-secondary" href="#/">
          <HomeIcon /> 回首頁
        </a>
        <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
          <PrinterIcon /> 列印這個結果
        </button>
        <button type="button" className="btn btn-secondary" onClick={onRestart}>
          <RefreshIcon /> 重新回答
        </button>
      </div>
      <div aria-live="polite">
        {isSaved && (
          <p className="saved-hint">
            <a className="saved-link" href="#/saved">
              <FolderIcon />
              看我存下來的結果（{saved.length} 筆）
            </a>
          </p>
        )}
      </div>
    </div>
  )
}
