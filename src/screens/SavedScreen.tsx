import { PageHead } from '../components/ui'
import { FolderIcon } from '../components/Icons'
import { FLOWS, answeredPath } from '../data/flows'
import { resultHeadline } from '../data/results'
import { go } from '../router'
import { sameAnswers, useStore, type SavedResult } from '../store'

const savedTime = (iso: string) =>
  new Date(iso).toLocaleString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/** 我的紀錄：存下來的結果，可以打開或刪除 */
export function SavedScreen() {
  const saved = useStore((s) => s.saved)
  const removeSaved = useStore((s) => s.removeSaved)
  const setAnswers = useStore((s) => s.setAnswers)

  const open = (item: SavedResult) => {
    const { answers, saved: all } = useStore.getState()
    const now = answers[item.flow]
    // 目前的答案還沒存，打開舊的會蓋掉，先問一聲
    const unsaved = answeredPath(FLOWS[item.flow], now).length > 0 && !all.some((x) => x.flow === item.flow && sameAnswers(x.answers, now))
    if (unsaved && !window.confirm(`「${FLOWS[item.flow].title}」有還沒存的答案，打開這筆紀錄後就會不見。要打開嗎？`)) return
    setAnswers(item.flow, item.answers)
    go(`/${item.flow}`)
  }

  return (
    <div>
      <PageHead title="我的紀錄" tone="sky" icon={<FolderIcon />} />
      {saved.length === 0 ? (
        <p className="empty-box">還沒有存任何結果。回答完問題後，在結果頁最下面按「存下這次結果」。</p>
      ) : (
        <>
          <p className="intro">
            存下來的結果只放在這台手機或電腦裡。清除瀏覽器資料，或很久沒打開這個網站，紀錄可能會不見，重要的結果請印出來。
          </p>
          {saved.map((item) => (
            <section className="card" key={item.id}>
              <p className="small">{FLOWS[item.flow].title}</p>
              <h2 className="saved-headline">{resultHeadline(item.flow, item.answers)}</h2>
              <p className="small">{savedTime(item.savedAt)} 存的</p>
              <div className="saved-buttons">
                <button type="button" className="btn btn-secondary" onClick={() => open(item)}>
                  打開結果
                </button>
                <button
                  type="button"
                  className="btn btn-delete"
                  onClick={() => {
                    if (window.confirm('要刪除這筆紀錄嗎？刪除後就找不回來了。')) removeSaved(item.id)
                  }}
                >
                  刪除
                </button>
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  )
}
