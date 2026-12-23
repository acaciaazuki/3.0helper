import type { ReactNode } from 'react'
import { Card, Sources } from '../components/ui'
import {
  CARE_GROUPS,
  CARE_LIMIT,
  CARE_RATE,
  COUNTIES,
  INCOME_LABEL,
  LEVELS,
  RESPITE_ITEMS,
  RESPITE_RATE,
  TRANSPORT_LIMIT,
  TRANSPORT_RATE,
  availableAt,
  careLimitFor,
  communityItems,
  money,
  pct,
  priceOf,
  respiteLimit,
  split,
  sumItems,
  zoneOf,
  type Income,
  type Item,
  type Split,
} from '../data/cost'
import { SOURCES } from '../data/meta'
import { useStore } from '../store'

const AIDS_LIMIT = 40000
const AIDS_RATE: Record<Income, number> = { low: 0, mid: 0.1, general: 0.3 }

export function CostScreen() {
  const cost = useStore((s) => s.cost)
  const ltc = useStore((s) => s.answers.ltc)
  const setCost = useStore((s) => s.setCost)
  const resetCost = useStore((s) => s.resetCost)

  // 沒填過的話，帶入長照問答的答案
  const ltcIncome = ltc.income === 'low' || ltc.income === 'mid' || ltc.income === 'general' ? ltc.income : undefined
  const income: Income = cost.income ?? ltcIncome ?? 'general'
  const foreignCarer = cost.foreignCarer ?? ltc.foreignCarer === 'yes'
  const { level, remote } = cost

  // 照顧及專業服務（每月）
  const careItems: Item[] = [...CARE_GROUPS.flatMap((g) => g.items), ...communityItems(level)]
  const usable = (it: Item) => !(foreignCarer && it.homeCare) && availableAt(it, level)
  const usableCare = careItems.filter(usable)
  const careLimit = careLimitFor(level, foreignCarer)
  const care = split(sumItems(usableCare, cost.care, remote), careLimit, CARE_RATE[income])

  // 交通接送（每月）
  const county = COUNTIES.find((c) => c.name === cost.county)
  const zone = zoneOf(cost.county, cost.remoteTown)
  const transport = zone ? split(cost.tripPrice * cost.trips, TRANSPORT_LIMIT[zone], TRANSPORT_RATE[zone][income]) : null

  // 喘息服務（每年）
  const rLimit = respiteLimit(level)
  const respite = split(sumItems(RESPITE_ITEMS, cost.respite, remote), rLimit, RESPITE_RATE[income])

  // 輔具（3 年）
  const aids = split(cost.aids, AIDS_LIMIT, AIDS_RATE[income])

  const monthlyPay = care.pay + (transport?.pay ?? 0)

  return (
    <div className="cost">
      <h1 className="page-title">長照費用試算</h1>
      <p className="intro">先選他的狀況，再選要用的服務和次數，馬上算出政府補助多少、自己要付多少。</p>

      <Card title="1. 他的狀況">
        <Field label="長照等級" help="照管專員到家評估後會告訴你。還沒評估可以先選一個試試看：大約第 2–3 級是輕度、第 4–6 級是中度、第 7–8 級是重度。">
          <div className="seg seg-7" role="group" aria-label="長照等級">
            {LEVELS.map((l) => (
              <button key={l} type="button" aria-pressed={level === l} onClick={() => setCost({ level: l })}>
                {l}
              </button>
            ))}
          </div>
        </Field>
        <Field label="家裡的經濟狀況" help="影響自己付的比例，不影響補助的總額度。">
          <div className="seg seg-col" role="group" aria-label="經濟狀況">
            {(Object.keys(INCOME_LABEL) as Income[]).map((k) => (
              <button key={k} type="button" aria-pressed={income === k} onClick={() => setCost({ income: k })}>
                {INCOME_LABEL[k]}
              </button>
            ))}
          </div>
        </Field>
        <Field label="住在原住民族地區或離島嗎？" help="這些地方的服務價格比較高（約多 20%）。">
          <YesNo value={remote} onChange={(v) => setCost({ remote: v })} />
        </Field>
        <Field label="家裡有請外籍看護嗎？">
          <YesNo value={foreignCarer} onChange={(v) => setCost({ foreignCarer: v })} />
        </Field>
      </Card>

      <div className="summary" aria-live="polite">
        <p>
          每個月自己大約付 <strong>{money(monthlyPay)}</strong>
        </p>
        <p className="small">（照顧及專業服務 ＋ 交通接送；喘息和輔具另外算，見下面）</p>
      </div>

      <Card title="2. 照顧及專業服務（每個月）">
        <p>
          第 {level} 級每月額度 <strong>{money(CARE_LIMIT[level])}</strong>
          {foreignCarer && (
            <>
              ，有請外籍看護只能用 30%，也就是 <strong>{money(careLimit)}</strong>
            </>
          )}
          。自己付 <strong>{pct(CARE_RATE[income])}</strong>。
        </p>
        {foreignCarer && <p className="note">有請外籍看護的家庭，不能用照服員到家的居家服務，所以下面沒有列出。</p>}
        {!foreignCarer && <HomeCareRules />}
        {CARE_GROUPS.map((g, i) => {
          const items = g.items.filter(usable)
          if (!items.length) return null
          return (
            <ItemList
              key={g.id}
              title={g.title}
              items={items}
              counts={cost.care}
              remote={remote}
              per="每月"
              collapsible
              defaultOpen={i === 0 || items.some((it) => (cost.care[it.code] ?? 0) > 0)}
              onChange={(code, n) => setCost({ care: { ...cost.care, [code]: n } })}
            />
          )
        })}
        <ItemList
          title={`日間照顧、家庭托顧（第 ${level} 級的價格）`}
          items={communityItems(level)}
          counts={cost.care}
          remote={remote}
          per="每月"
          onChange={(code, n) => setCost({ care: { ...cost.care, [code]: n } })}
        />
        <SplitBox s={care} rate={CARE_RATE[income]} limit={careLimit} period="每月" />
      </Card>

      <Card title="3. 交通接送（每個月）">
        <p>載去看醫生、復健或洗腎。每趟車資由各縣市政府公告，依距離不同，請先問 1966 或交通接送單位，再填進來算。</p>
        <Field label="住在哪個縣市？">
          <select
            className="select"
            value={cost.county}
            onChange={(e) => setCost({ county: e.target.value, remoteTown: false })}
          >
            <option value="">請選擇</option>
            {COUNTIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        {county?.remoteTowns && (
          <Field label={`住在這些鄉鎮嗎？${county.remoteTowns.join('、')}`}>
            <YesNo value={cost.remoteTown} onChange={(v) => setCost({ remoteTown: v })} />
          </Field>
        )}
        {zone && (
          <p>
            屬於<strong>第 {zone} 區</strong>，每月額度 <strong>{money(TRANSPORT_LIMIT[zone])}</strong>，自己付{' '}
            <strong>{pct(TRANSPORT_RATE[zone][income])}</strong>。
          </p>
        )}
        <Field label="單趟車資">
          <NumberInput value={cost.tripPrice} unit="元" onChange={(v) => setCost({ tripPrice: v })} />
        </Field>
        <Field label="每個月幾趟？" help="去醫院再回家算 2 趟。">
          <Stepper value={cost.trips} unit="趟" onChange={(v) => setCost({ trips: v })} />
        </Field>
        {transport && zone ? (
          <SplitBox s={transport} rate={TRANSPORT_RATE[zone][income]} limit={TRANSPORT_LIMIT[zone]} period="每月" />
        ) : (
          <p className="note">選好縣市就會算出來。</p>
        )}
      </Card>

      <Card title="4. 喘息服務（每一年）">
        <p>
          讓照顧的家人休息。第 {level} 級每年額度 <strong>{money(rLimit)}</strong>，自己付 <strong>{pct(RESPITE_RATE[income])}</strong>。
        </p>
        <ItemList
          title="喘息的方式"
          items={RESPITE_ITEMS}
          counts={cost.respite}
          remote={remote}
          per="每年"
          onChange={(code, n) => setCost({ respite: { ...cost.respite, [code]: n } })}
        />
        <SplitBox s={respite} rate={RESPITE_RATE[income]} limit={rLimit} period="每年" />
      </Card>

      <Card title="5. 輔具和居家無障礙（每 3 年）">
        <p>
          輪椅、助行器、洗澡椅、扶手、斜坡等。每 3 年額度 <strong>{money(AIDS_LIMIT)}</strong>，自己付 <strong>{pct(AIDS_RATE[income])}</strong>。每一項輔具政府有補助上限，實際以輔具單位報價和核定為準。
        </p>
        <Field label="輔具總價">
          <NumberInput value={cost.aids} unit="元" onChange={(v) => setCost({ aids: v })} />
        </Field>
        <SplitBox s={aids} rate={AIDS_RATE[income]} limit={AIDS_LIMIT} period="3 年內" />
      </Card>

      <Card title="怎麼算的">
        <ol className="formula">
          <li>服務總價 ＝ 每項服務的價格 × 次數，全部加起來。</li>
          <li>額度內的部分：政府補助，自己只付「自付比例」那一份（不到 1 元的部分不算）。</li>
          <li>超過額度的部分：要全部自己付。</li>
        </ol>
        <p className="small">價格是長期照顧服務申請及給付辦法目前公告的支付價格。實際次數、等級和費用，以照管專員和個案管理員核定的照顧計畫為準。</p>
      </Card>

      <div className="result-actions no-print">
        <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
          🖨️ 列印試算結果
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => resetCost()}>
          ↺ 全部清空
        </button>
        <a className="btn btn-secondary" href="#/ltc">
          看能不能申請長照
        </a>
      </div>
      <Sources list={SOURCES.cost} />
    </div>
  )
}

function Field({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <div className="field">
      <p className="field-label">{label}</p>
      {help && <p className="small">{help}</p>}
      {children}
    </div>
  )
}

function YesNo({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="seg" role="group">
      <button type="button" aria-pressed={value} onClick={() => onChange(true)}>
        是
      </button>
      <button type="button" aria-pressed={!value} onClick={() => onChange(false)}>
        否
      </button>
    </div>
  )
}

function Stepper({ value, unit, onChange }: { value: number; unit: string; onChange: (v: number) => void }) {
  return (
    <div className="stepper">
      <button type="button" aria-label="減少" onClick={() => onChange(Math.max(0, value - 1))} disabled={value <= 0}>
        −
      </button>
      <label>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={value}
          onChange={(e) => onChange(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
        />
        <span>{unit}</span>
      </label>
      <button type="button" aria-label="增加" onClick={() => onChange(value + 1)}>
        ＋
      </button>
    </div>
  )
}

function NumberInput({ value, unit, onChange }: { value: number; unit: string; onChange: (v: number) => void }) {
  return (
    <label className="number-inline">
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={value || ''}
        placeholder="0"
        onChange={(e) => onChange(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
      />
      <span>{unit}</span>
    </label>
  )
}

function ItemList(props: {
  title: string
  items: Item[]
  counts: Record<string, number>
  remote: boolean
  per: string
  collapsible?: boolean
  defaultOpen?: boolean
  onChange: (code: string, n: number) => void
}) {
  const list = (
    <ul>
      {props.items.map((it) => (
        <li key={it.code}>
          <div className="item-head">
            <strong>
              {it.name} <span className="item-code">{it.displayCode ?? it.code}</span>
            </strong>
            <span className="item-price">
              {money(priceOf(it, props.remote))}／{it.unit}
            </span>
          </div>
          <p className="small">{it.desc}</p>
          <div className="item-count">
            <span>{props.per}</span>
            <Stepper value={props.counts[it.code] ?? 0} unit="次" onChange={(n) => props.onChange(it.code, n)} />
          </div>
        </li>
      ))}
    </ul>
  )
  if (props.collapsible) {
    return (
      <details className="items" open={props.defaultOpen}>
        <summary>
          {props.title}（{props.items.length} 項）
        </summary>
        {list}
      </details>
    )
  }
  return (
    <div className="items">
      <h4>{props.title}</h4>
      {list}
    </div>
  )
}

function SplitBox({ s, rate, limit, period }: { s: Split; rate: number; limit: number; period: string }) {
  return (
    <div className="split" aria-live="polite">
      <div className="split-row">
        <span>服務總價</span>
        <strong>{money(s.total)}</strong>
      </div>
      <div className="split-row gov">
        <span>政府補助</span>
        <strong>{money(s.gov)}</strong>
      </div>
      <div className="split-row">
        <span>自己付（{pct(rate)}）</span>
        <strong>{money(s.copay)}</strong>
      </div>
      {s.over > 0 && (
        <div className="split-row over">
          <span>超過額度要自費</span>
          <strong>{money(s.over)}</strong>
        </div>
      )}
      <div className="split-row pay">
        <span>{period}自己總共付</span>
        <strong>{money(s.pay)}</strong>
      </div>
      {s.total > 0 && (
        <p className="small">
          {s.over > 0
            ? `超過額度 ${money(limit)} 了，超過的 ${money(s.over)} 要全額自費。`
            : `還剩 ${money(limit - s.covered)} 的額度可以用。`}
        </p>
      )}
    </div>
  )
}

/** 居家服務員可以做、不能做的事 */
function HomeCareRules() {
  return (
    <details className="items rules">
      <summary>照服員可以幫忙什麼？不能做什麼？</summary>
      <div className="rules-body">
        <p className="field-label">✅ 可以幫忙</p>
        <ul className="bullets">
          <li>洗澡、擦澡、洗頭、換衣服，或叫到宅沐浴車</li>
          <li>起床、上下床、上廁所、換尿布</li>
          <li>煮飯、準備管灌飲食、餵飯或灌食</li>
          <li>量血壓體溫、翻身拍背、活動手腳、扶上下樓梯、看顧安全、巡視</li>
          <li>陪看醫生、陪散步或辦事、在家陪伴聊天</li>
          <li>打掃「他自己」的房間、洗「他自己」的衣服、代購代領代送</li>
          <li>受過訓練、經過核定才能做：管路清潔、驗血糖、通便、分藥、抽痰</li>
        </ul>
        <p className="field-label">❌ 不能做</p>
        <ul className="bullets">
          <li>醫療的事：換鼻胃管、尿管、氣切管，打針，傷口換藥，自己調整藥量或決定怎麼治療（要找醫師、護理師或藥師）</li>
          <li>全家的家事：打掃其他家人的房間、全家大掃除、照顧其他家人</li>
          <li>照顧計畫以外的要求：借錢、代買菸酒等</li>
        </ul>
        <p className="small">照服員只做照顧計畫裡核定的項目。想多加服務，請找個案管理員調整。</p>
      </div>
    </details>
  )
}
