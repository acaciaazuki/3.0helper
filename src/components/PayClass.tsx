import { CARE_RATE, AIDS_RATE, INCOME_LABEL, INCOME_WHO, TRANSPORT_RATE, pct, type Income } from '../data/cost'

const CLASSES = Object.keys(INCOME_LABEL) as Income[]

/** 誰是第一類、第二類、第三類 */
export function PayClassList() {
  return (
    <>
      <ul className="bullets">
        {CLASSES.map((k) => (
          <li key={k}>
            <strong>{INCOME_LABEL[k]}：</strong>
            {INCOME_WHO[k]}。
          </li>
        ))}
      </ul>
      <p className="small">「中低收入戶」是第一類；有些單位說的「長照中低收」是指第二類，兩個不一樣。實際是第幾類，由長照管理中心認定。</p>
    </>
  )
}

const range = (k: Income) => {
  const r = Object.values(TRANSPORT_RATE).map((z) => z[k])
  const [min, max] = [Math.min(...r), Math.max(...r)]
  return min === max ? pct(min) : `${pct(min)}–${pct(max)}`
}

/** 三類在額度內各付多少 */
export function PayClassTable() {
  return (
    <div className="table-wrap">
      <table className="copay pay-table">
        <thead>
          <tr>
            <th scope="col">額度內自己付</th>
            {CLASSES.map((k) => (
              <th key={k} scope="col">
                {INCOME_LABEL[k]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">照顧、喘息</th>
            {CLASSES.map((k) => (
              <td key={k} className="num">
                {pct(CARE_RATE[k])}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">交通接送</th>
            {CLASSES.map((k) => (
              <td key={k} className="num">
                {range(k)}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">輔具、居家無障礙</th>
            {CLASSES.map((k) => (
              <td key={k} className="num">
                {pct(AIDS_RATE[k])}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="small">
        氣墊床、輪椅座墊、輪椅附加功能、擺位系統（輪椅的背靠、頭靠）、量身訂製的輪椅，三類在額度內都不用付。超過額度的部分，三類都要全部自己付。
      </p>
    </div>
  )
}
