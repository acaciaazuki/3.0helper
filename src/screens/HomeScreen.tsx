import { CallButton } from '../components/ui'

const TILES = [
  { href: '#/ltc', icon: '🏠', title: '我可以申請長照服務嗎？', sub: '長照 3.0：到家照顧、日照、交通接送、輔具、喘息' },
  { href: '#/process', icon: '🗺️', title: '長照怎麼申請？', sub: '流程圖：每一步要等多久、誰會打給你' },
  { href: '#/cost', icon: '🧮', title: '長照服務要付多少錢？', sub: '洗澡、備餐、日照、交通接送、喘息的補助和自付額試算' },
  { href: '#/carer', icon: '🤝', title: '我可以請外籍看護嗎？', sub: '巴氏量表要不要做、怎麼申請' },
  { href: '#/disability', icon: '📄', title: '我可以申請身心障礙證明嗎？', sub: '資格、流程、要帶什麼' },
  { href: '#/resources', icon: '☎️', title: '常用電話和資源', sub: '專線電話、找附近的長照單位' },
]

export function HomeScreen() {
  return (
    <div>
      <h1 className="page-title home-title">家裡有人需要照顧嗎？</h1>
      <p className="intro">點一下你想知道的事，回答「是」或「否」，馬上看到結果。</p>
      <nav className="tiles" aria-label="主要功能">
        {TILES.map((t) => (
          <a key={t.href} className="tile" href={t.href}>
            <span className="tile-icon" aria-hidden="true">
              {t.icon}
            </span>
            <span className="tile-text">
              <strong>{t.title}</strong>
              <small>{t.sub}</small>
            </span>
            <span className="tile-arrow" aria-hidden="true">
              ›
            </span>
          </a>
        ))}
      </nav>
      <div className="home-call">
        <p>不想自己看？直接打電話問：</p>
        <CallButton number="1966" label="打 1966 長照專線" />
      </div>
    </div>
  )
}
