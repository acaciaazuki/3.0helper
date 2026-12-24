import type { ReactNode } from 'react'
import { CHECKED_DATE } from '../data/meta'
import type { Source } from '../data/types'
import type { Tone } from '../data/results'
import { canSpeak, speak } from '../speech'

export function CallButton({ number, dial, label }: { number: string; dial?: string; label?: string }) {
  return (
    <a className="btn btn-call" href={`tel:${dial ?? number}`}>
      <span aria-hidden="true">📞</span> {label ?? `打 ${number}`}
      {number === '1966' && <span className="free-note">（前 5 分鐘免費）</span>}
    </a>
  )
}

export function SpeakButton({ text }: { text: string }) {
  if (!canSpeak) return null
  return (
    <button type="button" className="btn-speak" onClick={() => speak(text)} aria-label="唸給我聽">
      <span aria-hidden="true">🔊</span> 唸給我聽
    </button>
  )
}

const TONE_ICON: Record<Tone, string> = { good: '✅', maybe: '💡', no: 'ℹ️' }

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

export function ResultActions({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="result-actions no-print">
      <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
        🖨️ 列印這個結果
      </button>
      <button type="button" className="btn btn-secondary" onClick={onRestart}>
        ↺ 重新回答
      </button>
    </div>
  )
}
