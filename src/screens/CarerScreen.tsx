import { DocIcon, Ico } from '../components/Icons'
import type { ReactNode } from 'react'
import { FlowRunner } from '../components/FlowRunner'
import { CallButton, Card, Sources, Steps, Verdict } from '../components/ui'
import { SOURCES } from '../data/meta'
import { carerResult } from '../data/results'
import type { Answers } from '../data/types'

export function CarerScreen() {
  return (
    <FlowRunner
      flowId="carer"
      intro={
        <p className="intro">
          請外籍看護（看護移工）以前都要到醫院做「巴氏量表」。現在有很多人可以免做。
          <br />
          回答幾個問題，看看你需不需要做、要怎麼申請。
        </p>
      }
      renderResult={(a, actions) => <CarerResultView a={a} actions={actions} />}
    />
  )
}

function CarerResultView({ a, actions }: { a: Answers; actions: ReactNode }) {
  const r = carerResult(a)

  return (
    <>
      <Verdict tone={r.tone} headline={r.headline}>
        <p>{r.detail}</p>
      </Verdict>

      <Card title="申請步驟">
        {r.route === 'exempt80' ? (
          <Steps
            items={[
              <>
                <strong>先在國內找看護：</strong>到「台灣就業通」網站登記找人（求才），至少刊登 7 天。網站要先註冊。
              </>,
              <>
                <strong>拿求才證明：</strong>招募期滿後 15 天內，在網站送出「聘僱國內勞工名冊」，審核通過會收到簡訊。
              </>,
              <>
                <strong>向勞動部申請：</strong>在求才證明開立後 60 天內，申請招募外籍看護的許可。
              </>,
              <>
                <strong>看護來台後：</strong>入境 15 天內，向勞動部申請聘僱許可。
              </>,
            ]}
          />
        ) : (
          <Steps
            items={
              r.route === 'assess'
                ? [
                    <>
                      <strong>到指定醫院評估：</strong>帶他到勞動部指定的評估醫院掛號，說要做「外籍看護申請的失能評估（巴氏量表）」。醫院團隊評估後會開「病症暨失能診斷證明書」。
                    </>,
                    <>
                      <strong>送到長照管理中心：</strong>拿診斷證明到所在縣市的長照管理中心，申請先在國內找看護（照管中心會推介本國照顧服務員）。
                    </>,
                    <>
                      <strong>向勞動部申請：</strong>拿到求才證明後 60 天內，申請招募外籍看護的許可。
                    </>,
                    <>
                      <strong>看護來台後：</strong>入境 15 天內，向勞動部申請聘僱許可。
                    </>,
                  ]
                : [
                    <>
                      <strong>送到長照管理中心：</strong>帶診斷證明或相關證明，到所在縣市的長照管理中心書面申請。重症大約 1 天、一般約 7 天會完成本國照顧服務員的推介。
                    </>,
                    <>
                      <strong>向勞動部申請：</strong>拿到求才證明後 60 天內，申請招募外籍看護的許可。重症案件會優先審查。
                    </>,
                    <>
                      <strong>看護來台後：</strong>入境 15 天內，向勞動部申請聘僱許可。
                    </>,
                  ]
            }
          />
        )}
      </Card>

      <Card title="要準備的資料">
        <ul className="bullets">
          {r.documents.map((d) => (
            <li key={d}>{d}</li>
          ))}
          <li>申請人（雇主）的身分證</li>
        </ul>
        <p className="small">
          申請人要是他的配偶、直系血親（例如父母、子女、孫子女）、三親等內的旁系血親（例如兄弟姊妹、姪子女、外甥），或公婆、岳父母、媳婦、女婿、孫媳婦、孫女婿、繼父母、繼子女。堂表兄弟姊妹、姊夫、大嫂不能當申請人。在台灣沒有親屬的話，可以由沒有親屬關係的人申請，或由他本人申請，但是本人申請要另外指定一個人，在他沒辦法處理時代為負責。
        </p>
      </Card>

      {r.route === 'assess' && (
        <Card title="想先知道大概幾分？">
          <p>可以先用「巴氏量表自我檢查」算算看。這只是參考，正式分數要由醫院評估。</p>
          <a className="btn btn-secondary" href="#/barthel">
            <Ico><DocIcon /></Ico>巴氏量表自我檢查
          </a>
          <p className="small">醫院評估要自費，各醫院收費不同，掛號前可以先打電話問。</p>
        </Card>
      )}

      <Card title="有問題可以問">
        <CallButton number="1955" label="打 1955 勞工諮詢專線" />
        <CallButton number="1966" label="打 1966 長照專線" />
        <p className="small">也可以請合法的人力仲介幫忙辦，仲介會收費，簽約前請先問清楚費用。</p>
      </Card>

      {actions}
      <Sources list={SOURCES.carer} />
    </>
  )
}
