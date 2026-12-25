import { PageHead } from '../components/ui'
import { CalculatorIcon, CheckIcon, DocIcon, HomeIcon, ListIcon, RouteIcon, TileArrow } from '../components/Icons'

const LINKS = [
  { href: '#/ltc', title: '1. 我可以申請嗎？', sub: '回答是或否，馬上知道', tone: 'mint', icon: <CheckIcon /> },
  { href: '#/process', title: '2. 怎麼申請？要等多久？', sub: '每一步誰會打給你、要準備什麼', tone: 'sky', icon: <RouteIcon /> },
  { href: '#/services', title: '3. 有哪些服務？', sub: '到家照顧、日照、交通接送、輔具、喘息', tone: 'lavender', icon: <ListIcon /> },
  { href: '#/cost', title: '4. 要付多少錢？', sub: '政府補助多少、自己付多少', tone: 'sand', icon: <CalculatorIcon /> },
  { href: '#/summary', title: '5. 印一張申請小抄', sub: '打電話時看著講，也可以給家人看', tone: 'apricot', icon: <DocIcon /> },
]

export function ApplyScreen() {
  return (
    <div>
      <PageHead title="申請長照服務" lead={<>照順序看就好，不用一次看完。</>} tone="mint" icon={<HomeIcon />} />
      <nav className="next-links" aria-label="申請長照服務">
        {LINKS.map((l) => (
          <a key={l.href} className="tile" href={l.href}>
            <span className={`tile-icon ${l.tone}`}>{l.icon}</span>
            <span className="tile-text">
              <strong>{l.title}</strong>
              <small>{l.sub}</small>
            </span>
            <TileArrow />
          </a>
        ))}
      </nav>
    </div>
  )
}
