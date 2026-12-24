/**
 * 長照費用試算
 * 依據：長期照顧服務申請及給付辦法（114年6月19日修正）附表二（額度）、附表三（交通分區）、
 * 附表四（照顧組合支付價格）、附表五（部分負擔比率）。
 *
 * 算法：
 *   服務總價 = Σ(單價 × 次數)
 *   額度內 = min(服務總價, 額度)
 *   自己付（部分負擔）= 額度內 × 自付比例（無條件捨去）
 *   政府補助 = 額度內 − 自己付
 *   超過額度 = 服務總價 − 額度內（要全額自費）
 */

export type Level = 2 | 3 | 4 | 5 | 6 | 7 | 8
export type Income = 'low' | 'mid' | 'general'
export type Zone = 1 | 2 | 3 | 4

export const LEVELS: Level[] = [2, 3, 4, 5, 6, 7, 8]

/** 照顧及專業服務每月額度（附表二） */
export const CARE_LIMIT: Record<Level, number> = {
  2: 10020,
  3: 15460,
  4: 18580,
  5: 24100,
  6: 28070,
  7: 32090,
  8: 36180,
}

/** 喘息服務每年額度（附表二） */
export const respiteLimit = (level: Level) => (level >= 7 ? 48510 : 32340)

/** 交通接送每月額度（附表二、三） */
export const TRANSPORT_LIMIT: Record<Zone, number> = { 1: 1680, 2: 1840, 3: 2000, 4: 2400 }

/** 輔具和居家無障礙：3 年的額度，兩組選一組（第二組 115 年 7 月起，含智慧科技輔具租賃） */
export const AIDS_LIMITS = { 1: 40000, 2: 60000 } as const

/** 住宿式長照機構補助：第 4 級以上，每月金額（115 年起） */
export const FACILITY_MIN_LEVEL: Level = 4
export const FACILITY_MONTHLY = 15000

/** 自付比例（附表五） */
export const CARE_RATE: Record<Income, number> = { low: 0, mid: 0.05, general: 0.16 }
export const RESPITE_RATE = CARE_RATE
export const TRANSPORT_RATE: Record<Zone, Record<Income, number>> = {
  1: { low: 0, mid: 0.1, general: 0.3 },
  2: { low: 0, mid: 0.09, general: 0.27 },
  3: { low: 0, mid: 0.08, general: 0.25 },
  4: { low: 0, mid: 0.07, general: 0.21 },
}

export const INCOME_LABEL: Record<Income, string> = {
  low: '低收入戶、中低收入戶',
  mid: '領中低收入老人生活津貼或身障生活補助',
  general: '一般家庭',
}

export interface Item {
  code: string
  name: string
  /** 白話說明 */
  desc: string
  /** 計價單位 */
  unit: string
  /** 一般地區價格 */
  price: number
  /** 原住民族地區或離島價格 */
  priceRemote: number
  /** 是否屬於居家照顧服務（請外籍看護的家庭不能用） */
  homeCare?: boolean
  /** 畫面上顯示的代碼（沒有就用 code） */
  displayCode?: string
  /** 最低長照等級 */
  minLevel?: Level
}

export interface ServiceGroup {
  id: string
  title: string
  items: Item[]
}

/** 照顧及專業服務（附表四） */
export const CARE_GROUPS: ServiceGroup[] = [
  {
    id: 'home',
    title: '照服員到家：日常生活',
    items: [
      { code: 'BA07', name: '協助洗澡、洗頭', desc: '在浴室幫忙洗澡和洗頭，含穿脫衣服、換尿布', unit: '次', price: 325, priceRemote: 385, homeCare: true },
      { code: 'BA01', name: '基本身體清潔', desc: '梳頭修面、穿脫衣服、床上擦澡、床上洗頭、排泄物清理（含當次換尿布、倒尿袋）', unit: '次', price: 260, priceRemote: 310, homeCare: true },
      { code: 'BA23', name: '協助洗頭', desc: '只洗頭（不能和洗澡、身體清潔同時算）', unit: '次', price: 200, priceRemote: 240, homeCare: true },
      { code: 'BA24', name: '協助上廁所', desc: '協助如廁、處理排泄物、尿袋或造口袋', unit: '次', price: 220, priceRemote: 265, homeCare: true },
      { code: 'BA05', name: '一般備餐', desc: '在家幫忙準備一餐飯，並收拾清潔', unit: '次', price: 310, priceRemote: 370, homeCare: true },
      { code: 'BA05-2', displayCode: 'BA05', name: '管灌飲食備餐', desc: '準備一天的管灌飲食並清潔用具，一天算一次', unit: '天', price: 310, priceRemote: 370, homeCare: true },
      { code: 'BA04', name: '協助餵飯或灌食', desc: '協助吃飯或管灌餵食，一餐算一次', unit: '餐', price: 130, priceRemote: 155, homeCare: true },
      { code: 'BA16', name: '代購、代領、代送', desc: '幫忙買東西、領藥、送東西或辦事，限住家 5 公里內', unit: '次', price: 130, priceRemote: 155, homeCare: true },
      { code: 'BA15', name: '家務協助', desc: '打掃他的房間、洗他的衣服，每 30 分鐘算一次', unit: '30 分鐘', price: 195, priceRemote: 235, homeCare: true },
      { code: 'BA02', name: '基本日常照顧', desc: '協助翻身、移位、上下床、刷牙洗臉、上廁所、換尿布、協助吃藥、整理床鋪等，每 30 分鐘算一次，一天最多 3 小時', unit: '30 分鐘', price: 195, priceRemote: 235, homeCare: true },
      { code: 'BA03', name: '量血壓、體溫、脈搏', desc: '測量生命徵象並記錄', unit: '次', price: 35, priceRemote: 40, homeCare: true },
    ],
  },
  {
    id: 'out',
    title: '照服員到家：陪伴和外出',
    items: [
      { code: 'BA14', name: '陪同看醫生', desc: '幫忙掛號、陪看診、轉告醫生交代的事，出門 1.5 小時內算一次（不含定期復健和洗腎）', unit: '次', price: 685, priceRemote: 825, homeCare: true },
      { code: 'BA13', name: '陪同外出', desc: '陪他出門散步、辦事（不含車資），每 30 分鐘算一次', unit: '30 分鐘', price: 195, priceRemote: 235, homeCare: true },
      { code: 'BA20', name: '陪伴服務', desc: '到家陪伴、看著他、陪讀報紙，每 30 分鐘算一次', unit: '30 分鐘', price: 175, priceRemote: 210, homeCare: true },
      { code: 'BA18', name: '安全看視', desc: '限失智等心智障礙者，到家看顧安全，每 30 分鐘算一次', unit: '30 分鐘', price: 200, priceRemote: 240, homeCare: true },
      { code: 'BA22', name: '巡視服務', desc: '早上 6 點到晚上 8 點之間到家探視並簡單協助，至少 3 次算一組', unit: '組', price: 130, priceRemote: 160, homeCare: true },
      { code: 'BA12', name: '協助上下樓梯', desc: '扶他上下樓梯或搬輪椅（家裡有電梯不能用）', unit: '次', price: 130, priceRemote: 155, homeCare: true },
    ],
  },
  {
    id: 'body',
    title: '照服員到家：身體照顧',
    items: [
      { code: 'BA10', name: '翻身拍背', desc: '幫臥床的人翻身、拍背', unit: '次', price: 155, priceRemote: 190, homeCare: true },
      { code: 'BA11', name: '肢體關節活動', desc: '幫他活動手腳關節，或陪他練習站立', unit: '次', price: 195, priceRemote: 235, homeCare: true },
      { code: 'BA17e', name: '把藥放進藥盒', desc: '照藥袋分好一週的藥，每週 1 次', unit: '次', price: 50, priceRemote: 60, homeCare: true },
      { code: 'BA17d1', name: '驗血糖', desc: '用血糖機驗血糖，每天最多 1 次', unit: '次', price: 50, priceRemote: 60, homeCare: true },
      { code: 'BA17c', name: '尿管、鼻胃管清潔', desc: '清潔管路、換固定膠布，每週最多 7 次', unit: '次', price: 50, priceRemote: 60, homeCare: true },
      { code: 'BA17a', name: '抽痰（氣切管）', desc: '人工氣道抽痰和氣切口照護，每天最多 3 次', unit: '次', price: 75, priceRemote: 90, homeCare: true },
      { code: 'BA17b', name: '抽痰（口腔）', desc: '口腔內分泌物抽吸，每天最多 3 次', unit: '次', price: 65, priceRemote: 80, homeCare: true },
      { code: 'BA17d2', name: '甘油球通便', desc: '每週最多 3 次', unit: '次', price: 50, priceRemote: 60, homeCare: true },
      { code: 'BA08', name: '足部照護', desc: '限糖尿病患者，照護腳趾甲和腳部皮膚', unit: '次', price: 500, priceRemote: 600, homeCare: true },
      { code: 'BA09', name: '到宅沐浴車', desc: '沐浴車開到家裡洗澡，限第 5 級以上', unit: '次', price: 2200, priceRemote: 2640, homeCare: true, minLevel: 5 },
      { code: 'BA09a', name: '到宅沐浴車（有管路或用呼吸器）', desc: '有護理師同行，限第 5 級以上', unit: '次', price: 2500, priceRemote: 3000, homeCare: true, minLevel: 5 },
    ],
  },
  {
    id: 'pro',
    title: '專業服務（治療師、營養師、護理師到家）',
    items: [
      { code: 'CA07', name: '居家復能', desc: '治療師到家教他自己做日常生活的事，3 次算一組', unit: '組（3 次）', price: 4500, priceRemote: 5400 },
      { code: 'CB01a', name: '營養照護', desc: '營養師到家指導飲食，3 次算一組', unit: '組（3 次）', price: 4500, priceRemote: 5400 },
      { code: 'CB02', name: '進食與吞嚥照護', desc: '容易嗆到、吞嚥困難時的訓練和指導', unit: '組', price: 9000, priceRemote: 10800 },
      { code: 'CB03', name: '困擾行為照護', desc: '失智或情緒行為問題的評估和照顧指導，3 次算一組', unit: '組（3 次）', price: 4500, priceRemote: 5400 },
      { code: 'CB04', name: '臥床或長期活動受限照護', desc: '長期臥床者的照顧指導', unit: '組', price: 9000, priceRemote: 10800 },
      { code: 'CD02', name: '居家護理指導', desc: '護理師到家指導照顧技巧', unit: '組', price: 6000, priceRemote: 7200 },
      { code: 'CC01', name: '居家環境安全規劃', desc: '評估家裡哪裡容易跌倒、怎麼改無障礙，2 次算一組', unit: '組（2 次）', price: 2000, priceRemote: 2400 },
      { code: 'CA08', name: '個別化服務計畫', desc: '特定對象的生活自理和社會參與訓練，4 次算一組', unit: '組（4 次）', price: 6000, priceRemote: 7200 },
    ],
  },
]

/** 依等級可以用的項目 */
export const availableAt = (it: Item, level: Level) => !it.minLevel || level >= it.minLevel

/** 日間照顧、家庭托顧：價格依長照等級（第一型＝第 2 級 … 第七型＝第 8 級） */
const DAYCARE_FULL: Record<Level, [number, number]> = {
  2: [675, 810],
  3: [840, 1005],
  4: [920, 1105],
  5: [1045, 1255],
  6: [1130, 1355],
  7: [1210, 1450],
  8: [1285, 1540],
}
const FAMILYCARE_FULL: Record<Level, [number, number]> = {
  2: [625, 750],
  3: [760, 915],
  4: [785, 945],
  5: [880, 1055],
  6: [960, 1155],
  7: [980, 1180],
  8: [1040, 1250],
}
const DAYCARE_HALF: Record<Level, [number, number]> = {
  2: [340, 405],
  3: [420, 505],
  4: [460, 555],
  5: [525, 630],
  6: [565, 680],
  7: [605, 725],
  8: [645, 770],
}

export function communityItems(level: Level): Item[] {
  const t = level - 1
  return [
    { code: `BB${String(t * 2 - 1).padStart(2, '0')}`, name: '日間照顧中心（全天）', desc: '白天到日照中心，晚上回家', unit: '天', price: DAYCARE_FULL[level][0], priceRemote: DAYCARE_FULL[level][1] },
    { code: `BB${String(t * 2).padStart(2, '0')}`, name: '日間照顧中心（半天）', desc: '上午或下午到日照中心', unit: '半天', price: DAYCARE_HALF[level][0], priceRemote: DAYCARE_HALF[level][1] },
    { code: `BC${String(t * 2 - 1).padStart(2, '0')}`, name: '家庭托顧（全天）', desc: '白天到照顧服務員的家裡被照顧', unit: '天', price: FAMILYCARE_FULL[level][0], priceRemote: FAMILYCARE_FULL[level][1] },
    { code: 'BD01', name: '在日照或家托洗澡', desc: '在日照中心或家托的浴室協助洗澡', unit: '次', price: 200, priceRemote: 240 },
    { code: 'BD02', name: '在日照或家托吃晚餐', desc: '準備晚餐、協助吃飯和飯後清潔口腔', unit: '次', price: 150, priceRemote: 180 },
    { code: 'BD03', name: '日照的交通接送', desc: '日照中心或家托的接送，單程算一趟', unit: '趟', price: 115, priceRemote: 140 },
  ]
}

/** 喘息服務（附表四） */
export const RESPITE_ITEMS: Item[] = [
  { code: 'GA09', name: '居家喘息', desc: '請照服員到家代班，讓家人休息，每 2 小時算一次', unit: '2 小時', price: 770, priceRemote: 925 },
  { code: 'GA03', name: '日照中心喘息（全天）', desc: '白天送到日照中心', unit: '天', price: 1250, priceRemote: 1500 },
  { code: 'GA05', name: '住進機構喘息', desc: '短暫住進長照機構，24 小時算一天', unit: '天', price: 2310, priceRemote: 2775 },
  { code: 'GA06', name: '小規模多機能夜間喘息', desc: '晚上住在小規模多機能服務中心', unit: '晚', price: 2000, priceRemote: 2400 },
  { code: 'GA07', name: '巷弄長照站喘息', desc: '到社區的巷弄長照站，每小時算一次', unit: '小時', price: 170, priceRemote: 205 },
]

export interface Split {
  total: number
  covered: number
  copay: number
  gov: number
  over: number
  /** 自己總共付 = 部分負擔 + 超過額度 */
  pay: number
}

export function split(total: number, limit: number, rate: number): Split {
  const covered = Math.min(total, Math.max(0, limit))
  const copay = Math.floor(covered * rate)
  const gov = covered - copay
  const over = total - covered
  return { total, covered, copay, gov, over, pay: copay + over }
}

export const priceOf = (it: Item, remote: boolean) => (remote ? it.priceRemote : it.price)

export function sumItems(items: Item[], counts: Record<string, number>, remote: boolean): number {
  return items.reduce((s, it) => s + priceOf(it, remote) * (counts[it.code] ?? 0), 0)
}

/** 請外籍看護的家庭：照顧及專業服務只能用額度的 30% */
export const careLimitFor = (level: Level, foreignCarer: boolean) =>
  foreignCarer ? Math.floor(CARE_LIMIT[level] * 0.3) : CARE_LIMIT[level]

/* 交通分區：縣市 → 分區；部分偏遠鄉鎮屬第四區 */
export const COUNTIES: { name: string; zone: Zone; remoteTowns?: string[] }[] = [
  { name: '臺北市', zone: 1 },
  { name: '新北市', zone: 2, remoteTowns: ['烏來區', '石碇區', '坪林區', '平溪區', '雙溪區', '貢寮區'] },
  { name: '基隆市', zone: 1 },
  { name: '桃園市', zone: 2, remoteTowns: ['復興區'] },
  { name: '新竹市', zone: 1 },
  { name: '新竹縣', zone: 2, remoteTowns: ['五峰鄉', '尖石鄉', '關西鎮', '峨眉鄉'] },
  { name: '苗栗縣', zone: 2, remoteTowns: ['泰安鄉', '南庄鄉', '獅潭鄉', '三灣鄉'] },
  { name: '臺中市', zone: 2, remoteTowns: ['和平區'] },
  { name: '彰化縣', zone: 2 },
  { name: '南投縣', zone: 3, remoteTowns: ['仁愛鄉', '信義鄉', '魚池鄉', '中寮鄉', '國姓鄉', '鹿谷鄉'] },
  { name: '雲林縣', zone: 2 },
  { name: '嘉義市', zone: 1 },
  { name: '嘉義縣', zone: 2, remoteTowns: ['阿里山鄉', '番路鄉', '大埔鄉'] },
  { name: '臺南市', zone: 2, remoteTowns: ['楠西區', '南化區', '左鎮區', '龍崎區'] },
  { name: '高雄市', zone: 3, remoteTowns: ['那瑪夏區', '桃源區', '茂林區', '田寮區', '六龜區', '甲仙區', '杉林區'] },
  { name: '屏東縣', zone: 3, remoteTowns: ['三地門鄉', '霧臺鄉', '瑪家鄉', '泰武鄉', '來義鄉', '春日鄉', '獅子鄉', '牡丹鄉', '滿州鄉', '琉球鄉'] },
  { name: '宜蘭縣', zone: 2, remoteTowns: ['大同鄉', '南澳鄉'] },
  { name: '花蓮縣', zone: 4 },
  { name: '臺東縣', zone: 4 },
  { name: '澎湖縣', zone: 4 },
  { name: '金門縣', zone: 4 },
  { name: '連江縣', zone: 4 },
]

export function zoneOf(county: string, inRemoteTown: boolean): Zone | null {
  const c = COUNTIES.find((x) => x.name === county)
  if (!c) return null
  return inRemoteTown && c.remoteTowns ? 4 : c.zone
}

export const money = (n: number) => `${Math.round(n).toLocaleString('zh-TW')} 元`
export const pct = (r: number) => `${Math.round(r * 100)}%`
