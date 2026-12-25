import type { ReactNode } from 'react'
import { CHECKED_DATE } from '../data/meta'
import type { Source } from '../data/types'
import type { Tone } from '../data/results'
import { canSpeak, speak } from '../speech'
import { BulbIcon, CheckIcon, InfoIcon, PhoneIcon, SpeakerIcon } from './Icons'

export type HeadTone = 'mint' | 'sky' | 'sand' | 'apricot' | 'lavender' | 'coral'

/** 標題太長要換行時，只在這些地方斷，不會把「申請」拆成兩行 */
const phrases = (title: string) => title.split(/(?<=？|我可以申請|我可以請|網站)/).flatMap((t, i) => (i ? [<wbr key={i} />, t] : [t]))

/** 內頁最上面的標題區，和首頁卡片同一套顏色 */
export function PageHead({ title, lead, tone, icon }: { title: string; lead?: ReactNode; tone: HeadTone; icon: ReactNode }) {
  return (
    <header className={`page-head ${tone}`}>
      <span className="page-head-icon">{icon}</span>
      <div>
        <h1 className="page-title">{phrases(title)}</h1>
        {lead && <p className="intro">{lead}</p>}
      </div>
    </header>
  )
}

export function CallButton({ number, dial, label }: { number: string; dial?: string; label?: string }) {
  return (
    <a className="btn btn-call" href={`tel:${dial ?? number}`}>
      <span className="ico" aria-hidden="true">
        <PhoneIcon />
      </span> {label ?? `打 ${number}`}
      {number === '1966' && <span className="free-note">（前 5 分鐘免費）</span>}
    </a>
  )
}

export function SpeakButton({ text }: { text: string }) {
  if (!canSpeak) return null
  return (
    <button type="button" className="btn-speak" onClick={() => speak(text)} aria-label="唸給我聽">
      <span className="ico" aria-hidden="true">
        <SpeakerIcon />
      </span> 唸給我聽
    </button>
  )
}

const TONE_ICON: Record<Tone, ReactNode> = { good: <CheckIcon />, maybe: <BulbIcon />, no: <InfoIcon /> }

export function Verdict({ tone, headline, children }: { tone: Tone; headline: string; children?: ReactNode }) {
  return (
    <section className={`verdict verdict-${tone}`} aria-live="polite">
      <div className="verdict-row">
        <span className="verdict-icon" aria-hidden="true">
          {TONE_ICON[tone]}
        </span>
        <h2>{headline}</h2>
      </div>
      {children}
      <SpeakButton text={headline} />
    </section>
  )
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      {children}
    </section>
  )
}

export function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="steps">
      {items.map((it, i) => (
        <li key={i}>
          <span className="step-no" aria-hidden="true">
            {i + 1}
          </span>
          <div>{it}</div>
        </li>
      ))}
    </ol>
  )
}

export function Sources({ list }: { list: Source[] }) {
  return (
    <section className="sources">
      <p>
        <strong>這個結果只是參考，</strong>
        能不能申請、可以補助多少，要以政府單位實際評估為準。
      </p>
      <p>資料來源（{CHECKED_DATE}查證）：</p>
      <ul>
        {list.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {s.title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
