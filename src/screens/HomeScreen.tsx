import type { ReactNode } from 'react'
import { DocIcon, HandsIcon, HomeIcon, TileArrow } from '../components/Icons'

interface Choice {
  href: string
  icon: ReactNode
  title: string
  sub: string
}

const CHOICES: Choice[] = [
  { href: '#/apply', icon: <HomeIcon />, title: '申請長照服務', sub: '能不能申請、怎麼申請、要付多少錢' },
  { href: '#/carer', icon: <HandsIcon />, title: '請外籍看護', sub: '要不要做巴氏量表、怎麼申請' },
  { href: '#/disability', icon: <DocIcon />, title: '辦身心障礙證明', sub: '資格、流程、要帶什麼' },
]

export function HomeScreen() {
  return (
    <div>
      <header className="hero">
        <span className="hero-badge">長照申請小幫手・陪你一步一步來</span>
        <h1 className="page-title home-title">你想做什麼？</h1>
        <span className="hero-line" aria-hidden="true" />
        <p className="intro">按一個最接近的，大部分只要回答「是」或「否」。</p>
      </header>
      <nav className="big-choices" aria-label="你想做什麼">
        {CHOICES.map((c) => (
          <a key={c.href} className="tile big-choice" href={c.href}>
            <span className="hub-icon">{c.icon}</span>
            <span className="tile-text">
              <strong>{c.title}</strong>
              <small>{c.sub}</small>
            </span>
            <TileArrow />
          </a>
        ))}
      </nav>
      <p className="home-more">
        不知道從哪裡開始？直接打 <a href="tel:1966">長照專線 1966（前 5 分鐘免費）</a>，或看<a href="#/resources">常用電話和補助</a>。
      </p>
    </div>
  )
}
