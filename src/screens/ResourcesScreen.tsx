import { PhoneIcon, PinIcon } from '../components/Icons'
import { OLD_AGE_ALLOWANCE, money } from '../data/cost'
import { PHONES, SOURCES, mapUrl } from '../data/meta'
import { CallButton, Sources, PageHead } from '../components/ui'

const MAP_SEARCHES = [
  { q: '長期照顧管理中心', label: '長期照顧管理中心（申請長照的地方）' },
  { q: '日間照顧中心', label: '日間照顧中心（白天去、晚上回家）' },
  { q: '巷弄長照站', label: '巷弄長照站（社區的活動和共餐）' },
  { q: '社區照顧關懷據點', label: '社區照顧關懷據點' },
  { q: '輔具資源中心', label: '輔具資源中心（借用、評估輔具）' },
  { q: '區公所 社會課', label: '區公所（申請身心障礙證明）' },
]

const SITES = [
  { url: 'https://1966.gov.tw/', name: '衛福部長照專區（1966）', what: '長照服務的官方說明', icon: '長' },
  { url: 'https://www.sfaa.gov.tw/', name: '衛福部社會及家庭署', what: '身心障礙、老人福利', icon: '福' },
  { url: 'https://fw.wda.gov.tw/', name: '外國人勞動權益網（勞動部）', what: '請外籍看護的官方說明', icon: '勞' },
  { url: 'https://www.taiwanjobs.gov.tw/', name: '台灣就業通', what: '80 歲以上申請外籍看護時，在這裡登記找人', icon: '就' },
]

export function ResourcesScreen() {
  const [main, ...others] = PHONES
  return (
    <div className="resources">
      <PageHead title="常用電話和補助" tone="coral" icon={<PhoneIcon />} />

      <section className="res-section">
        <h2 className="res-title">專線電話（點一下就能撥）</h2>
        <ul className="phone-grid">
          <li className="phone-main">
            <a href={`tel:${main.dial}`} className="phone-card">
              <span className="phone-icon" aria-hidden="true">
                <PhoneIcon />
              </span>
              <span className="phone-body">
                <span className="phone-name">{main.name}</span>
                <span className="phone-number">{main.number}</span>
                <span className="phone-what">{main.what}</span>
              </span>
            </a>
          </li>
          {others.map((p) => (
            <li key={p.dial}>
              <a href={`tel:${p.dial}`} className="phone-card">
                <span className="phone-icon" aria-hidden="true">
                  <PhoneIcon />
                </span>
                <span className="phone-body">
                  <span className="phone-name">{p.name}</span>
                  <span className="phone-number">{p.number}</span>
                  <span className="phone-what">{p.what}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="small">有生命危險請直接打 119。</p>
      </section>

      <section className="res-section">
        <h2 className="res-title">找附近的單位（會打開地圖）</h2>
        <ul className="map-grid">
          {MAP_SEARCHES.map((m) => (
            <li key={m.q}>
              <a className="map-card" href={mapUrl(m.q)} target="_blank" rel="noopener noreferrer">
                <span className="ico" aria-hidden="true"><PinIcon /></span>
                <span>{m.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="small">地圖會用你手機的位置找附近的地點。是不是政府特約單位，請再打 1966（前 5 分鐘免費）確認。</p>
      </section>

      <section className="res-section">
        <h2 className="res-title">還可以申請的補助</h2>
        <div className="card">
          <ul className="bullets">
            <li>
              <strong>中低收入老人生活津貼：</strong>65 歲以上、家裡收入和財產在標準以下，每月 {money(OLD_AGE_ALLOWANCE.second)}或 {money(OLD_AGE_ALLOWANCE.first)}。這是 115 年 7 月起調高的金額，之前少發的，政府預計 115 年 12 月底補發，已經在領的人不用申請。沒領過的人，向戶籍所在地的區公所或鄉鎮市公所申請。
            </li>
            <li>
              <strong>中低收入老人特別照顧津貼：</strong>已經領上面的生活津貼、失能重度、由家人在家照顧，而且沒有用居家服務也沒請看護，照顧的家人每月可以領 5,000 元。照顧的人要是 16 到 64 歲，而且沒有全職工作。向縣市政府申請，可以先問區公所。
            </li>
            <li>
              <strong>身心障礙者生活補助：</strong>有身心障礙證明、家裡收入在標準以下，每月 5,000 到 11,713 元（115 年 7 月起），依家裡收入和障礙等級不同。向區公所或鄉鎮市公所申請。
            </li>
            <li>
              <strong>低收入戶、中低收入戶：</strong>有這個身分，就是長照的第一類，在額度內不用付。每年的收入標準會調整，116 年 1 月起用新的標準。向區公所申請。
            </li>
            <li>
              <strong>住機構的補助：</strong>每月最多 15,000 元。看<a href="#/facility">適合的機構和補助</a>。
            </li>
          </ul>
          <p className="small">每個縣市還有自己的補助，條件不同。不確定可以申請什麼，打 1957 福利諮詢專線問。</p>
          <CallButton number="1957" label="打 1957 問補助" />
        </div>
        <Sources list={SOURCES.subsidy} />
      </section>

      <section className="res-section">
        <h2 className="res-title">官方網站</h2>
        <ul className="site-grid">
          {SITES.map((s) => (
            <li key={s.url}>
              <a className="site-card" href={s.url} target="_blank" rel="noopener noreferrer">
                <span className="site-icon" aria-hidden="true">
                  {s.icon}
                </span>
                <span className="site-body">
                  <strong>{s.name}</strong>
                  <span>{s.what}</span>
                </span>
                <span className="site-out" aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
