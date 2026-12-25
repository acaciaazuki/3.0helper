import { CalculatorIcon, Ico, ListIcon, TileArrow } from '../components/Icons'
import { Card, Sources, PageHead } from '../components/ui'
import { SOURCES } from '../data/meta'
import { COST_FOCUS_KEY } from './CostScreen'

const SERVICES = [
  {
    title: '照顧及專業服務',
    focus: 'cost-care',
    desc: '照顧服務員到家幫忙洗澡、備餐、陪看醫生、代購；去日間照顧中心或家庭托顧；治療師、營養師、護理師到家指導。',
  },
  {
    title: '交通接送',
    focus: 'cost-transport',
    desc: '載去看醫生、復健或洗腎。',
  },
  {
    title: '輔具和居家無障礙',
    focus: 'cost-aids',
    desc: '輪椅、助行器、洗澡椅、浴室扶手、斜坡等。氣墊床、輪椅座墊、輪椅附加功能等，額度內不用付。115 年 7 月起也可以改選智慧科技輔具租賃。',
  },
  {
    title: '喘息服務',
    focus: 'cost-respite',
    desc: '讓照顧的家人休息：請人到家代班、白天去日照中心，或短暫住進機構。',
  },
]

export function ServicesScreen() {
  return (
    <div>
      <PageHead title="長照有哪些服務？" lead={<>評估通過後，政府依長照等級（第 1 到 8 級，數字越大代表越需要照顧）給 4 種補助額度。額度內第一類不用付，第二類和第三類付一部分。每一種都可以按「算算看」。</>} tone="mint" icon={<ListIcon />} />

      <nav className="next-links" aria-label="依長照等級找服務">
        <a className="tile" href="#/levels">
          <span className="tile-text">
            <strong>已經知道長照等級？</strong>
            <small>選等級，看補助多少、能用哪些服務</small>
          </span>
          <TileArrow />
        </a>
      </nav>

      <ul className="service-cards">
        {SERVICES.map((s, i) => (
          <li key={s.title} className="card">
            <h3>
              {i + 1}. {s.title}
            </h3>
            <p>{s.desc}</p>
            <a className="btn btn-secondary calc-link" href="#/cost" onClick={() => sessionStorage.setItem(COST_FOCUS_KEY, s.focus)}>
              <Ico><CalculatorIcon /></Ico>算算看自己要付多少
            </a>
          </li>
        ))}
      </ul>

      <Card title="照服員可以幫忙什麼？">
        <p className="small">照服員就是「照顧服務員」，受過訓練、到家裡幫忙照顧的人。</p>
        <ul className="bullets">
          <li>洗澡、擦澡、洗頭、換衣服，或叫到宅沐浴車</li>
          <li>起床、上下床、上廁所、換尿布</li>
          <li>煮飯、準備管灌飲食、餵飯或灌食</li>
          <li>量血壓體溫、翻身拍背、活動手腳、扶上下樓梯、看顧安全、巡視</li>
          <li>陪看醫生、陪散步或辦事、在家陪伴聊天</li>
          <li>打掃「他自己」的房間、洗「他自己」的衣服、代購代領代送</li>
          <li>受過訓練、經過核定才能做：管路清潔、驗血糖、通便、分藥、抽痰</li>
        </ul>
      </Card>

      <Card title="照服員不能做什麼？">
        <ul className="bullets">
          <li>醫療的事：換鼻胃管、尿管、氣切管，打針，傷口換藥，自己調整藥量或決定怎麼治療（要找醫師、護理師或藥師）</li>
          <li>全家的家事：打掃其他家人的房間、全家大掃除、照顧其他家人</li>
          <li>照顧計畫（個管員幫你排好的服務清單）以外的要求：借錢、代買菸酒等</li>
        </ul>
        <p className="small">照服員只做照顧計畫裡核定的項目。想多加服務，請找個案管理員（幫你安排服務的人）調整。</p>
      </Card>

      <Card title="家裡有請外籍看護">
        <p>還是可以申請長照，但照顧及專業服務只能用額度的 30%，而且不能用照服員到家的居家服務。可以用專業服務、日照、家庭托顧和喘息服務，第 5 級以上也可以用到宅沐浴車。</p>
      </Card>

      <Card title="需要住進長照機構">
        <p>長照 3.0 起，住在住宿式長照機構、長照等級第 4 級以上（或身障證明中度以上）的人，每月補助最多 15,000 元，一年最多 180,000 元。當月住滿一半以上的天數，才算 1 個月。</p>
        <a className="btn btn-secondary facility-link" href="#/facility">
          找適合的機構
        </a>
      </Card>

      <Sources list={SOURCES.ltc} />
    </div>
  )
}
