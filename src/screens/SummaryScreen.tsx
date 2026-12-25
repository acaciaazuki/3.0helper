import { DocIcon, Ico, PrinterIcon } from '../components/Icons'
import { CallButton, PageHead } from '../components/ui'
import { CARE_GROUPS, RESPITE_ITEMS, communityItems, type Item } from '../data/cost'
import { LTC_IDENTITY_IDS, LTC_NEED_IDS } from '../data/flows'
import { IDENTITY_TEXT, NEED_TEXT } from '../data/results'
import { useStore } from '../store'
import { PROCESS_STEPS } from './ProcessScreen'

/** 申請小抄：把答過的狀況、要準備的資料、電話整理成一張，可以列印或給家人看 */
export function SummaryScreen() {
  const ltc = useStore((s) => s.answers.ltc)
  const cost = useStore((s) => s.cost)

  const identity = LTC_IDENTITY_IDS.filter((id) => ltc[id] === 'yes').map((id) => IDENTITY_TEXT[id])
  const needs = LTC_NEED_IDS.filter((id) => ltc[id] === 'yes').map((id) => NEED_TEXT[id])
  const allCare: Item[] = [...CARE_GROUPS.flatMap((g) => g.items), ...communityItems(cost.level)]
  const wanted = [
    ...allCare.filter((it) => (cost.care[it.code] ?? 0) > 0).map((it) => `${it.name}：每月 ${cost.care[it.code]} 次`),
    ...(cost.trips > 0 ? [`交通接送：每月 ${cost.trips} 趟`] : []),
    ...RESPITE_ITEMS.filter((it) => (cost.respite[it.code] ?? 0) > 0).map((it) => `${it.name}：每年 ${cost.respite[it.code]} 次`),
  ]
  const answeredAnything = identity.length > 0 || needs.length > 0

  return (
    <div className="cheat-sheet">
      <PageHead title="我的長照申請小抄" lead={<>打 1966（前 5 分鐘免費）的時候看著講，也可以印出來，或用手機拍下來傳給家人。</>} tone="apricot" icon={<DocIcon />} />

      {!answeredAnything && (
        <p className="note no-print">
          還沒回答「我可以申請嗎？」的問題。先去<a href="#/ltc">回答幾題</a>，這裡就會自動整理他的狀況。
        </p>
      )}

      <section className="card summary-block">
        <h2>他的狀況</h2>
        {identity.length > 0 && <p>他{identity.join('、')}。</p>}
        {needs.length > 0 ? (
          <>
            <p>生活上需要幫忙的地方：</p>
            <ul className="bullets">
              {needs.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </>
        ) : (
          <p className="write-line">生活上需要幫忙的地方：＿＿＿＿＿＿＿＿＿＿＿＿＿＿</p>
        )}
        {ltc.foreignCarer === 'yes' && <p>家裡有請外籍看護。</p>}
        {ltc.inHospital === 'yes' && <p>他現在正在住院。</p>}
      </section>

      {wanted.length > 0 && (
        <section className="card summary-block">
          <h2>想用的服務（費用試算裡選的）</h2>
          <ul className="bullets">
            {wanted.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="small">實際次數由照管專員和個案管理員一起決定。</p>
        </section>
      )}

      <section className="card summary-block">
        <h2>打電話前先準備</h2>
        <ul className="checklist">
          {(PROCESS_STEPS[0].prep ?? []).map((x) => (
            <li key={x}>□ {x}</li>
          ))}
        </ul>
      </section>

      <section className="card summary-block">
        <h2>聯絡人（拿到電話就寫下來）</h2>
        <p className="write-line">照管專員（政府派來家裡評估的人）：＿＿＿＿＿＿　電話：＿＿＿＿＿＿＿</p>
        <p className="write-line">個案管理員（幫你安排服務的人）：＿＿＿＿＿＿　電話：＿＿＿＿＿＿＿</p>
        <p className="write-line">服務單位：＿＿＿＿＿＿＿＿＿＿　電話：＿＿＿＿＿＿＿</p>
        <p>
          <strong>長照專線：1966</strong>（前 5 分鐘免費）　<strong>反詐騙：165</strong>
        </p>
        <p className="small">照管專員和個案管理員不會叫你匯錢，也不會要提款卡或密碼。</p>
      </section>

      <div className="result-actions no-print">
        <button type="button" className="btn btn-call" onClick={() => window.print()}>
          <Ico><PrinterIcon /></Ico>列印這張小抄
        </button>
        <CallButton number="1966" label="打 1966 申請長照" />
      </div>
    </div>
  )
}
