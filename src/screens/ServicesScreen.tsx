import { Card, Sources } from '../components/ui'
import { SOURCES } from '../data/meta'

const SERVICES = [
  {
    title: '照顧及專業服務',
    desc: '照顧服務員到家幫忙洗澡、備餐、陪看醫生、代購；去日間照顧中心或家庭托顧；治療師、營養師、護理師到家指導。',
    limit: '每月 10,020 元（第 2 級）到 36,180 元（第 8 級）',
  },
  {
    title: '交通接送',
    desc: '載去看醫生、復健或洗腎。',
    limit: '每月 1,680 到 2,400 元，依住的縣市',
  },
  {
    title: '輔具和居家無障礙',
    desc: '輪椅、助行器、洗澡椅、浴室扶手、斜坡等。115 年 7 月起另有智慧科技輔具租賃。',
    limit: '每 3 年 40,000 元',
  },
  {
    title: '喘息服務',
    desc: '讓照顧的家人休息：請人到家代班、白天去日照中心，或短暫住進機構。',
    limit: '每年 32,340 元（第 7、8 級 48,510 元）',
  },
]

export function ServicesScreen() {
  return (
    <div>
      <h1 className="page-title">長照有哪些服務？</h1>
      <p className="intro">評估通過後，政府依長照等級給 4 種補助額度。額度內自己只付一小部分。</p>

      <ul className="service-cards">
        {SERVICES.map((s, i) => (
          <li key={s.title} className="card">
            <h3>
              {i + 1}. {s.title}
            </h3>
            <p>{s.desc}</p>
            <p className="service-limit">補助額度：{s.limit}</p>
          </li>
        ))}
      </ul>
      <a className="btn btn-secondary" href="#/cost">
        🧮 試算每種服務自己要付多少
      </a>

      <Card title="照服員可以幫忙什麼？">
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
          <li>照顧計畫以外的要求：借錢、代買菸酒等</li>
        </ul>
        <p className="small">照服員只做照顧計畫裡核定的項目。想多加服務，請找個案管理員調整。</p>
      </Card>

      <Card title="家裡有請外籍看護">
        <p>還是可以申請長照，但照顧及專業服務只能用額度的 30%，而且不能用照服員到家的居家服務。可以用專業服務、日照和喘息服務。</p>
      </Card>

      <Card title="需要住進長照機構">
        <p>長照 3.0 起，住在住宿式長照機構、長照等級第 4 級以上（或身障證明中度以上）的人，每月補助最多 15,000 元，一年最多 180,000 元。詳情請問 1966。</p>
      </Card>

      <Sources list={SOURCES.ltc} />
    </div>
  )
}
