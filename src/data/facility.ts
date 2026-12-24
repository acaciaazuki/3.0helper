import { FACILITY_MONTHLY } from './cost'
import type { Answers } from './types'

/**
 * 找適合的機構
 * 機構收什麼人：老人福利機構設立標準第 2 條、第 19 條（113年8月22日修正）、護理機構分類設置標準第 2 條、長期照顧服務法。
 * 補助：衛福部「住宿式服務機構使用者補助方案」核定本（115年8月28日，適用 115 到 117 年）。
 */

export type FacilityId = 'ltc' | 'nursing' | 'nursingCare' | 'medical' | 'dementia' | 'assisted' | 'psych' | 'disability'

export interface FacilityType {
  id: FacilityId
  name: string
  /** 收什麼人 */
  who: string
  /** 要先知道的事 */
  note?: string
  /** 地圖搜尋的字 */
  map: string
  /** 可不可以用住宿補助 */
  subsidy: boolean
}

export const FACILITY_TYPES: FacilityType[] = [
  { id: 'ltc', name: '住宿式長照機構', who: '身體或心智功能退化、生活需要別人幫忙的人，不限年齡。', note: '能不能收氣切管或呼吸器，每一家不同，要先問。', map: '住宿式長照機構', subsidy: true },
  { id: 'nursing', name: '一般護理之家', who: '需要護理和健康照護的人，全天都有護理服務，不限年齡。', note: '適合有管路、傷口，或剛出院還需要護理的人。', map: '護理之家', subsidy: true },
  { id: 'nursingCare', name: '長照中心（養護型）', who: '生活沒辦法自理的長輩，或需要鼻胃管、胃造口、尿管護理的長輩。', note: '有管路的人，要找政府許可收管路的機構，名額有限。氣切管不在可以收的範圍。', map: '老人養護中心', subsidy: true },
  { id: 'medical', name: '長照中心（長期照護型）', who: '有長期慢性病，而且需要醫護服務的長輩。', map: '老人長期照顧中心 長期照護型', subsidy: true },
  { id: 'dementia', name: '長照中心（失智照顧型）', who: '醫師診斷中度以上失智、可以走動，而且需要照顧的長輩。', note: '也可以問「失智症團體家屋」，是人數比較少、像家一樣的地方，補助和機構不同，打 1966 問。', map: '失智照顧型 長照中心', subsidy: true },
  { id: 'assisted', name: '安養機構', who: '生活可以自理，但是需要有人照應，或沒有家人可以照顧的長輩。', note: '安養床不能申請住宿補助。', map: '安養中心', subsidy: false },
  { id: 'psych', name: '精神護理之家', who: '精神疾病穩定，但是需要長期照顧的人。', note: '先請主治的精神科醫師評估。', map: '精神護理之家', subsidy: true },
  { id: 'disability', name: '身心障礙福利機構', who: '有身心障礙證明的人，不限年齡。', note: '每一家收的障礙類別不同，要先問。', map: '身心障礙福利機構 住宿', subsidy: true },
]

const typeOf = (id: FacilityId) => FACILITY_TYPES.find((t) => t.id === id)!

/** 依狀況挑出適合先問的機構，最適合的放前面 */
export function facilityMatches(a: Answers): FacilityType[] {
  const senior = a.age !== 'under60'
  const walkingDementia = a.dementia === 'yes' && a.walk === 'yes'
  const independent = a.care === 'self' && a.tube === 'none' && a.dementia !== 'yes'
  const ids: FacilityId[] = []
  if (a.psych === 'yes') ids.push('psych')
  if (a.cert === 'yes' && !senior) ids.push('disability')
  if (independent) {
    if (senior) ids.push('assisted')
  } else {
    if (walkingDementia && senior && a.tube === 'none') ids.push('dementia')
    if (a.tube === 'airway') ids.push('nursing', 'ltc')
    else if (a.tube === 'basic') ids.push('ltc', 'nursing', ...(senior ? (['nursingCare', 'medical'] as const) : []))
    else if (a.care === 'bed') ids.push('ltc', 'nursing', ...(senior ? (['nursingCare', 'medical'] as const) : []))
    else ids.push('ltc', ...(senior ? (['nursingCare'] as const) : []))
  }
  return ids.map(typeOf)
}

/** 住宿補助每月金額 */
export const FACILITY_LEGACY_MONTHLY = 5000
export const FACILITY_TOPUP_MONTHLY = 5000

export interface FacilitySubsidy {
  kind: 'full' | 'legacy' | 'topup' | 'taken' | 'assess' | 'ask' | 'none'
  /** 每月最多多少錢；沒有就是 0 */
  monthly: number
  text: string
}

export function facilitySubsidy(a: Answers): FacilitySubsidy {
  const severe = a.level === '4' || a.cert === 'yes'
  if (a.other === 'public')
    return { kind: 'taken', monthly: 0, text: '同一個月已經領公費安置或公費床位，就不能再領這個補助。' }
  if (a.other === 'disability')
    return a.cert === 'yes'
      ? { kind: 'topup', monthly: FACILITY_TOPUP_MONTHLY, text: '原本的身心障礙者住宿補助照領，每個月再多這一筆。要向發給原本補助的縣市政府申請。' }
      : { kind: 'ask', monthly: 0, text: '已經領身心障礙者住宿補助，不能重複領。要有「中度」以上的有效證明，才能再多領加碼的部分，請問發補助的縣市政府。' }
  if (severe)
    return {
      kind: 'full',
      monthly: FACILITY_MONTHLY,
      text: a.level === '4' ? '長照等級第 4 級以上，符合補助的條件。' : '有身心障礙證明中度以上，符合補助的條件。證明要在有效期限內。',
    }
  if (a.before112 === 'yes')
    return { kind: 'legacy', monthly: FACILITY_LEGACY_MONTHLY, text: '112 年 1 月 1 日以前就住進去，而且一直住到現在的人，可以領這個金額。如果評估後達到第 4 級，可以改領比較多的補助。' }
  if (a.level === 'none') return { kind: 'assess', monthly: 0, text: `先打 1966 申請評估。評估出來是第 4 級以上，每個月最多可以領 ${FACILITY_MONTHLY.toLocaleString('zh-TW')} 元。` }
  return { kind: 'none', monthly: 0, text: '第 1 到 3 級目前還不能領。狀況變差的話，可以打 1966 問能不能重新評估。' }
}

export function facilityHeadline(a: Answers): string {
  const [first] = facilityMatches(a)
  return first ? `可以先找：${first.name}` : '目前可能還不用住機構'
}
