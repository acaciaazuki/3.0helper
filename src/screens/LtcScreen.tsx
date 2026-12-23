import { FlowRunner } from '../components/FlowRunner'
import { CallButton, Card, ResultActions, Sources, Steps, Verdict } from '../components/ui'
import { SOURCES } from '../data/meta'
import { COPAY, ltcResult } from '../data/results'
import type { Answers } from '../data/types'

export function LtcScreen() {
  return (
    <FlowRunner
      flowId="ltc"
      intro={
        <p className="intro">
          回答幾個簡單的問題，馬上知道能不能申請政府的長照服務。
          <br />
          「他」指的是需要照顧的人，也可以是你自己。
        </p>
      }
      renderResult={(a, restart) => <LtcResultView a={a} restart={restart} />}
    />
  )
}

function LtcResultView({ a, restart }: { a: Answers; restart: () => void }) {
  const r = ltcResult(a)
  const copayKey = a.income === 'low' || a.income === 'mid' || a.income === 'general' ? a.income : null

  return (
    <>
      <Verdict tone={r.tone} headline={r.headline}>
        <ul className="reasons">
          {r.reasons.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Verdict>

      {r.identity === 'no' ? (
        <>
          <Card title="你還可以這樣做">
            <ul className="bullets">
              <li>
                如果他因為疾病或受傷，身體或心智長期不方便，可以先
                <a href="#/disability">看看能不能申請身心障礙證明</a>。有證明就可以申請長照。
              </li>
              <li>如果不確定，打 1966 長照專線問問看。</li>
              <li>家裡附近的「社區照顧關懷據點」有共餐、健康活動，可以問里長或 1966。</li>
            </ul>
            <CallButton number="1966" label="打 1966 長照專線" />
          </Card>
        </>
      ) : (
        <>
          <Card title="下一步怎麼做">
            <Steps
              items={[
                a.inHospital === 'yes' ? (
                  <>
                    <strong>趁住院時申請：</strong>請病房護理師聯絡醫院的「出院準備服務」，出院前就幫你申請長照，回家就能接上服務。
                  </>
                ) : (
                  <>
                    <strong>打 1966 申請：</strong>電話會轉到你住的縣市的長照管理中心。也可以到各縣市長照管理中心臨櫃申請。
                  </>
                ),
                <>
                  <strong>照管專員到家評估：</strong>會到家裡看他生活上需要哪些幫忙，評定「長照需要等級」（第 1 到 8 級，第 2 級以上才有補助）。評估不用錢。
                </>,
                <>
                  <strong>個案管理員安排服務：</strong>和你們討論要用哪些服務，幫你聯絡服務單位。
                </>,
                <>
                  <strong>開始用服務：</strong>由政府特約的長照單位提供，自己只付一小部分。
                </>,
              ]}
            />
            <a className="btn btn-secondary" href="#/process">
              🗺️ 看完整流程圖：每一步要等多久、誰會聯絡你
            </a>
            <CallButton number="1966" label="打 1966 申請長照" />
            <p className="small">1966 服務時間：週一到週五 上午 8:30–12:00、下午 1:30–5:30。</p>
          </Card>

          <Card title="打電話時先準備好">
            <ul className="bullets">
              <li>他的姓名、身分證字號、住址、電話</li>
              <li>主要照顧的家人是誰、怎麼聯絡</li>
              <li>有的話：診斷證明、身心障礙證明、低收入戶或中低收入戶證明</li>
              <li>他現在生活上最需要幫忙的地方（例如洗澡、出門看醫生）</li>
            </ul>
          </Card>

          <Card title="可以用的 4 種服務">
            <ul className="services">
              <li>
                <strong>照顧及專業服務</strong>
                <span>照顧服務員到家幫忙洗澡、備餐，去日間照顧中心，或治療師到家教復健。</span>
                <em>每月最多 10,020 元（第 2 級）到 36,180 元（第 8 級）</em>
              </li>
              <li>
                <strong>交通接送</strong>
                <span>載去看醫生、復健或洗腎。</span>
                <em>每月最多 1,680 到 2,400 元（依住的地方）</em>
              </li>
              <li>
                <strong>輔具和居家無障礙改善</strong>
                <span>輪椅、助行器、洗澡椅、浴室扶手、斜坡等。</span>
                <em>每 3 年最多 40,000 元；115 年 7 月起另有智慧科技輔具租賃</em>
              </li>
              <li>
                <strong>喘息服務</strong>
                <span>讓照顧的家人休息，請人到家代班，或讓他短暫住進機構。</span>
                <em>每年最多 32,340 元（第 7、8 級為 48,510 元）</em>
              </li>
            </ul>
            <p className="small">實際額度依照管專員評估的等級決定。</p>
            <a className="btn btn-secondary" href="#/cost">
              🧮 試算政府補助和自己要付多少
            </a>
          </Card>

          <Card title="自己要付多少">
            {copayKey ? (
              <>
                <p>
                  依你的回答（{COPAY[copayKey].label}），大約是：
                </p>
                <CopayTable keys={[copayKey]} />
              </>
            ) : (
              <>
                <p>政府補助大部分，自己付的比例依家裡經濟狀況不同：</p>
                <CopayTable keys={['low', 'mid', 'general']} />
              </>
            )}
            <p className="small">補助的總額度不會因為家裡有錢就變少，差別只在自己付的比例。</p>
          </Card>

          {a.foreignCarer === 'yes' && (
            <Card title="家裡有請外籍看護">
              <ul className="bullets">
                <li>還是可以申請長照，但「照顧及專業服務」只能用額度的 30%，而且不能用照服員到家的居家服務。</li>
                <li>可以用專業復健、日間照顧等其他服務，也可以申請喘息服務。</li>
              </ul>
            </Card>
          )}

          <Card title="如果需要住進長照機構">
            <p>
              長照 3.0 起，住在住宿式長照機構、長照等級第 4 級以上（或身障證明中度以上）的人，每月補助最多 15,000 元，一年最多 180,000 元。詳情請問 1966。
            </p>
          </Card>
        </>
      )}

      <ResultActions onRestart={restart} />
      <Sources list={SOURCES.ltc} />
    </>
  )
}

function CopayTable({ keys }: { keys: (keyof typeof COPAY)[] }) {
  return (
    <div className="table-wrap">
      <table className="copay">
        <thead>
          <tr>
            <th scope="col">服務</th>
            {keys.map((k) => (
              <th key={k} scope="col">
                {COPAY[k].label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(
            [
              ['照顧及專業服務', 'care'],
              ['交通接送', 'transport'],
              ['輔具和無障礙', 'aids'],
              ['喘息服務', 'respite'],
            ] as const
          ).map(([label, field]) => (
            <tr key={field}>
              <th scope="row">{label}</th>
              {keys.map((k) => (
                <td key={k}>{COPAY[k][field]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
