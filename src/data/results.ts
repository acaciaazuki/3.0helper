import { facilityHeadline } from './facility'
import { BARTHEL_ITEMS, LTC_IDENTITY_IDS, LTC_NEED_IDS } from './flows'
import type { Answers, FlowId } from './types'

export type Tone = 'good' | 'maybe' | 'no'

/* ───────────── 長照 ───────────── */

export interface LtcResult {
  tone: Tone
  headline: string
  identity: 'yes' | 'maybe' | 'no'
  need: 'yes' | 'maybe' | 'no'
  reasons: string[]
}

export const IDENTITY_TEXT: Record<(typeof LTC_IDENTITY_IDS)[number], string> = {
  age65: '已經 65 歲以上',
  indigenous55: '是 55 歲以上的原住民',
  dementia: '有失智症',
  disabilityCert: '有身心障礙證明',
  pac: '正在接受急性後期照護（PAC）',
}

export const NEED_TEXT: Record<(typeof LTC_NEED_IDS)[number], string> = {
  adlBath: '洗澡或穿衣服要人幫忙',
  adlEat: '吃飯或上廁所要人幫忙',
  adlMove: '起床或走路要人扶',
  iadl: '買東西、煮飯、吃藥或出門要人幫忙',
  memory: '記憶變差，需要有人看著',
}

export function ltcResult(a: Answers): LtcResult {
  const yesIds = LTC_IDENTITY_IDS.filter((id) => a[id] === 'yes')
  const identity = yesIds.length ? 'yes' : LTC_IDENTITY_IDS.some((id) => a[id] === 'unsure') ? 'maybe' : 'no'
  const needYes = LTC_NEED_IDS.filter((id) => a[id] === 'yes')
  const need = needYes.length ? 'yes' : LTC_NEED_IDS.some((id) => a[id] === 'unsure') ? 'maybe' : 'no'

  const reasons: string[] = []
  for (const id of yesIds) reasons.push(`他${IDENTITY_TEXT[id]}，屬於長照的申請對象。`)
  if (identity === 'maybe') reasons.push('有些條件你還不確定，照管專員（政府派來家裡評估的人）可以幫你確認。')
  for (const id of needYes) reasons.push(`他${NEED_TEXT[id]}。`)

  if (identity === 'no') {
    return {
      tone: 'no',
      identity,
      need,
      headline: '目前不在長照服務的申請對象內',
      reasons: ['長照服務的對象是：65 歲以上、55 歲以上原住民、失智症、有身心障礙證明，或正在接受急性後期照護的人。'],
    }
  }
  if (identity === 'yes' && need === 'yes') {
    return { tone: 'good', identity, need, headline: '很有機會可以申請長照服務', reasons }
  }
  if (need === 'no') {
    reasons.push('目前生活上大多可以自己來。長照要經過評估，長照等級（分 1 到 8 級，數字越大越需要照顧）達到第 2 級以上才有補助。')
    return { tone: 'maybe', identity, need, headline: '目前可能還用不到長照補助', reasons }
  }
  return { tone: 'maybe', identity, need, headline: '可能可以申請，建議打 1966 請人來評估', reasons }
}

/* ───────────── 外籍看護 ───────────── */

export interface CarerResult {
  tone: Tone
  headline: string
  route: 'exempt80' | 'exemptDoc' | 'hiredBefore' | 'maybeExempt' | 'assess'
  detail: string
  documents: string[]
}

export function carerResult(a: Answers): CarerResult {
  const age = Number(a.age)
  if (age >= 80) {
    return {
      tone: 'good',
      route: 'exempt80',
      headline: '不用做巴氏量表，可以直接申請',
      detail: '滿 80 歲的長者，只要附身分證明文件就可以申請外籍看護，不用到醫院評估。',
      documents: ['被照顧者的身分證'],
    }
  }
  if (age >= 70 && a.cancer23 === 'yes') {
    return {
      tone: 'good',
      route: 'exemptDoc',
      headline: '不用做巴氏量表，帶診斷證明就可以申請',
      detail: '70 歲以上、癌症第二期以上（或特定血液、淋巴腫瘤）的人，免經醫院評估，而且算「重症」，會優先處理。',
      documents: ['醫師開的診斷證明（1 年內）', '被照顧者的身分證'],
    }
  }
  if (a.cancer4 === 'yes' || a.paralysis === 'yes' || a.ventilator === 'yes') {
    const what =
      a.cancer4 === 'yes' ? '癌症第四期' : a.paralysis === 'yes' ? '全身癱瘓沒辦法下床' : '需要 24 小時用呼吸器或維生設備'
    return {
      tone: 'good',
      route: 'exemptDoc',
      headline: '不用做巴氏量表，帶診斷證明就可以申請',
      detail: `${what}的人，不分年齡都免經醫院評估，而且算「重症」，會優先處理。`,
      documents: ['醫療院所開的診斷證明（1 年內）', '被照顧者的身分證'],
    }
  }
  if (a.hiredBefore === 'yes') {
    return {
      tone: 'good',
      route: 'hiredBefore',
      headline: '不用重新做巴氏量表',
      detail: '過去一年內請過外籍看護的人，附上 1 年內有效的證明就可以再申請，不用重新評估。',
      documents: ['之前的聘僱許可或相關證明（1 年內）', '被照顧者的身分證'],
    }
  }
  if (a.cdr === 'yes' || a.certModerate === 'yes' || a.ltc6m === 'yes') {
    const parts: string[] = []
    if (a.cdr === 'yes') parts.push('失智量表 CDR 1 分以上（2 分以上算重症）')
    if (a.certModerate === 'yes') parts.push('身心障礙證明是特定項目（例如失智症輕度以上，或肢體障礙、植物人、呼吸或吞嚥功能障礙等中度以上）')
    if (a.ltc6m === 'yes') parts.push('長照等級（1 到 8 級，數字越大越需要照顧）第 2 級以上，而且連續使用長照服務 6 個月以上（第 4 級以上算重症）')
    return {
      tone: 'maybe',
      route: 'maybeExempt',
      headline: '很可能不用做巴氏量表',
      detail: `如果符合：${parts.join('；')}，就可以免經醫院評估。實際要看證明上的項目，請打 1955 或問長照管理中心確認。`,
      documents: ['醫師診斷證明、身心障礙證明或長照服務使用紀錄', '被照顧者的身分證'],
    }
  }
  return {
    tone: 'maybe',
    route: 'assess',
    headline: '需要先到指定醫院做評估（巴氏量表）',
    detail: '未滿 80 歲的人，要由醫院的醫療團隊評估「需要全天候照顧」，才可以申請外籍看護。',
    documents: ['被照顧者的身分證、健保卡', '醫院開的「病症暨失能診斷證明書」'],
  }
}

/* ───────────── 巴氏量表 ───────────── */

export function barthelScore(a: Answers): number {
  return BARTHEL_ITEMS.reduce((sum, it) => sum + Number(a[it.id] ?? 0), 0)
}

export function barthelLevel(score: number): { label: string; tone: Tone } {
  if (score <= 20) return { label: '完全依賴', tone: 'no' }
  if (score <= 60) return { label: '嚴重依賴', tone: 'no' }
  if (score <= 90) return { label: '中度依賴', tone: 'maybe' }
  if (score <= 99) return { label: '輕度依賴', tone: 'maybe' }
  return { label: '可以獨立生活', tone: 'good' }
}

/* ───────────── 身心障礙證明 ───────────── */

export interface DisabilityResult {
  tone: Tone
  headline: string
  notes: string[]
}

export function disabilityResult(a: Answers): DisabilityResult {
  if (a.hasCert === 'yes') {
    const map: Record<string, DisabilityResult> = {
      renew: {
        tone: 'good',
        headline: '可以到區公所申請重新鑑定',
        notes: ['證明到期前 90 天內，帶證件到戶籍所在縣市的任一區公所，領新的鑑定表，再到鑑定醫院重新鑑定。', '流程和第一次申請一樣，請看下面的步驟。'],
      },
      worse: {
        tone: 'good',
        headline: '可以申請重新鑑定',
        notes: ['狀況變嚴重時，可以到區公所申請重新鑑定，等級可能會調整。', '要附最近 3 個月內的診斷證明，建議先請主治醫師評估，再去申請。'],
      },
      lost: {
        tone: 'good',
        headline: '可以到區公所申請補發',
        notes: ['證明遺失或壞掉，帶身分證、3 張近 3 個月的一吋照片到區公所申請補發。壞掉的證明要一起交回。'],
      },
      benefits: {
        tone: 'good',
        headline: '有證明就可以使用這些福利',
        notes: ['福利依縣市和障礙等級不同，可以打 1957 福利諮詢專線，或問區公所社會課。'],
      },
    }
    return map[String(a.certNeed)] ?? map.benefits
  }
  if (a.longterm === 'no') {
    return {
      tone: 'no',
      headline: '目前可能不需要身心障礙證明',
      notes: ['身心障礙證明是給長期身體或心智功能有障礙、影響生活的人。如果之後狀況改變，可以再來看看。'],
    }
  }
  const notes: string[] = []
  if (a.stable === 'no' || a.stable === 'unsure') {
    notes.push('鑑定通常要等病情穩定。很多情況（例如中風）要治療一段時間後醫師才能判斷，請先問主治醫師什麼時候適合去鑑定。')
  }
  if (a.canGoOut === 'no') {
    notes.push(
      a.homeCase === 'yes'
        ? '他可以申請「到宅鑑定」：先請醫院開診斷證明書，再帶鑑定表和最近 3 個月內的診斷證明書去申請。有的縣市找衛生局，有的找區公所，先打電話問。'
        : '如果出門很困難，可以先打 1966 或問區公所，看看能不能用復康巴士或長照交通接送去醫院。',
    )
  }
  if (a.livesInHukou === 'no') {
    notes.push('不住在戶籍地也沒關係，可以用「跨縣市郵寄申請」，公所會把申請表和鑑定表寄給你。')
  }
  return {
    tone: a.longterm === 'yes' && a.stable === 'yes' ? 'good' : 'maybe',
    headline: a.longterm === 'yes' && a.stable === 'yes' ? '可以去申請身心障礙鑑定' : '可以先準備，時機到了再去鑑定',
    notes,
  }
}

/* ───────────── 我的紀錄 ───────────── */

/** 每一種檢測的結果標題，和結果頁上的一樣 */
export function resultHeadline(flow: FlowId, a: Answers): string {
  if (flow === 'ltc') return ltcResult(a).headline
  if (flow === 'carer') return carerResult(a).headline
  if (flow === 'disability') return disabilityResult(a).headline
  if (flow === 'facility') return facilityHeadline(a)
  const score = barthelScore(a)
  return `大約 ${score} 分：${barthelLevel(score).label}`
}
