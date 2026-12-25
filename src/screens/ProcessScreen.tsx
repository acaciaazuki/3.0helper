import type { ReactNode } from 'react'
import { BulbIcon, CalculatorIcon, CalendarIcon, ChatIcon, ClockIcon, DocIcon, HeartIcon, HomeIcon, Ico, PersonIcon, PhoneIcon, PrinterIcon, RefreshIcon, RouteIcon, ShareIcon } from '../components/Icons'
import { PayClassList, PayClassTable } from '../components/PayClass'
import { CallButton, Card, Sources, PageHead } from '../components/ui'
import { SOURCES } from '../data/meta'

interface Step {
  title: string
  what: string
  wait: string
  contact: string
  you: string
  tip?: string
  /** 這一步要先準備的東西 */
  prep?: string[]
}

/** 長照申請流程（時程為一般作業時限，各縣市不同） */
export const PROCESS_STEPS: Step[] = [
  {
    title: '提出申請',
    what: '打 1966（前 5 分鐘免費），或到各縣市長照管理中心、區公所、衛生所申請，也可以在衛福部長照專區的網站線上申請。住院中可以請醫院的「出院準備服務」（醫院幫病人安排出院後照顧的人）幫忙申請。',
    wait: '當天',
    contact: '不用等，由你主動打電話',
    you: '1966（前 5 分鐘免費；週一到週五 8:30–12:00、13:30–17:30）',
    prep: ['他的姓名、身分證字號、住址、電話', '主要照顧的家人是誰、怎麼聯絡', '有的話：診斷證明、身心障礙證明、低收入戶或中低收入戶證明', '他現在生活上最需要幫忙的地方（例如洗澡、出門看醫生）'],
  },
  {
    title: '照管專員打電話約時間',
    what: '長照管理中心收到申請後，會派「照顧管理專員」（照專，政府派來家裡評估的人）打電話給你，約時間到家裡評估。',
    wait: '大約 1–3 個工作天',
    contact: '照顧管理專員',
    you: '長照管理中心或 1966（前 5 分鐘免費）',
    tip: '這段時間請注意接聽陌生的市話或手機。',
  },
  {
    title: '照管專員到家評估',
    what: '照專到家看他生活上哪些事需要幫忙，評定「長照等級」（第 1 到 8 級，數字越大越需要照顧），決定每月補助額度。大約需要 1 小時，最好主要照顧的家人在場。',
    wait: '通常在申請後 1–2 週內到家評估',
    contact: '照顧管理專員',
    you: '照顧管理專員（評估時可以留他的電話）',
    tip: '平常怎麼樣就怎麼說，不要因為客人來就硬撐，評估才會準。',
  },
  {
    title: '個案管理員到家討論照顧計畫',
    what: '評估後，會有一位「個案管理員」（個管員，幫你安排服務、之後主要聯絡的人）聯絡你，到家討論要用哪些服務、一週幾次、什麼時間，寫成「照顧計畫」（服務清單）。',
    wait: '大約 2–3 個工作天',
    contact: '個案管理員',
    you: '個案管理員（之後的主要窗口）',
    tip: '把最需要幫忙的時段、家裡的狀況都告訴個管員。',
  },
  {
    title: '照顧計畫審核',
    what: '個管員把照顧計畫送回長照管理中心，由照管專員審核通過。',
    wait: '大約 3 個工作天',
    contact: '通常不用做什麼，個管員會通知你結果',
    you: '個案管理員',
  },
  {
    title: '服務單位聯絡、開始服務',
    what: '居家服務、日照、交通接送、輔具等服務單位會打電話跟你約時間，開始提供服務。自己付的部分付給服務單位。',
    wait: '派案後大約 7 天內開始第一次服務',
    contact: '服務單位（例如居家服務單位的督導）',
    you: '服務單位督導；對服務不滿意，可以找個案管理員',
    tip: '第一次服務時，確認照服員的名字、來的時間和要做的項目。',
  },
  {
    title: '之後的追蹤',
    what: '個管員每個月至少打一次電話關心，大約每 6 個月到家訪視一次，重新調整照顧計畫。',
    wait: '持續',
    contact: '個案管理員',
    you: '個案管理員；狀況變差可以請他申請「複評」，重新評估等級',
  },
]

/** 七個步驟總覽圖。文字和時間取自上面的 PROCESS_STEPS，這裡只放短標題和圖示 */
const MAP: { short: string; tone: 'sky' | 'apricot' | 'lavender' | 'mint'; icon: ReactNode }[] = [
  { short: '提出申請', tone: 'sky', icon: <PhoneIcon /> },
  { short: '電話約時間', tone: 'sky', icon: <CalendarIcon /> },
  { short: '到家評估', tone: 'apricot', icon: <HomeIcon /> },
  { short: '討論照顧計畫', tone: 'apricot', icon: <ChatIcon /> },
  { short: '審核計畫', tone: 'lavender', icon: <DocIcon /> },
  { short: '開始服務', tone: 'mint', icon: <HeartIcon /> },
  { short: '持續追蹤', tone: 'mint', icon: <RefreshIcon /> },
]

function StepsMap() {
  return (
    <section className="steps-map" aria-label="七個步驟總覽">
      <h2>七個步驟，一次看懂</h2>
      <p className="no-print">點一格，就會跳到那一步的詳細說明。</p>
      <ol className="steps-grid">
        {MAP.map((m, i) => (
          <li key={m.short} className={`step-tile ${m.tone}`}>
            <button type="button" onClick={() => document.getElementById(`step-${i + 1}`)?.scrollIntoView({ block: 'start' })}>
              <span className="step-top">
                <span className="step-num">{i + 1}</span>
                {m.icon}
              </span>
              <span className="step-text">
                {m.short}
                <span className="step-time">{PROCESS_STEPS[i].wait}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <a className="steps-save no-print" href="/seven-steps.png" target="_blank" rel="noopener noreferrer">
        <span className="ico" aria-hidden="true">
          <ShareIcon />
        </span>
        打開圖片版，可以存下來傳給家人
      </a>
    </section>
  )
}

export function ProcessScreen() {
  return (
    <div className="process">
      <PageHead title="長照怎麼申請？流程圖" lead={<>從打電話申請到開始用服務，一般大約 2 到 4 週，各縣市不同（例如新北市公告從申請到核定在 11 個工作天內）。下面是每一步要等多久、誰會打給你、有問題可以找誰。</>} tone="mint" icon={<RouteIcon />} />

      <StepsMap />

      <h2 className="section-title">每一步的詳細說明</h2>
      <ol className="flow" aria-label="長照申請流程">
        {PROCESS_STEPS.map((s, i) => (
          <li key={s.title} id={`step-${i + 1}`} className="flow-step">
            <div className="flow-head">
              <span className="flow-no" aria-hidden="true">
                {i + 1}
              </span>
              <h2>{s.title}</h2>
            </div>
            <p className="flow-wait"><Ico><ClockIcon /></Ico>要等多久：{s.wait}</p>
            <p>{s.what}</p>
            <dl className="flow-who">
              <div>
                <dt><Ico><PhoneIcon /></Ico>誰會聯絡你</dt>
                <dd>{s.contact}</dd>
              </div>
              <div>
                <dt><Ico><PersonIcon /></Ico>你可以找誰</dt>
                <dd>{s.you}</dd>
              </div>
            </dl>
            {s.prep && (
              <div className="flow-prep">
                <p className="field-label"><Ico><DocIcon /></Ico>打電話前先準備</p>
                <ul className="bullets">
                  {s.prep.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            )}
            {s.tip && <p className="flow-tip"><Ico><BulbIcon /></Ico>{s.tip}</p>}
          </li>
        ))}
      </ol>

      <Card title="照管專員來家裡評估，要怎麼準備？">
        <ul className="bullets">
          <li>照管專員會問他平常怎麼洗澡、吃飯、上廁所、走路、吃藥、出門，也會請他走幾步、回答幾個問題。</li>
          <li>
            <strong>照實說最困難的時候</strong>，不要因為面子或客人來就說「我自己可以」。說得比實際好，評出來的等級會比較低，補助就變少。
          </li>
          <li>最好讓天天照顧他的家人在旁邊，補充平常的狀況，例如晚上要起來幾次、多久跌倒一次。</li>
          <li>把藥袋、診斷證明、身心障礙證明拿出來放在桌上，照管專員看了比較清楚。</li>
          <li>想要哪些幫忙（例如每週洗幾次澡、要人陪看醫生），可以先寫在紙上，評估時拿出來講。</li>
        </ul>
      </Card>

      <Card title="怎麼知道是真的照管專員打來？">
        <ul className="bullets">
          <li>照管專員、個案管理員和服務單位，<strong>不會叫你去 ATM 操作，也不會要你匯錢、給提款卡或密碼</strong>。</li>
          <li>評估不用錢。自己付的服務費，是開始服務以後才付給服務單位。</li>
          <li>覺得怪怪的，先掛掉，再自己打 1966（前 5 分鐘免費）問「最近是不是有人要來我家評估」。</li>
          <li>遇到要你匯錢的電話，打 165 反詐騙專線。</li>
        </ul>
        <CallButton number="165" label="打 165 反詐騙" />
      </Card>

      <Card title="自己付的錢，怎麼付？">
        <ul className="bullets">
          <li>開始服務以後，自己付的部分是付給提供服務的單位（例如居家服務單位、日照中心、交通接送單位），通常每個月收一次。</li>
          <li>付錢的時候，記得跟服務單位要收據，上面會寫用了哪些服務、幾次、多少錢。</li>
          <li>在補助額度內，第一類不用付，第二類和第三類要付一部分。</li>
          <li>對金額有疑問，先問個案管理員，他可以幫你對照照顧計畫。</li>
        </ul>
        <details className="fold">
          <summary>第一、二、三類怎麼分？各付多少？</summary>
          <PayClassList />
          <PayClassTable />
        </details>
      </Card>

      <Card title="一個人住，或子女不在身邊，誰能幫忙申請？">
        <ul className="bullets">
          <li>不一定要家人打。他自己、鄰居、朋友都可以打 1966（前 5 分鐘免費）幫忙申請。</li>
          <li>可以請<strong>里長或村里幹事</strong>幫忙打電話，他們也知道附近有哪些資源。</li>
          <li>也可以到住家附近的<strong>衛生所</strong>或<strong>社會福利服務中心</strong>，請工作人員協助。</li>
          <li>住院中可以請醫院的社工或出院準備服務幫忙。</li>
        </ul>
      </Card>

      <Card title="正在住院怎麼辦？">
        <p>住院時就可以請病房護理師聯絡醫院的「出院準備服務」。醫院會在住院期間幫忙評估和申請，出院回家就能接上服務，不用回家再等。</p>
      </Card>

      <Card title="等太久或有問題">
        <ul className="bullets">
          <li>超過上面的時間都沒人聯絡，可以打 1966（前 5 分鐘免費）或所在縣市的長照管理中心問進度。</li>
          <li>對評估結果、照顧計畫或服務不滿意，先跟個案管理員說；還是不行，可以向縣市長照管理中心申訴。</li>
        </ul>
        <CallButton number="1966" label="打 1966 問進度" />
      </Card>

      <div className="result-actions no-print">
        <a className="btn btn-secondary" href="#/ltc">
          看能不能申請長照
        </a>
        <a className="btn btn-secondary" href="#/cost">
          <Ico><CalculatorIcon /></Ico>試算要付多少錢
        </a>
        <a className="btn btn-secondary" href="#/summary">
          <Ico><DocIcon /></Ico>印一張申請小抄
        </a>
        <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
          <Ico><PrinterIcon /></Ico>列印流程圖
        </button>
      </div>
      <Sources list={SOURCES.process} />
    </div>
  )
}
