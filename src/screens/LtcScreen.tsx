import { CalculatorIcon, ListIcon, RouteIcon, TileArrow } from '../components/Icons'
import type { ReactNode } from 'react'
import { FlowRunner } from '../components/FlowRunner'
import { CallButton, Card, Sources, Verdict } from '../components/ui'
import { SOURCES } from '../data/meta'
import { ltcResult } from '../data/results'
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
      renderResult={(a, actions) => <LtcResultView a={a} actions={actions} />}
    />
  )
}

function LtcResultView({ a, actions }: { a: Answers; actions: ReactNode }) {
  const r = ltcResult(a)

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
        <Card title="你還可以這樣做">
          <ul className="bullets">
            <li>
              如果他因為疾病或受傷，身體或心智長期不方便，可以先
              <a href="#/disability">看看能不能申請身心障礙證明</a>。有證明就可以申請長照。
            </li>
            <li>如果不確定，打 1966 長照專線（前 5 分鐘免費）問問看。</li>
            <li>家裡附近的「社區照顧關懷據點」有共餐、健康活動，可以問里長或 1966（前 5 分鐘免費）。</li>
          </ul>
          <CallButton number="1966" label="打 1966 長照專線" />
        </Card>
      ) : (
        <>
          <Card title="下一步">
            {a.inHospital === 'yes' ? (
              <p>
                <strong>他正在住院：</strong>請病房護理師聯絡醫院的「出院準備服務」（醫院幫病人安排出院後照顧的人），出院前就幫你申請，回家就能接上服務。
              </p>
            ) : (
              <p>
                <strong>打 1966 申請（前 5 分鐘免費）：</strong>電話會轉到你住的縣市的長照管理中心，之後會有照管專員（政府派來家裡評估的人）到家評估，評估不用錢。
              </p>
            )}
            {a.inHospital !== 'yes' && <CallButton number="1966" label="打 1966 申請長照" />}
            {a.foreignCarer === 'yes' && (
              <p className="note">家裡有請外籍看護，還是可以申請，但可以用的服務比較少，請看「長照有哪些服務」。</p>
            )}
          </Card>

          <nav className="next-links" aria-label="接下來可以看">
            <a className="tile" href="#/process">
              <span className="tile-icon sky">
                <RouteIcon />
              </span>
              <span className="tile-text">
                <strong>怎麼申請？要等多久？</strong>
                <small>每一步誰會聯絡你、要準備什麼</small>
              </span>
              <TileArrow />
            </a>
            <a className="tile" href="#/services">
              <span className="tile-icon lavender">
                <ListIcon />
              </span>
              <span className="tile-text">
                <strong>有哪些服務？</strong>
                <small>照顧服務員（照服員）能做什麼、補助額度</small>
              </span>
              <TileArrow />
            </a>
            <a className="tile" href="#/cost">
              <span className="tile-icon sand">
                <CalculatorIcon />
              </span>
              <span className="tile-text">
                <strong>要付多少錢？</strong>
                <small>政府補助和自己付的試算</small>
              </span>
              <TileArrow />
            </a>
          </nav>
        </>
      )}

      {actions}
      <Sources list={SOURCES.ltc} />
    </>
  )
}
