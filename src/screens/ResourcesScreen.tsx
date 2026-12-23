import { PHONES } from '../data/meta'
import { PhoneIcon } from '../components/Icons'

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

const mapUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`

export function ResourcesScreen() {
  const [main, ...others] = PHONES
  return (
    <div className="resources">
      <h1 className="page-title">常用電話和資源</h1>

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
                <span aria-hidden="true">📍</span>
                <span>{m.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="small">地圖會用你手機的位置找附近的地點。是不是政府特約單位，請再打 1966 確認。</p>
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
