import { FlowRunner } from '../components/FlowRunner'
import { CallButton, Card, ResultActions, Sources, Steps, Verdict } from '../components/ui'
import { SOURCES } from '../data/meta'
import { disabilityResult } from '../data/results'
import type { Answers } from '../data/types'

export function DisabilityScreen() {
  return (
    <FlowRunner
      flowId="disability"
      intro={
        <p className="intro">
          身心障礙證明可以讓他用到很多福利，例如生活補助、交通優惠、輔具補助，也可以申請長照。
          <br />
          回答幾個問題，看看怎麼申請。
        </p>
      }
      renderResult={(a, restart) => <DisabilityResultView a={a} restart={restart} />}
    />
  )
}

const CATEGORIES = [
  '神經系統、精神和心智功能（例如失智、中風、精神疾病、智能障礙）',
  '眼睛、耳朵等感官功能（看不清楚、聽不清楚、平衡障礙）',
  '聲音和說話功能',
  '心臟、血液、免疫和呼吸功能',
  '消化、新陳代謝和內分泌功能',
  '泌尿和生殖功能（例如洗腎）',
  '神經、肌肉、骨骼的活動功能（手腳不方便）',
  '皮膚功能（例如嚴重燒燙傷）',
]

function DisabilityResultView({ a, restart }: { a: Answers; restart: () => void }) {
  const r = disabilityResult(a)
  const showSteps = !(a.hasCert === 'yes' && (a.certNeed === 'lost' || a.certNeed === 'benefits')) && a.longterm !== 'no'
  const showBenefits = a.longterm !== 'no'

  return (
    <>
      <Verdict tone={r.tone} headline={r.headline}>
        <ul className="reasons">
          {r.notes.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Verdict>

      {showSteps && (
        <Card title="申請步驟">
          <Steps
            items={[
              <>
                <strong>到區公所申請：</strong>到「戶籍所在縣市」的任何一個區公所（社會課），填申請表，領「身心障礙鑑定表」。
              </>,
              <>
                <strong>到鑑定醫院鑑定：</strong>帶鑑定表到政府指定的鑑定醫院掛號，由醫師和專業人員評估身體功能和生活活動。
              </>,
              <>
                <strong>政府審核：</strong>醫院把結果送到衛生局，再轉給社會局做需求評估，看需要哪些服務。
              </>,
              <>
                <strong>領證明：</strong>等區公所通知去領身心障礙證明。整個流程大約 1 到 2 個月（各縣市不同）。
              </>,
            ]}
          />
        </Card>
      )}

      {showSteps && (
        <Card title="要帶的東西">
          <ul className="bullets">
            <li>最近 3 個月內拍的一吋半身照片 3 張</li>
            <li>身分證（未滿 14 歲可帶戶口名簿）</li>
            <li>印章</li>
            <li>請家人代辦：另外帶代辦人的身分證、印章和委託書</li>
          </ul>
          <p className="small">鑑定費用大多由政府支付，但掛號費或部分檢查費可能要自己付，請先問醫院。</p>
        </Card>
      )}

      {showBenefits && (
        <Card title="有證明可能可以用的福利">
          <ul className="bullets">
            <li>申請長照服務（不論年齡）</li>
            <li>身心障礙者生活補助（依家庭收入）</li>
            <li>健保費、輔具費用補助</li>
            <li>搭車優惠、愛心陪伴票、身障停車證</li>
            <li>復康巴士接送</li>
            <li>所得稅的身心障礙特別扣除額</li>
          </ul>
          <p className="small">實際福利依縣市和障礙等級不同，可以打 1957 或問區公所。</p>
          <CallButton number="1957" label="打 1957 福利諮詢專線" />
        </Card>
      )}

      {showSteps && (
        <Card title="身心障礙的 8 大類">
          <ul className="bullets">
            {CATEGORIES.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Card>
      )}

      <ResultActions onRestart={restart} />
      <Sources list={SOURCES.disability} />
    </>
  )
}
