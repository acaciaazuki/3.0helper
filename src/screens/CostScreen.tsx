import { CalculatorIcon, Ico, PrinterIcon } from '../components/Icons'
import { useEffect, useState, type ReactNode } from 'react'
import { PayClassList, PayClassTable } from '../components/PayClass'
import { Card, Sources, PageHead } from '../components/ui'
import {
  AIDS_GROUPS,
  AIDS_GROUP2_HOME_LIMIT,
  AIDS_LIMITS,
  AIDS_RATE,
  CARE_GROUPS,
  CARE_LIMIT,
  CARE_RATE,
  COUNTIES,
  INCOME_LABEL,
  INCOME_SHORT,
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
  splitAids,
  sumItems,
  zoneOf,
  type Income,
  type Item,
  type Split,
  type Zone,
} from '../data/cost'
import { SOURCES } from '../data/meta'
import { useStore } from '../store'

/** 首先列出的常用服務：洗澡、備餐、基本日常照顧 */
const COMMON_CODES = ['BA07', 'BA05', 'BA02']

/** 從其他頁按「算算看」進來時，要捲到哪一區 */
export const COST_FOCUS_KEY = 'costFocus'

type Tab = 'cost-care' | 'cost-transport' | 'cost-respite' | 'cost-aids'
const TABS: { id: Tab; name: string; per: string }[] = [
  { id: 'cost-care', name: '照顧服務', per: '每月算' },
  { id: 'cost-transport', name: '交通接送', per: '每月算' },
  { id: 'cost-respite', name: '喘息服務', per: '每年算' },
  { id: 'cost-aids', name: '輔具', per: '3 年算一次' },
]

export function CostScreen() {
  const cost = useStore((s) => s.cost)
  const ltc = useStore((s) => s.answers.ltc)
  const setCost = useStore((s) => s.setCost)
  const resetCost = useStore((s) => s.resetCost)

  // 沒填過的話，帶入長照問答的答案
  const income: Income = cost.income ?? 'general'
  const foreignCarer = cost.foreignCarer ?? ltc.foreignCarer === 'yes'
  const { level, remote } = cost

  // 照顧及專業服務（每月）
  const careItems: Item[] = [...CARE_GROUPS.flatMap((g) => g.items), ...communityItems(level)]
  const usable = (it: Item) => !(foreignCarer && it.homeCare) && availableAt(it, level)
  const usableCare = careItems.filter(usable)
  const careLimit = careLimitFor(level, foreignCarer)
  // 最常用的：洗澡、備餐、日常照顧，加上日間照顧
  const commonItems = [
    ...CARE_GROUPS.flatMap((g) => g.items).filter((it) => COMMON_CODES.includes(it.code) && usable(it)),
    ...communityItems(level).filter((it) => it.code.startsWith('BB')),
  ]
  const commonCodes = commonItems.map((it) => it.code)
  const moreUsed = usableCare.some((it) => !commonCodes.includes(it.code) && (cost.care[it.code] ?? 0) > 0)

  // 一次只看一種服務；從其他頁按「算算看」進來時，直接打開那一種
  const [tab, setTab] = useState<Tab>(() => TABS.find((t) => t.id === sessionStorage.getItem(COST_FOCUS_KEY))?.id ?? 'cost-care')
  const goTo = () => document.getElementById('cost-tabs')?.scrollIntoView({ block: 'start' })
  useEffect(() => {
    if (!sessionStorage.getItem(COST_FOCUS_KEY)) return
    sessionStorage.removeItem(COST_FOCUS_KEY)
    const t = window.setTimeout(goTo, 80)
    return () => window.clearTimeout(t)
  }, [])
  const care = split(sumItems(usableCare, cost.care, remote), careLimit, CARE_RATE[income])

  // 交通接送（每月）
  const county = COUNTIES.find((c) => c.name === cost.county)
  const zone = zoneOf(cost.county, cost.remoteTown)
  const transport = zone ? split(cost.tripPrice * cost.trips, TRANSPORT_LIMIT[zone], TRANSPORT_RATE[zone][income]) : null

  // 喘息服務（每年）
  const rLimit = respiteLimit(level)
  const respite = split(sumItems(RESPITE_ITEMS, cost.respite, remote), rLimit, RESPITE_RATE[income])

  // 輔具（3 年）
  const aidsGroup = cost.aidsGroup ?? 1
  const AIDS_LIMIT = AIDS_LIMITS[aidsGroup]
  const aidsGroups = AIDS_GROUPS.map((g) => ({ ...g, items: g.items.filter((it) => aidsGroup === 1 || it.group2) })).filter((g) => g.items.length)
  const aidsItems = aidsGroups.flatMap((g) => g.items)
  const smartRent = aidsGroup === 2 ? cost.aidsSmart : 0
  const sumAids = (keep: (it: Item) => boolean) => sumItems(aidsItems.filter(keep), cost.aidsItems, false)
  const aids = splitAids(
    {
      free: sumAids((it) => !!it.free),
      home: sumAids((it) => !!it.home),
      other: sumAids((it) => !it.free && !it.home) + smartRent,
      extra: cost.aidsExtra,
    },
    aidsGroup,
    AIDS_RATE[income],
  )

  const monthlyPay = care.pay + (transport?.pay ?? 0)
  const [sheetOpen, setSheetOpen] = useState(false)

  const linesOf = (items: Item[], counts: Record<string, number>): Line[] =>
    items
      .filter((it) => (counts[it.code] ?? 0) > 0)
      .map((it) => ({
        key: it.code,
        name: it.name,
        detail: `${money(priceOf(it, remote))} × ${counts[it.code]}`,
        amount: priceOf(it, remote) * counts[it.code],
      }))

  const panels: Panel[] = [
    { title: '照顧及專業服務', period: '每月', limit: careLimit, s: care, rate: CARE_RATE[income], lines: linesOf(usableCare, cost.care) },
    ...(transport && zone
      ? [
          {
            title: '交通接送',
            period: '每月',
            limit: TRANSPORT_LIMIT[zone],
            s: transport,
            rate: TRANSPORT_RATE[zone][income],
            lines:
              cost.trips > 0 && cost.tripPrice > 0
                ? [{ key: 'trip', name: '就醫交通', detail: `${money(cost.tripPrice)} × ${cost.trips} 趟`, amount: transport.total }]
                : [],
          },
        ]
      : []),
    { title: '喘息服務', period: '每年', limit: rLimit, s: respite, rate: RESPITE_RATE[income], lines: linesOf(RESPITE_ITEMS, cost.respite) },
    {
      title: '輔具和居家無障礙',
      period: '3 年內',
      limit: AIDS_LIMIT,
      s: aids,
      rate: AIDS_RATE[income],
      lines: [
        ...linesOf(aidsItems, cost.aidsItems),
        ...(smartRent > 0 ? [{ key: 'smart', name: '智慧科技輔具租金', detail: '', amount: smartRent }] : []),
        ...(cost.aidsExtra > 0 ? [{ key: 'extra', name: '比補助上限多的錢', detail: '', amount: cost.aidsExtra }] : []),
      ],
    },
  ]
  const picked: Record<Tab, number> = {
    'cost-care': linesOf(usableCare, cost.care).length,
    'cost-transport': transport && transport.total > 0 ? 1 : 0,
    'cost-respite': linesOf(RESPITE_ITEMS, cost.respite).length,
    'cost-aids': aids.total > 0 ? 1 : 0,
  }
  const next = TABS[TABS.findIndex((t) => t.id === tab) + 1]
  const panel = <SelectedPanel panels={panels} monthlyPay={monthlyPay} />

  return (
    <div className="cost">
      <PageHead title="長照費用試算" lead={<>先選他的狀況，再選要用的服務和次數，馬上算出政府補助多少、自己要付多少。</>} tone="sand" icon={<CalculatorIcon />} />
      <div className="cost-layout">
      <div className="cost-main">

      <Card title="1. 他的狀況">
        <Field label="長照等級" help="數字越大，代表越需要照顧。還沒評估可以先選一個試試看：2–3 級大約是輕度，4–6 級是中度，7–8 級是重度。">
          <div className="seg seg-7" role="group" aria-label="長照等級">
            {LEVELS.map((l) => (
              <button key={l} type="button" aria-pressed={level === l} onClick={() => setCost({ level: l })}>
                {l}
              </button>
            ))}
          </div>
        </Field>
        <Field label="他是第幾類？" help="影響自己付的比例，不影響補助的總額度。">
          <div className="seg seg-3" role="group" aria-label="長照身分類別">
            {(Object.keys(INCOME_LABEL) as Income[]).map((k) => (
              <button key={k} type="button" aria-pressed={income === k} onClick={() => setCost({ income: k })}>
                {INCOME_LABEL[k]}
                <small className="seg-sub">{INCOME_SHORT[k]}</small>
              </button>
            ))}
          </div>
          <details className="fold">
            <summary>不知道是第幾類？看怎麼分、各付多少</summary>
            <PayClassList />
            <PayClassTable />
          </details>
        </Field>
        <div className="field-pair">
        <Field label="住在原住民族地區或離島嗎？" help="這些地方的價格大約多 20%。">
          <YesNo value={remote} onChange={(v) => setCost({ remote: v })} />
        </Field>
        <Field label="家裡有請外籍看護嗎？" help="有請的話，照顧服務的額度會變少。">
          <YesNo value={foreignCarer} onChange={(v) => setCost({ foreignCarer: v })} />
        </Field>
        </div>
      </Card>

      <h2 className="cost-step" id="cost-tabs">2. 選要用的服務</h2>
      <div className="cost-tabs no-print" role="group" aria-label="選一種服務">
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
            <strong>{t.name}</strong>
            <span>{picked[t.id] > 0 ? '✓ 已選' : t.per}</span>
          </button>
        ))}
      </div>


      <div id="cost-care" className="cost-tab" hidden={tab !== 'cost-care'}>
      <Card title="照顧及專業服務（每個月）">
        <LimitLine amount={careLimit} per="月" note={`第 ${level} 級${foreignCarer ? `，有請外籍看護只能用 ${money(CARE_LIMIT[level])} 的 30%` : ''}；額度內自己付 ${pct(CARE_RATE[income])}`} />
        <p>按 ＋ 選服務和次數，按 − 減少。</p>
        {foreignCarer && <p className="note">有請外籍看護的家庭，不能用照服員到家的居家服務，所以下面沒有列出。到宅沐浴車例外，第 5 級以上可以用。</p>}
        <ItemList
          title="常用的服務"
          items={commonItems}
          counts={cost.care}
          remote={remote}
          onChange={(code, n) => setCost({ care: { ...cost.care, [code]: n } })}
        />
        <details className="more-services" open={moreUsed}>
          <summary>更多服務（陪看醫生、代購、復健、身體照顧等）</summary>
          {CARE_GROUPS.map((g) => {
            const items = g.items.filter(usable).filter((it) => !COMMON_CODES.includes(it.code))
            if (!items.length) return null
            return (
              <ItemList
                key={g.id}
                title={g.title}
                items={items}
                counts={cost.care}
                remote={remote}
                collapsible
                defaultOpen={items.some((it) => (cost.care[it.code] ?? 0) > 0)}
                onChange={(code, n) => setCost({ care: { ...cost.care, [code]: n } })}
              />
            )
          })}
          <ItemList
            title={`日照、家托的其他項目（第 ${level} 級的價格）`}
            items={communityItems(level).filter((it) => !it.code.startsWith('BB'))}
            counts={cost.care}
            remote={remote}
            collapsible
            defaultOpen={communityItems(level).some((it) => !it.code.startsWith('BB') && (cost.care[it.code] ?? 0) > 0)}
            onChange={(code, n) => setCost({ care: { ...cost.care, [code]: n } })}
          />
        </details>
        {!foreignCarer && (
          <p className="small">
            照顧服務員（照服員）能做什麼、不能做什麼，請看<a href="#/services">長照有哪些服務</a>。
          </p>
        )}
        <SplitBox s={care} rate={CARE_RATE[income]} limit={careLimit} period="每月" />
      </Card>
      </div>

      <div id="cost-transport" className="cost-tab" hidden={tab !== 'cost-transport'}>
      <Card title="交通接送（每個月）">
        <p>載去看醫生、復健或洗腎。選縣市，再填車資和趟數。</p>
        <div className="field-trio">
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
        <Field label="單趟車資">
          <NumberInput value={cost.tripPrice} unit="元" onChange={(v) => setCost({ tripPrice: v })} />
        </Field>
        <Field label="每個月幾趟？（來回算 2 趟）">
          <Stepper value={cost.trips} unit="趟" onChange={(v) => setCost({ trips: v })} />
        </Field>
        </div>
        {county?.remoteTowns && (
          <Field label={`住在這些鄉鎮嗎？${county.remoteTowns.join('、')}`}>
            <YesNo value={cost.remoteTown} onChange={(v) => setCost({ remoteTown: v })} />
          </Field>
        )}
        {zone && (
          <LimitLine
            amount={TRANSPORT_LIMIT[zone]}
            per="月"
            estimate={Math.floor(TRANSPORT_LIMIT[zone] * TRANSPORT_RATE[zone][income])}
            note={`第 ${zone} 區；${INCOME_LABEL[income]}額度內自己付 ${pct(TRANSPORT_RATE[zone][income])}`}
          />
        )}
        <p>
          <strong>第一類不用付，第二類和第三類都要付。</strong>付多少看住在哪一區。
        </p>
        <ZoneTable current={zone} />
        <details className="fold">
          <summary>不知道一趟車資要多少？</summary>
          <ul className="bullets">
            <li>每趟車資由各縣市政府自己訂，大多是照距離算，很多縣市是用計程車跳表的價錢來算。</li>
            <li>
              例如<strong>桃園市</strong>：用 Google 地圖算家裡到醫院的建議路線，照計程車的價錢算出來，再乘 1.2 倍；跟別人共乘再打 66 折（116 年 1 月 1 日起，之前是 7 折）。
            </li>
            <li>所以可以先想：坐計程車從家裡到醫院大約多少錢，就差不多是一趟的車資。</li>
            <li>最準的是問個案管理員（幫你安排服務的人）或交通接送單位，也可以打 1966（前 5 分鐘免費）問。</li>
          </ul>
        </details>
        {transport && zone ? (
          <SplitBox s={transport} rate={TRANSPORT_RATE[zone][income]} limit={TRANSPORT_LIMIT[zone]} period="每月" />
        ) : (
          <p className="note">選好縣市就會算出來。</p>
        )}
      </Card>
      </div>

      <div id="cost-respite" className="cost-tab" hidden={tab !== 'cost-respite'}>
      <Card title="喘息服務（每一年）">
        <LimitLine amount={rLimit} per="年" note={`第 ${level} 級；額度內自己付 ${pct(RESPITE_RATE[income])}`} />
        <p>讓照顧的家人休息。按 ＋ 選方式和次數，按 − 減少。</p>
        <ItemList
          title="喘息的方式"
          items={RESPITE_ITEMS}
          counts={cost.respite}
          remote={remote}
          onChange={(code, n) => setCost({ respite: { ...cost.respite, [code]: n } })}
        />
        <SplitBox s={respite} rate={RESPITE_RATE[income]} limit={rLimit} period="每年" />
      </Card>
      </div>

      <div id="cost-aids" className="cost-tab" hidden={tab !== 'cost-aids'}>
      <Card title="輔具和居家無障礙（每 3 年）">
        <Field label="選哪一組補助？" help={`兩組只能選一組。第二組可以租智慧科技輔具，但居家無障礙 3 年最多 ${money(AIDS_GROUP2_HOME_LIMIT)}，輪椅和照顧床等一般輔具大多不能選。115 年 6 月 30 日以前已經拿過第一組的人，要滿 3 年才能申請第二組。`}>
          <div className="seg seg-2" role="group" aria-label="輔具補助組別">
            <button type="button" aria-pressed={(cost.aidsGroup ?? 1) === 1} onClick={() => setCost({ aidsGroup: 1 })}>
              第一組：3 年 40,000 元（一般輔具、居家無障礙）
            </button>
            <button type="button" aria-pressed={cost.aidsGroup === 2} onClick={() => setCost({ aidsGroup: 2 })}>
              第二組：3 年 60,000 元（含智慧科技輔具租賃）
            </button>
          </div>
        </Field>
        <LimitLine
          amount={AIDS_LIMIT}
          per="3年"
          note={
            income === 'low'
              ? '第一類額度內不用付'
              : `${INCOME_LABEL[income]}額度內自己付 ${pct(AIDS_RATE[income])}${aidsGroup === 1 ? '，寫「額度內不用付」的輔具除外' : ''}`
          }
        />
        <p>按 ＋ 選輔具。列出的金額是政府補助的上限，買之前要先評估和核定。</p>
        {aidsGroups.map((g) => (
          <ItemList
            key={g.id}
            title={g.title}
            items={g.items}
            counts={cost.aidsItems}
            remote={false}
            collapsible
            defaultOpen={g.items.some((it) => (cost.aidsItems[it.code] ?? 0) > 0)}
            onChange={(code, n) => setCost({ aidsItems: { ...cost.aidsItems, [code]: n } })}
          />
        ))}
        {aidsGroup === 2 && (
          <Field label="智慧科技輔具的租金總共多少？" help="移位、移動、洗澡和排泄、照顧床、安全看視這 5 類。租金由出租的單位訂，先問清楚再填。">
            <NumberInput value={cost.aidsSmart} unit="元" onChange={(v) => setCost({ aidsSmart: v })} />
          </Field>
        )}
        <Field label="買的價錢比上面的金額貴嗎？" help="填總共貴多少，這部分要全部自己付。沒有就不用填。">
          <NumberInput value={cost.aidsExtra} unit="元" onChange={(v) => setCost({ aidsExtra: v })} />
        </Field>
        <SplitBox s={aids} rate={AIDS_RATE[income]} limit={AIDS_LIMIT} period="3 年內" mixed />
      </Card>
      </div>

      {next && (
        <button
          type="button"
          className="btn btn-secondary no-print"
          onClick={() => {
            setTab(next.id)
            goTo()
          }}
        >
          接著看{next.name} →
        </button>
      )}

      <details className="fold fold-card">
        <summary>注意事項</summary>
        <ol className="formula">
          <li>照顧及專業服務、交通接送的額度，當月沒用完可以保留 6 個月（6 個月算一期，期滿就歸零）。</li>
          <li>
            基本身體清潔（BA01）包含：梳頭修面、穿脫衣服、床上擦澡、床上洗頭、排泄物清理（含當次更換尿布、倒尿袋等）。
          </li>
          <li>
            基本日常照顧（BA02）包含：協助翻身、移位、上下床、坐下和起身、刷牙洗臉、穿脫衣服、上廁所、換尿布或衛生棉、倒尿桶、清洗便桶、造口袋清理、洗臉洗手、刮鬍子、剪指甲、協助吃藥、整理床鋪和換床單、會陰沖洗等，每天最多 6 單位（3 小時）。
          </li>
          <li>陪同就醫（BA14）不包含定期復健和洗腎。</li>
          <li>日間照顧、家庭托顧的價格依長照等級（第 2 到 8 級）不同，會照你選的等級自動計算。</li>
        </ol>
      </details>

      <details className="fold fold-card">
        <summary>錢是怎麼算的？</summary>
        <ol className="formula">
          <li>服務總價 ＝ 每項服務的價格 × 次數，全部加起來。</li>
          <li>額度內的部分：政府補助，自己只付「自付比例」那一份（不到 1 元的部分不算）。</li>
          <li>超過額度的部分：要全部自己付。</li>
        </ol>
        <p className="small">價格是長期照顧服務申請及給付辦法目前公告的支付價格。實際次數、等級和費用，以照管專員和個案管理員核定的照顧計畫為準。</p>
      </details>

      <div className="result-actions no-print">
        <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
          <Ico><PrinterIcon /></Ico>列印試算結果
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
      <aside className="cost-aside" aria-label="已選的服務">
        {panel}
      </aside>
      </div>

      <div className={`cost-bar no-print${sheetOpen ? ' open' : ''}`}>
        {sheetOpen && <div className="cost-sheet">{panel}</div>}
        <button type="button" className="cost-bar-btn" aria-expanded={sheetOpen} onClick={() => setSheetOpen(!sheetOpen)}>
          <span>
            照顧額度剩 <strong>{money(Math.max(0, careLimit - care.total))}</strong>
            <br />
            每月自己付 <strong>{money(monthlyPay)}</strong>
          </span>
          <span className="cost-bar-toggle">{sheetOpen ? '收起 ▼' : '已選服務 ▲'}</span>
        </button>
      </div>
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
          aria-label={`${unit}數`}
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
  collapsible?: boolean
  defaultOpen?: boolean
  onChange: (code: string, n: number) => void
}) {
  const list = (
    <ul>
      {props.items.map((it) => (
        <li key={it.code} className={(props.counts[it.code] ?? 0) > 0 ? 'item-row picked' : 'item-row'}>
          <div className="item-text">
            <strong>{it.name}</strong>
            {it.free && <span className="free-tag">額度內不用付</span>}
            <span className="item-code-small">{it.displayCode ?? it.code}</span>
            <p>{it.desc}</p>
          </div>
          <span className="item-price">
            {money(priceOf(it, props.remote))}／{it.unit}
          </span>
          <Stepper value={props.counts[it.code] ?? 0} unit="次" onChange={(n) => props.onChange(it.code, n)} />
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

function SplitBox({ s, rate, limit, period, mixed }: { s: Split; rate: number; limit: number; period: string; mixed?: boolean }) {
  if (s.total === 0) {
    return (
      <p className="split-empty" aria-live="polite">
        選好以後，這裡會算出{/^\d/.test(period) ? ` ${period}` : period}自己要付多少。
      </p>
    )
  }
  return (
    <div className="split" aria-live="polite">
      <div className="split-cells">
        <p>
          服務總價 <strong>{money(s.total)}</strong>
        </p>
        <p className="gov">
          政府補助 <strong>{money(s.gov)}</strong>
        </p>
        <p className="pay">
          {period}自己付 <strong>{money(s.pay)}</strong>
        </p>
      </div>
      <p className="split-more">
        {mixed
          ? `額度內自己付 ${money(s.copay)}${s.over > 0 ? `；另外 ${money(s.over)} 超過補助，要全部自己付` : `，還剩 ${money(limit - s.covered)} 的額度可以用`}。`
          : s.over > 0
          ? `額度內自己付 ${pct(rate)}，是 ${money(s.copay)}；超過額度的 ${money(s.over)} 要全部自己付。`
          : `自己付 ${pct(rate)}，還剩 ${money(limit - s.covered)} 的額度可以用。`}
      </p>
    </div>
  )
}


interface Line {
  key: string
  name: string
  detail: string
  amount: number
}
interface Panel {
  title: string
  period: string
  limit: number
  s: Split
  rate: number
  lines: Line[]
}

/** 剩餘額度進度條 */
function QuotaBar({ limit, used, period }: { limit: number; used: number; period: string }) {
  const remaining = Math.max(0, limit - used)
  const over = Math.max(0, used - limit)
  const ratio = limit > 0 ? Math.min(1, used / limit) : 0
  const tone = over > 0 ? 'over' : ratio >= 0.8 ? 'warn' : 'ok'
  return (
    <div className={`quota quota-${tone}`}>
      <div className="quota-text">
        <span>
          還剩 <strong>{money(remaining)}</strong>
        </span>
        <span className="small">
          共 {money(limit)}
        </span>
      </div>
      <div
        className="quota-track"
        role="progressbar"
        aria-label={`${period}額度已用`}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
      >
        <div className="quota-fill" style={{ width: `${ratio * 100}%` }} />
      </div>
      {over > 0 && <p className="quota-over">超過額度 {money(over)}，超過的部分要全額自費。</p>}
    </div>
  )
}

/** 已選的服務清單（電腦右側、手機底部） */
function SelectedPanel({ panels, monthlyPay }: { panels: Panel[]; monthlyPay: number }) {
  const anything = panels.some((p) => p.lines.length > 0)
  return (
    <div className="selected">
      <h2>已選的服務</h2>
      <p className="selected-total">
        每月自己付 <strong>{money(monthlyPay)}</strong>
      </p>
      <p className="small">照顧加交通，喘息和輔具另計。</p>
      {!anything && <p className="small">還沒選服務，按 ＋ 就會列在這裡。</p>}
      {panels.map((p) => (
        <section key={p.title} className="selected-group">
          <h3>
            {p.title}（{p.period}）
          </h3>
          <QuotaBar limit={p.limit} used={p.s.total} period={p.period === '每月' ? '本月' : p.period === '每年' ? '今年' : p.period} />
          {p.lines.length > 0 && (
            <>
              <ul>
                {p.lines.map((l) => (
                  <li key={l.key}>
                    <span>
                      {l.name}
                      {l.detail && <small>{l.detail}</small>}
                    </span>
                    <strong>{money(l.amount)}</strong>
                  </li>
                ))}
              </ul>
              <p className="selected-sum">
                政府補助 {money(p.s.gov)}，自己付 <strong>{money(p.s.pay)}</strong>
              </p>
            </>
          )}
        </section>
      ))}
    </div>
  )
}

/** 政府補助上限（＋用滿額度時的自負額推估） */
function LimitLine({ amount, per, estimate, note }: { amount: number; per: string; estimate?: number; note?: string }) {
  return (
    <div className="limit-line">
      <p>
        政府補助上限 <strong>{amount.toLocaleString('zh-TW')} 元／{per}</strong>
      </p>
      {estimate !== undefined && (
        <p>
          自負額推估 <strong>{estimate.toLocaleString('zh-TW')} 元／{per}</strong>
          <span className="small">（用滿額度時）</span>
        </p>
      )}
      {note && <p className="small">{note}</p>}
    </div>
  )
}

/** 交通接送：四區各有哪些縣市、額度和三類的自付比例 */
function ZoneTable({ current }: { current: Zone | null }) {
  const zones: Zone[] = [1, 2, 3, 4]
  return (
    <details className="fold">
      <summary>看四區的縣市和自付比例</summary>
      <ul className="bullets zone-list">
        {zones.map((z) => (
          <li key={z} className={z === current ? 'zone-now' : undefined}>
            <strong>
              第 {z} 區{z === current ? '（你選的）' : ''}：
            </strong>
            每月最多 {money(TRANSPORT_LIMIT[z])}。第二類付 {pct(TRANSPORT_RATE[z].mid)}，第三類付 {pct(TRANSPORT_RATE[z].general)}。
            <br />
            {COUNTIES.filter((c) => c.zone === z)
              .map((c) => c.name)
              .join('、')}
            {z === 4 && '，還有其他縣市的偏遠鄉鎮'}
          </li>
        ))}
      </ul>
    </details>
  )
}
