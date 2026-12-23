import { FlowRunner } from '../components/FlowRunner'
import { CallButton, Card, ResultActions, Sources, Verdict } from '../components/ui'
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
      renderResult={(a, restart) => <LtcResultView a={a} restart={restart} />}
    />
  )
}

function LtcResultView({ a, restart }: { a: Answers; restart: () => void }) {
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
            <li>如果不確定，打 1966 長照專線問問看。</li>
            <li>家裡附近的「社區照顧關懷據點」有共餐、健康活動，可以問里長或 1966。</li>
          </ul>
          <CallButton number="1966" label="打 1966 長照專線" />
        </Card>
      ) : (
        <>
          <Card title="下一步">
            {a.inHospital === 'yes' ? (
              <p>
                <strong>他正在住院：</strong>請病房護理師聯絡醫院的「出院準備服務」，出院前就幫你申請，回家就能接上服務。
              </p>
            ) : (
              <p>
                <strong>打 1966 申請：</strong>電話會轉到你住的縣市的長照管理中心，之後會有照管專員到家評估，評估不用錢。
              </p>
            )}
            {a.inHospital !== 'yes' && <CallButton number="1966" label="打 1966 申請長照" />}
            {a.foreignCarer === 'yes' && (
              <p className="note">家裡有請外籍看護，還是可以申請，但可以用的服務比較少，請看「長照有哪些服務」。</p>
            )}
          </Card>

          <nav className="next-links" aria-label="接下來可以看">
            <a className="tile" href="#/process">
              <span className="tile-text">
                <strong>🗺️ 怎麼申請？要等多久？</strong>
                <small>每一步誰會聯絡你、要準備什麼</small>
              </span>
              <span className="tile-arrow" aria-hidden="true">
                ›
              </span>
            </a>
            <a className="tile" href="#/services">
              <span className="tile-text">
                <strong>📋 有哪些服務？</strong>
                <small>照服員能做什麼、補助額度</small>
              </span>
              <span className="tile-arrow" aria-hidden="true">
                ›
              </span>
            </a>
            <a className="tile" href="#/cost">
              <span className="tile-text">
                <strong>🧮 要付多少錢？</strong>
                <small>政府補助和自己付的試算</small>
              </span>
              <span className="tile-arrow" aria-hidden="true">
                ›
              </span>
            </a>
          </nav>
        </>
      )}

      <ResultActions onRestart={restart} />
      <Sources list={SOURCES.ltc} />
    </>
  )
}
