import { FlowRunner } from '../components/FlowRunner'
import { Card, ResultActions, Sources, Verdict } from '../components/ui'
import { BARTHEL_ITEMS } from '../data/flows'
import { SOURCES } from '../data/meta'
import { barthelLevel, barthelScore } from '../data/results'
import type { Answers } from '../data/types'

export function BarthelScreen() {
  return (
    <FlowRunner
      flowId="barthel"
      intro={
        <p className="intro">
          巴氏量表有 10 題，看他平常生活自己能做到多少，滿分 100 分，分數越低代表越需要照顧。
          <br />
          請選最接近他「平常」狀況的答案。
        </p>
      }
      renderResult={(a, restart) => <BarthelResult a={a} restart={restart} />}
    />
  )
}

function BarthelResult({ a, restart }: { a: Answers; restart: () => void }) {
  const score = barthelScore(a)
  const level = barthelLevel(score)
  return (
    <>
      <Verdict tone={level.tone} headline={`大約 ${score} 分：${level.label}`}>
        <p>這是你自己估的分數，只能當參考。申請外籍看護時，正式結果要由指定醫院的醫療團隊評估。</p>
      </Verdict>

      <Card title="每一題的分數">
        <div className="table-wrap">
          <table className="copay">
            <tbody>
              {BARTHEL_ITEMS.map((it) => {
                const opt = it.options.find((o) => o.value === a[it.id])
                return (
                  <tr key={it.id}>
                    <th scope="row">{it.text}</th>
                    <td>{opt?.label}</td>
                    <td className="num">{Number(a[it.id] ?? 0)} 分</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="這個分數代表什麼">
        <ul className="bullets">
          <li>滿 80 歲的長者申請外籍看護，現在不用做巴氏量表。</li>
          <li>未滿 80 歲，要由醫院團隊判斷「需要全天候照顧」才能申請。以前常用 35 分以下當參考，但現在以醫院團隊的整體評估為準。</li>
          <li>不論分數多少，只要生活上需要人幫忙，都可以打 1966（前 5 分鐘免費）申請長照評估。</li>
        </ul>
        <a className="btn btn-secondary" href="#/carer">
          看看能不能請外籍看護
        </a>
        <a className="btn btn-secondary" href="#/ltc">
          看看能不能申請長照
        </a>
      </Card>

      <ResultActions onRestart={restart} />
      <Sources list={SOURCES.carer} />
    </>
  )
}
