import { ArrowIcon, BuildingIcon, DocIcon, ExternalIcon, FolderIcon, HandsIcon, HomeHeartIcon, HomeIcon, LevelsIcon, NotebookIcon, PhoneIcon } from '../components/Icons'
import type { ReactNode } from 'react'
import { ShareSite } from '../components/Share'
import { DEMENTIA_SITE } from '../data/meta'
import { FLOWS, answeredPath } from '../data/flows'
import { go } from '../router'
import { useStore } from '../store'

interface Choice {
  href: string
  icon: ReactNode
  title: string
  sub: string
  tone: 'mint' | 'sky' | 'apricot' | 'lavender' | 'coral' | 'sand'
}

const CHOICES: Choice[] = [
  { href: '#/apply', icon: <HomeIcon />, title: '申請長照服務', sub: '怎麼申請、有哪些服務、要付多少錢', tone: 'mint' },
  { href: '#/levels', icon: <LevelsIcon />, title: '依長照等級找服務', sub: '每一級補助多少、能用什麼、附近哪裡有', tone: 'sky' },
  { href: '#/facility', icon: <BuildingIcon />, title: '找適合的機構', sub: '依他的狀況挑機構、每月可以補助多少', tone: 'sand' },
  { href: '#/carer', icon: <HandsIcon />, title: '請外籍看護', sub: '要不要做巴氏量表、怎麼申請', tone: 'apricot' },
  { href: '#/disability', icon: <DocIcon />, title: '辦身心障礙證明', sub: '資格、流程、要帶什麼', tone: 'lavender' },
  { href: '#/resources', icon: <PhoneIcon />, title: '常用電話和補助', sub: '專線電話、附近的單位、還能申請的補助', tone: 'coral' },
]

export function HomeScreen() {
  const answers = useStore((s) => s.answers.ltc)
  const reset = useStore((s) => s.reset)
  const savedCount = useStore((s) => s.saved.length)
  const started = answeredPath(FLOWS.ltc, answers).length > 0
  const done = started && !FLOWS.ltc.next(answers)
  const hint = done ? '看上次的結果' : started ? '接著上次的地方回答' : '大約 10 題，馬上知道'

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-text">
          <h1>家人需要照顧，可以申請哪些幫忙？</h1>
          <p className="hero-sub">回答幾個簡單的問題，大部分只要按「是」或「否」，馬上知道能不能申請政府的長照服務。</p>
          <div className="hero-actions">
            <a className="cta" href="#/ltc">
              <span>
                我可以申請嗎？
                <span className="cta-hint">{hint}</span>
              </span>
              <ArrowIcon />
            </a>
            {started && (
              <button
                type="button"
                className="cta secondary"
                onClick={() => {
                  reset('ltc')
                  go('/ltc')
                }}
              >
                從頭重新回答
              </button>
            )}
          </div>
        </div>
        <div className="hero-art">
          <img
            src="/family-960.webp"
            srcSet="/family-520.webp 520w, /family-960.webp 960w"
            sizes="(max-width: 760px) 80vw, 380px"
            width={960}
            height={678}
            alt="家人把手搭在爺爺肩上，兩人看著對方微笑"
            decoding="async"
          />
        </div>
      </section>

      <h2 className="section-title">
        <span className="section-icon">
          <NotebookIcon />
        </span>
        你也可以直接看
      </h2>
      <nav className="cards" aria-label="你也可以直接看">
        {CHOICES.map((c) => (
          <a key={c.href} className={`qcard ${c.tone}`} href={c.href}>
            <span className="qcard-icon">{c.icon}</span>
            <span className="qcard-text">
              <span className="qcard-title">{c.title}</span>
              <span className="qcard-hint">{c.sub}</span>
            </span>
          </a>
        ))}
      </nav>

      {savedCount > 0 && (
        <a className="saved-link" href="#/saved">
          <FolderIcon />
          看我存下來的結果（{savedCount} 筆）
        </a>
      )}

      <a className="sister-site" href={DEMENTIA_SITE} target="_blank" rel="noopener noreferrer">
        <span className="qcard-icon">
          <HomeHeartIcon />
        </span>
        <span className="qcard-text">
          <span className="qcard-title">家人有失智症？看「失智照護小幫手」</span>
          <span className="qcard-hint">依失智程度找服務、防走失、去哪裡看醫生</span>
        </span>
        <ExternalIcon />
      </a>

      <ShareSite />

      <a className="call-banner" href="tel:1966">
        <span className="call-banner-icon">
          <PhoneIcon />
        </span>
        <span>
          不知道從哪裡開始？直接打長照專線 <b>1966</b>（前 5 分鐘免費）
        </span>
      </a>
    </div>
  )
}
