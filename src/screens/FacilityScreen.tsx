import { PinIcon } from '../components/Icons'
import type { ReactNode } from 'react'
import { FlowRunner } from '../components/FlowRunner'
import { CallButton, Card, Sources, Steps, Verdict } from '../components/ui'
import { FACILITY_MONTHLY, money } from '../data/cost'
import { FACILITY_LEGACY_MONTHLY, FACILITY_TOPUP_MONTHLY, FACILITY_TYPES, facilityHeadline, facilityMatches, facilitySubsidy, type FacilityType } from '../data/facility'
import { SOURCES, mapUrl } from '../data/meta'
import type { Answers } from '../data/types'

export function FacilityScreen() {
  return (
    <FlowRunner
      flowId="facility"
      intro={
        <p className="intro">
          回答他的狀況，看看可以先找哪一種機構，還有住機構每個月可以領多少補助。
          <br />
          「他」指的是要住機構的人，也可以是你自己。
        </p>
      }
      renderResult={(a, actions) => <FacilityResult a={a} actions={actions} />}
    />
  )
}

const SUBSIDY_LABEL = (t: FacilityType) => (t.subsidy ? '可以申請住宿補助' : '不能申請住宿補助')

function FacilityResult({ a, actions }: { a: Answers; actions: ReactNode }) {
  const matches = facilityMatches(a)
  const s = facilitySubsidy(a)
  const noBed = matches.length > 0 && matches.every((t) => !t.subsidy)

  return (
    <>
      <Verdict tone={matches.length ? 'good' : 'maybe'} headline={facilityHeadline(a)}>
        {matches.length > 0 ? (
          <p>能不能收，要由機構看過他的狀況才決定。先打電話問有沒有空床，再去現場看。</p>
        ) : (
          <p>他生活上大多可以自己來，可以先用到家裡的服務，或白天去日間照顧中心。</p>
        )}
      </Verdict>

      {matches.length === 0 && (
        <nav className="result-actions" aria-label="可以先看">
          <a className="btn btn-secondary" href="#/services">
            看長照有哪些服務
          </a>
        </nav>
      )}

      {matches.length > 0 && (
        <Card title="適合他的機構">
          <ol className="facility-list">
            {matches.map((t) => (
              <li key={t.id}>
                <h4>{t.name}</h4>
                <p>
                  <strong>收什麼人：</strong>
                  {t.who}
                </p>
                {t.note && <p className="small">{t.note}</p>}
                <p className="small">{SUBSIDY_LABEL(t)}</p>
                <a className="map-card" href={mapUrl(t.map)} target="_blank" rel="noopener noreferrer">
                  <span className="ico" aria-hidden="true"><PinIcon /></span>
                  <span>找附近的{t.name}</span>
                </a>
              </li>
            ))}
          </ol>
          {a.age === '60' && <p className="note">60 到 64 歲要住老人福利機構（長照中心、安養機構），通常要自己付費，而且要看機構有沒有空間，請先問。</p>}
          <p className="small">是榮民的話，也可以問榮民服務處，了解榮譽國民之家。</p>
        </Card>
      )}

      <Card title="每個月可以領多少補助">
        {noBed && s.monthly > 0 ? (
          <p>安養床不能申請這個補助。如果之後改住其他種類的機構，每個月最多可以領 {money(s.monthly)}。</p>
        ) : (
          <>
            {s.monthly > 0 && (
              <p className="level-quota">
                {s.kind === 'topup' ? '每月再多' : '每月最多'} <strong>{money(s.monthly)}</strong>
                <br />
                <span>一年最多 {money(s.monthly * 12)}</span>
              </p>
            )}
            <p>{s.text}</p>
            {a.other === 'unsure' && s.monthly > 0 && <p className="note">申請前先問縣市政府，他有沒有在領其他住機構的補助，因為不能重複領。</p>}
          </>
        )}
        <details className="fold">
          <summary>看所有人的補助金額</summary>
          <ul className="bullets">
            <li>
              <strong>長照第 4 級以上，或身障證明中度以上：</strong>每月最多 {money(FACILITY_MONTHLY)}，一年最多 {money(FACILITY_MONTHLY * 12)}。
            </li>
            <li>
              <strong>112 年 1 月 1 日以前就住到現在、沒達到第 4 級：</strong>每月最多 {money(FACILITY_LEGACY_MONTHLY)}，一年最多 {money(FACILITY_LEGACY_MONTHLY * 12)}。
            </li>
            <li>
              <strong>已經領身心障礙者住宿補助、證明中度以上：</strong>原本的照領，每月再加 {money(FACILITY_TOPUP_MONTHLY)}。
            </li>
          </ul>
        </details>
        <ul className="bullets">
          <li>當月實際住滿一半以上的天數，才算 1 個月。</li>
          <li>補助不會超過自己實際付的住宿費用。</li>
          <li>領這個補助的月份，不能同時用長照的服務，例如到家照顧、日間照顧、交通接送。</li>
          <li>要是本國國民，住的也要是合法立案的機構。</li>
        </ul>
      </Card>

      <Card title="怎麼申請補助">
        <Steps
          items={[
            <>
              <strong>先評估：</strong>還沒有長照等級，也沒有身障證明中度以上，先打 1966 申請評估。
            </>,
            <>
              <strong>準備資料：</strong>申請書、他的身分證影本、入住機構的契約書、存摺影本，加上長照等級的核定函或身心障礙證明。
            </>,
            <>
              <strong>送出申請：</strong>向機構所在地的縣市政府申請，由他本人或簽約的家人提出。很多機構可以幫忙送，先問機構。
            </>,
            <>
              <strong>等錢入帳：</strong>一年分兩次審查，錢會匯到申請時填的帳戶。在這之前，機構的費用要先自己付。
            </>,
          ]}
        />
        <p>
          <strong>116 年的申請時間：</strong>6 月 30 日以前申請，上半年的補助 7 月審查；最晚 12 月 16 日以前要申請。
        </p>
        <p className="small">115 年的申請已經在 12 月 16 日截止。115 年 12 月已經核定有資格，而且繼續住同一家的人，116 年可以不用重新申請。換機構就要重新申請。</p>
        <CallButton number="1966" label="打 1966 問補助" />
      </Card>

      <Card title="去看機構前，先問這些">
        <ul className="bullets">
          <li>他的狀況你們收嗎？現在有空床嗎？</li>
          <li>每個月多少錢？尿布、營養品、耗材、陪看醫生要不要另外付？</li>
          <li>晚上有幾位照服員？整晚都有護理人員嗎？</li>
          <li>身體不舒服時送哪一家醫院？多久會通知家人？</li>
        </ul>
        <p className="small">
          到現場時，看有沒有貼出設立許可證書。哪些住宿式長照機構評鑑合格，可以查
          <a href="https://1966.gov.tw/LTC/cp-6457-69929-207.html" target="_blank" rel="noopener noreferrer">
            衛福部的評鑑結果
          </a>
          。新開的可能還沒評鑑，可以查
          <a href="https://www.mohw.gov.tw/dl-78174-63873444-aa54-4671-9fc6-e6006e84c5b2.html" target="_blank" rel="noopener noreferrer">
            衛福部的完整機構清冊
          </a>
          （點了會下載檔案）。兩邊都找不到就打 1966 問。
        </p>
      </Card>

      <details className="fold fold-card">
        <summary>看全部 {FACILITY_TYPES.length} 種機構</summary>
        <ul className="bullets">
          {FACILITY_TYPES.map((t) => (
            <li key={t.id}>
              <strong>{t.name}：</strong>
              {t.who}
              {t.subsidy ? '' : '不能申請住宿補助。'}
            </li>
          ))}
        </ul>
        <p className="small">長照中心和安養機構是老人福利機構，主要收 65 歲以上的人。</p>
      </details>

      {actions}
      <Sources list={SOURCES.facility} />
    </>
  )
}
