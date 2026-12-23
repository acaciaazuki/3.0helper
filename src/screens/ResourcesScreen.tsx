import { PHONES } from '../data/meta'
import { Card } from '../components/ui'

const MAP_SEARCHES = [
  { q: '長期照顧管理中心', label: '長期照顧管理中心（申請長照的地方）' },
  { q: '日間照顧中心', label: '日間照顧中心（白天去、晚上回家）' },
  { q: '巷弄長照站', label: '巷弄長照站（社區的活動和共餐）' },
  { q: '社區照顧關懷據點', label: '社區照顧關懷據點' },
  { q: '輔具資源中心', label: '輔具資源中心（借用、評估輔具）' },
  { q: '區公所 社會課', label: '區公所（申請身心障礙證明）' },
]

const SITES = [
  { url: 'https://1966.gov.tw/', name: '衛福部長照專區（1966）', what: '長照服務的官方說明' },
  { url: 'https://www.sfaa.gov.tw/', name: '衛福部社會及家庭署', what: '身心障礙、老人福利' },
  { url: 'https://fw.wda.gov.tw/', name: '外國人勞動權益網（勞動部）', what: '請外籍看護的官方說明' },
  { url: 'https://www.taiwanjobs.gov.tw/', name: '台灣就業通', what: '80 歲以上申請外籍看護時，在這裡登記找人' },
]

const mapUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`

export function ResourcesScreen() {
  return (
    <div>
      <h1 className="page-title">常用電話和資源</h1>

      <Card title="專線電話（點一下就能撥）">
        <ul className="phones">
          {PHONES.map((p) => (
            <li key={p.dial}>
              <a href={`tel:${p.dial}`} className="phone">
                <span className="phone-number">{p.number}</span>
                <span className="phone-name">{p.name}</span>
                <span className="phone-what">{p.what}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="small">有生命危險請直接打 119。</p>
      </Card>

      <Card title="找附近的單位（會打開地圖）">
        <ul className="map-links">
          {MAP_SEARCHES.map((m) => (
            <li key={m.q}>
              <a className="btn btn-secondary btn-left" href={mapUrl(m.q)} target="_blank" rel="noopener noreferrer">
                📍 {m.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="small">地圖會用你手機的位置找附近的地點。是不是政府特約單位，請再打 1966 確認。</p>
      </Card>

      <Card title="官方網站">
        <ul className="sites">
          {SITES.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.name}
              </a>
              <span>{s.what}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
