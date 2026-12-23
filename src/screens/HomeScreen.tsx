interface Link {
  href: string
  title: string
  sub: string
}
interface Section {
  icon: string
  title: string
  links: Link[]
}

const SECTIONS: Section[] = [
  {
    icon: '🏠',
    title: '長照服務（長照 3.0）',
    links: [
      { href: '#/ltc', title: '我可以申請嗎？', sub: '回答是或否，馬上知道' },
      { href: '#/process', title: '怎麼申請？要等多久？', sub: '流程圖：每一步誰會聯絡你' },
      { href: '#/services', title: '有哪些服務？', sub: '到家照顧、日照、交通、輔具、喘息' },
      { href: '#/cost', title: '要付多少錢？', sub: '政府補助和自己付的試算' },
    ],
  },
  {
    icon: '🤝',
    title: '外籍看護',
    links: [
      { href: '#/carer', title: '我可以請外籍看護嗎？', sub: '要不要做巴氏量表、怎麼申請' },
      { href: '#/barthel', title: '巴氏量表自我檢查', sub: '10 題，自己先算分數' },
    ],
  },
  {
    icon: '📄',
    title: '身心障礙證明',
    links: [{ href: '#/disability', title: '我可以申請嗎？', sub: '資格、流程、要帶什麼' }],
  },
  {
    icon: '☎️',
    title: '電話和資源',
    links: [{ href: '#/resources', title: '常用電話和資源', sub: '專線電話、找附近的長照單位' }],
  },
]

export function HomeScreen() {
  return (
    <div>
      <h1 className="page-title home-title">家裡有人需要照顧嗎？</h1>
      <p className="intro">選你想知道的事，大部分只要回答「是」或「否」。</p>
      {SECTIONS.map((s) => (
        <section key={s.title} className="hub">
          <h2>
            <span aria-hidden="true">{s.icon}</span> {s.title}
          </h2>
          <nav className="hub-links" aria-label={s.title}>
            {s.links.map((l) => (
              <a key={l.href} className="tile" href={l.href}>
                <span className="tile-text">
                  <strong>{l.title}</strong>
                  <small>{l.sub}</small>
                </span>
                <span className="tile-arrow" aria-hidden="true">
                  ›
                </span>
              </a>
            ))}
          </nav>
        </section>
      ))}
    </div>
  )
}
