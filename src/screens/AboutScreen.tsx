import { CHECKED_DATE } from '../data/meta'
import { useStore } from '../store'
import { Card } from '../components/ui'

export function AboutScreen() {
  const clearAll = useStore((s) => s.clearAll)
  return (
    <div>
      <h1 className="page-title">關於這個網站</h1>
      <Card title="這個網站在做什麼">
        <p>用簡單的是/否問題，幫長者和家人先了解能不能申請長照服務、外籍看護和身心障礙證明，以及要怎麼申請。</p>
        <p>
          結果只是參考，實際能不能申請、補助多少，要以長照管理中心、勞動部、衛生局和社會局的評估為準。內容在 {CHECKED_DATE}
          對照政府公開資料整理。
        </p>
      </Card>
      <Card title="你的資料">
        <p>你回答的內容只存在你這台手機或電腦裡，不會傳到任何地方，也不用登入。</p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            clearAll()
            alert('已經清除這台裝置上的所有答案。')
          }}
        >
          🗑️ 清除我所有的答案
        </button>
      </Card>
    </div>
  )
}
