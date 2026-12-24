import { CHECKED_DATE } from '../data/meta'
import { useStore } from '../store'
import { Card } from '../components/ui'

export function AboutScreen() {
  const clearAll = useStore((s) => s.clearAll)
  return (
    <div>
      <h1 className="page-title">關於這個網站和隱私</h1>

      <Card title="這個網站在做什麼">
        <p>用簡單的是/否問題，幫長者和家人先了解能不能申請長照服務、外籍看護和身心障礙證明，以及要怎麼申請。</p>
      </Card>

      <Card title="使用前請先知道">
        <ul className="bullets">
          <li>這不是政府的網站，是民間整理的說明工具。</li>
          <li>結果只是參考。實際能不能申請、補助多少，要以長照管理中心、勞動部、衛生局和社會局的評估和核定為準。</li>
          <li>這裡不提供醫療建議。身體狀況和用藥，請問醫師、護理師或藥師。</li>
          <li>內容在 {CHECKED_DATE} 對照政府公開資料整理。政府規定可能會改，以各機關最新公告為準。</li>
        </ul>
      </Card>

      <Card title="隱私權說明">
        <ul className="bullets">
          <li>
            <strong>你回答的內容</strong>只存在你這台手機或電腦的瀏覽器裡，不會傳到網站，也不用登入、不用填姓名。
          </li>
          <li>
            <strong>瀏覽人次</strong>：網站下方的數字只記「總共被看了幾次」，不記你是誰，不記電話、地址，也不用 cookie。
          </li>
          <li>
            <strong>網站放在 Cloudflare 上</strong>：和一般網站一樣，Cloudflare 可能為了安全保留基本的連線紀錄（例如連線時間、網路位址），網站不會拿這些資料來辨識你。
          </li>
          <li>
            <strong>按「地圖」</strong>會打開 Google 地圖；按官方網站連結會打開政府網站。這些網站有自己的隱私權政策。
          </li>
          <li>
            <strong>按電話按鈕</strong>是用你的手機撥號，網站看不到你打給誰。
          </li>
          <li>
            <strong>「唸給我聽」</strong>是用你手機或電腦瀏覽器內建的朗讀功能。
          </li>
        </ul>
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

      <Card title="資料來源和著作權">
        <ul className="bullets">
          <li>每一頁下方都列出參考的政府網站和法規連結，內容的權利屬於原發布機關。</li>
          <li>法規條文依著作權法第 9 條，不是著作權保護的對象。</li>
          <li>「Google 地圖」是 Google 的商標；本站只提供連結，和 Google 沒有合作關係。</li>
        </ul>
      </Card>
    </div>
  )
}
