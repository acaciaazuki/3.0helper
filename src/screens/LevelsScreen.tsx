import { CalculatorIcon, Ico, LevelsIcon, PinIcon } from '../components/Icons'
import { Fragment, useState, type ReactNode } from 'react'
import { PayClassList, PayClassTable } from '../components/PayClass'
import { CallButton, Card, Sources, PageHead } from '../components/ui'
import {
  AIDS_LIMITS,
  CARE_GROUPS,
  CARE_LIMIT,
  FACILITY_MIN_LEVEL,
  FACILITY_MONTHLY,
  LEVELS,
  TRANSPORT_LIMIT,
  careLimitFor,
  money,
  respiteLimit,
  type Level,
} from '../data/cost'
import { SOURCES, mapUrl } from '../data/meta'
import { useStore } from '../store'
import { COST_FOCUS_KEY } from './CostScreen'

type Choice = Level | 1 | 'unknown' | 'all'

const BATH_CAR_LEVEL = CARE_GROUPS.flatMap((g) => g.items).find((it) => it.code === 'BA09')!.minLevel!
const TRANSPORT_RANGE = `${TRANSPORT_LIMIT[1].toLocaleString('zh-TW')} 到 ${money(TRANSPORT_LIMIT[4])}`
const AIDS_RANGE = `${AIDS_LIMITS[1].toLocaleString('zh-TW')} 或 ${money(AIDS_LIMITS[2])}`

function Nearby({ q, children }: { q: string; children: ReactNode }) {
  return (
    <a className="map-card" href={mapUrl(q)} target="_blank" rel="noopener noreferrer">
      <span className="ico" aria-hidden="true"><PinIcon /></span>
      <span>{children}</span>
    </a>
  )
}

/** 依長照等級找服務：選等級，看額度、能用的服務和附近的單位 */
export function LevelsScreen() {
  const [choice, setChoice] = useState<Choice | null>(null)
  const pick = (value: Choice, label: ReactNode, wide = false) => (
    <button type="button" className={wide ? 'level-wide' : undefined} aria-pressed={choice === value} onClick={() => setChoice(value)}>
      {label}
    </button>
  )

  return (
    <div>
      <PageHead title="依長照等級找服務" lead={<>選他的長照等級，看政府補助多少、能用哪些服務。數字越大，代表越需要照顧。</>} tone="sky" icon={<LevelsIcon />} />

      <section className="card" aria-label="選擇長照等級">
        <p className="field-label">他是第幾級？</p>
        <div className="seg level-seg">
          {pick(1, '1')}
          {LEVELS.map((l) => (
            <Fragment key={l}>{pick(l, l)}</Fragment>
          ))}
          {pick('unknown', '還不知道', true)}
          {pick('all', '全部對照', true)}
        </div>
      </section>

      <div aria-live="polite">
        {choice === null && <p className="empty-box">先按上面的等級。還沒評估過，就按「還不知道」。</p>}
        {choice === 'unknown' && <Unknown />}
        {choice === 1 && <LevelOne />}
        {choice === 'all' && <AllLevels />}
        {typeof choice === 'number' && choice !== 1 && <LevelDetail level={choice} />}
      </div>

      <Sources list={SOURCES.levels} />
    </div>
  )
}

function Unknown() {
  return (
    <Card title="等級要請人到家評估">
      <p>長照等級不能自己算。打 1966 申請後，照管專員（政府派來家裡評估的人）會到家評估，再告訴你是第幾級。評估不用錢。</p>
      <CallButton number="1966" label="打 1966 申請評估" />
      <a className="btn btn-secondary" href="#/ltc">
        先看看我可以申請嗎
      </a>
      <a className="btn btn-secondary" href="#/process">
        看評估的流程
      </a>
    </Card>
  )
}

function LevelOne() {
  return (
    <Card title="第 1 級：可以用社區的據點">
      <p>第 1 級還沒有長照的補助額度，要第 2 級以上才有。</p>
      <p>可以先參加社區據點的活動，幫助維持體力。每個據點的活動和收費不同，去之前先打電話問。</p>
      <div className="level-nearby">
        <Nearby q="巷弄長照站">找附近的巷弄長照站</Nearby>
        <Nearby q="社區照顧關懷據點">找附近的社區照顧關懷據點</Nearby>
      </div>
      <p>如果之後狀況變差，可以再打 1966 問能不能重新評估。</p>
      <CallButton number="1966" label="打 1966 長照專線" />
    </Card>
  )
}

function LevelDetail({ level }: { level: Level }) {
  const setCost = useStore((s) => s.setCost)
  const calc = (focus: string) => (
    <a
      className="btn btn-secondary calc-link"
      href="#/cost"
      onClick={() => {
        setCost({ level })
        sessionStorage.setItem(COST_FOCUS_KEY, focus)
      }}
    >
      <Ico><CalculatorIcon /></Ico>算算看自己要付多少
    </a>
  )
  const bathCar = level >= BATH_CAR_LEVEL
  const facility = level >= FACILITY_MIN_LEVEL

  return (
    <>
      <h2 className="level-heading">第 {level} 級可以用的服務</h2>
      <p className="intro">下面是政府補助的上限。在額度內，第一類不用付，第二類和第三類要付一部分。超過額度的，三類都要全部自己付。</p>
      <details className="fold fold-card">
        <summary>第一、二、三類怎麼分？各付多少？</summary>
        <PayClassList />
        <PayClassTable />
      </details>

      <Card title="1. 照顧及專業服務">
        <p className="level-quota">
          每月最多 <strong>{money(CARE_LIMIT[level])}</strong>
        </p>
        <ul className="bullets">
          <li>照服員到家：洗澡、備餐、陪看醫生、代購</li>
          {bathCar && <li>到宅沐浴車：把浴缸搬到家裡洗澡，第 {BATH_CAR_LEVEL} 級以上才有</li>}
          <li>日間照顧中心或家庭托顧：白天去，晚上回家</li>
          <li>治療師、營養師、護理師到家指導</li>
        </ul>
        <p className="note">家裡有請外籍看護：每月最多 {money(careLimitFor(level, true))}，而且不能用照服員到家的服務{bathCar ? '（到宅沐浴車可以用）' : ''}。</p>
        <div className="level-nearby">
          <Nearby q="日間照顧中心">找附近的日間照顧中心</Nearby>
        </div>
        {calc('cost-care')}
      </Card>

      <Card title="2. 交通接送">
        <p className="level-quota">
          每月最多 <strong>{TRANSPORT_RANGE}</strong>
        </p>
        <p>載去看醫生、復健或洗腎。金額看住在哪個縣市。第二類和第三類都要付一部分車資。</p>
        {calc('cost-transport')}
      </Card>

      <Card title="3. 輔具和居家無障礙">
        <p className="level-quota">
          3 年最多 <strong>{AIDS_RANGE}</strong>
        </p>
        <p>輪椅、助行器、洗澡椅、浴室扶手、斜坡等。金額看選哪一組，買之前先問照管專員。氣墊床、輪椅座墊、輪椅附加功能等，在額度內不用付。</p>
        <div className="level-nearby">
          <Nearby q="輔具資源中心">找附近的輔具資源中心</Nearby>
        </div>
        {calc('cost-aids')}
      </Card>

      <Card title="4. 喘息服務">
        <p className="level-quota">
          每年最多 <strong>{money(respiteLimit(level))}</strong>
        </p>
        <p>讓照顧的家人休息：請人到家代班、白天去日照中心，或短暫住進機構。</p>
        {calc('cost-respite')}
      </Card>

      {facility && (
        <Card title="需要長期住機構">
          <p className="level-quota">
            每月最多 <strong>{money(FACILITY_MONTHLY)}</strong>
          </p>
          <p>第 {FACILITY_MIN_LEVEL} 級以上、住在住宿式長照機構的人可以申請。當月住滿一半以上的天數，才算 1 個月。</p>
          <a className="btn btn-secondary" href="#/facility">
            找適合的機構
          </a>
        </Card>
      )}

      {(!facility || !bathCar) && (
        <Card title="更高等級才有的服務">
          <ul className="bullets">
            {!facility && (
              <li>
                住宿式機構補助：第 {FACILITY_MIN_LEVEL} 級以上。有身心障礙證明中度以上，也可以申請。看<a href="#/facility">適合的機構</a>。
              </li>
            )}
            {!bathCar && <li>到宅沐浴車：第 {BATH_CAR_LEVEL} 級以上</li>}
          </ul>
          <p className="small">如果狀況變差，可以打 1966 問能不能重新評估。</p>
        </Card>
      )}

      <p className="note">實際可以用哪些服務、用幾次，由照管專員和個案管理員（幫你安排服務的人）一起決定。</p>
    </>
  )
}

function AllLevels() {
  return (
    <Card title="每一級的補助上限">
      <div className="table-wrap">
        <table className="copay level-table">
          <thead>
            <tr>
              <th scope="col">等級</th>
              <th scope="col">照顧及專業<br />每月（元）</th>
              <th scope="col">喘息<br />每年（元）</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">1 級</th>
              <td colSpan={2}>沒有補助額度，可以用社區據點</td>
            </tr>
            {LEVELS.map((l) => (
              <tr key={l}>
                <th scope="row">{l} 級</th>
                <td className="num">{CARE_LIMIT[l].toLocaleString('zh-TW')}</td>
                <td className="num">{respiteLimit(l).toLocaleString('zh-TW')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="bullets">
        <li>交通接送：第 2 級以上都一樣，每月最多 {TRANSPORT_RANGE}，看住在哪個縣市</li>
        <li>輔具和居家無障礙：第 2 級以上都一樣，3 年最多 {AIDS_RANGE}</li>
        <li>住宿式機構補助：第 {FACILITY_MIN_LEVEL} 級以上，每月最多 {money(FACILITY_MONTHLY)}</li>
        <li>到宅沐浴車：第 {BATH_CAR_LEVEL} 級以上</li>
      </ul>
    </Card>
  )
}
