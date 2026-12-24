import type { AnswerValue, Answers, Flow, FlowId, Question } from './types'

const q = (list: Question[]): Record<string, Question> =>
  Object.fromEntries(list.map((x) => [x.id, x]))

const has = (a: Answers, id: string) => a[id] !== undefined

/** 依序找出第一個還沒回答的題目 */
function firstMissing(a: Answers, ids: string[]): string | null {
  for (const id of ids) if (!has(a, id)) return id
  return null
}

/* ───────────────────────── 長照 3.0 ───────────────────────── */

/** 長照服務對象（符合其一）：依長照專區與長照服務申請及給付辦法第2條 */
export const LTC_IDENTITY_IDS = ['age65', 'indigenous55', 'dementia', 'disabilityCert', 'pac'] as const
export const LTC_NEED_IDS = ['adlBath', 'adlEat', 'adlMove', 'iadl', 'memory'] as const

export const ltcFlow: Flow = {
  id: 'ltc',
  title: '我可以申請長照服務嗎？',
  questions: q([
    { id: 'age65', kind: 'yesno', text: '需要照顧的人，已經 65 歲以上了嗎？' },
    { id: 'indigenous55', kind: 'yesno', text: '他是原住民，而且已經 55 歲以上嗎？' },
    {
      id: 'dementia',
      kind: 'yesno',
      allowUnsure: true,
      text: '醫師有診斷他是失智症嗎？',
      hint: '不論幾歲都算。115年起，未滿50歲的失智症也可以申請。',
    },
    {
      id: 'disabilityCert',
      kind: 'yesno',
      text: '他有身心障礙證明（或以前的身心障礙手冊）嗎？',
    },
    {
      id: 'pac',
      kind: 'yesno',
      allowUnsure: true,
      text: '他最近住院，醫院有安排「急性後期照護」嗎？',
      hint: '急性後期照護（PAC）是中風、骨折、心臟衰竭等住院後，醫院安排的密集復健。',
    },
    {
      id: 'adlBath',
      kind: 'yesno',
      allowUnsure: true,
      text: '他洗澡或穿脫衣服，需要別人幫忙嗎？',
    },
    {
      id: 'adlEat',
      kind: 'yesno',
      allowUnsure: true,
      text: '他吃飯或上廁所，需要別人幫忙嗎？',
    },
    {
      id: 'adlMove',
      kind: 'yesno',
      allowUnsure: true,
      text: '他起床、走路或上下樓梯，需要別人扶嗎？',
      hint: '要用助行器、輪椅，或常常跌倒，也算。',
    },
    {
      id: 'iadl',
      kind: 'yesno',
      allowUnsure: true,
      text: '他買東西、煮飯、吃藥或坐車出門，需要別人幫忙嗎？',
    },
    {
      id: 'memory',
      kind: 'yesno',
      allowUnsure: true,
      text: '他常常忘東忘西、會迷路，或需要有人看著才放心嗎？',
    },
    {
      id: 'foreignCarer',
      kind: 'yesno',
      text: '家裡現在有請外籍看護（看護移工）嗎？',
    },
    {
      id: 'inHospital',
      kind: 'yesno',
      text: '他現在正在住院嗎？',
    },
  ]),
  next(a) {
    // 1. 身分條件：符合一項就不用再問
    let identityOk = false
    for (const id of LTC_IDENTITY_IDS) {
      if (id === 'indigenous55' && a.age65 === 'yes') continue
      if (!has(a, id)) return id
      if (a[id] === 'yes') {
        identityOk = true
        break
      }
    }
    const anyUnsure = LTC_IDENTITY_IDS.some((id) => a[id] === 'unsure')
    if (!identityOk && !anyUnsure) return null // 不在申請對象內
    // 2. 生活上需不需要幫忙
    const m = firstMissing(a, [...LTC_NEED_IDS])
    if (m) return m
    // 3. 補充資訊（影響申請管道和可用的服務）
    return firstMissing(a, ['foreignCarer', 'inHospital'])
  },
}

/* ──────────────────── 外籍看護（巴氏量表） ──────────────────── */

export const carerFlow: Flow = {
  id: 'carer',
  title: '我可以請外籍看護嗎？',
  questions: q([
    {
      id: 'age',
      kind: 'number',
      text: '需要照顧的人，今年幾歲？',
      unit: '歲',
      min: 0,
      max: 120,
      placeholder: '例如：78',
    },
    {
      id: 'cancer23',
      kind: 'yesno',
      allowUnsure: true,
      text: '醫師有診斷他是癌症第二期以上，或是血癌、淋巴癌這類的血液腫瘤嗎？',
    },
    { id: 'cancer4', kind: 'yesno', allowUnsure: true, text: '醫師有診斷他是癌症第四期嗎？' },
    { id: 'paralysis', kind: 'yesno', text: '他全身癱瘓，沒辦法自己下床嗎？' },
    {
      id: 'ventilator',
      kind: 'yesno',
      text: '他需要 24 小時用呼吸器或維生設備，而且半年內不會好轉嗎？',
    },
    { id: 'hiredBefore', kind: 'yesno', text: '過去一年內，有請過外籍看護照顧他嗎？' },
    {
      id: 'cdr',
      kind: 'yesno',
      allowUnsure: true,
      text: '神經科或精神科醫師有診斷他失智，而且失智量表（CDR）1 分以上嗎？',
      hint: 'CDR 1 分是輕度失智。可以看醫師開的診斷證明，或問看診的醫師。',
    },
    {
      id: 'certModerate',
      kind: 'yesno',
      allowUnsure: true,
      text: '他有身心障礙證明，而且等級是「中度」以上嗎？',
      hint: '沒有證明就選「否」。失智症的證明，輕度也可以選「是」。',
    },
    {
      id: 'ltc6m',
      kind: 'yesno',
      allowUnsure: true,
      text: '他已經連續使用長照服務 6 個月以上了嗎？',
      hint: '例如照服員到家服務、日照中心、家庭托顧。',
    },
  ]),
  next(a) {
    if (!has(a, 'age')) return 'age'
    const age = Number(a.age)
    if (age >= 80) return null
    const order: string[] = []
    if (age >= 70) order.push('cancer23')
    order.push('cancer4', 'paralysis', 'ventilator', 'hiredBefore', 'cdr', 'certModerate', 'ltc6m')
    for (const id of order) {
      if (!has(a, id)) return id
      if (a[id] === 'yes') return null
    }
    return null
  },
}

/* ───────────────────── 巴氏量表自我檢查 ───────────────────── */

export const BARTHEL_ITEMS = [
  {
    id: 'b_eat',
    text: '吃飯',
    options: [
      { value: '10', label: '可以自己吃', hint: '自己拿餐具，在合理時間內吃完' },
      { value: '5', label: '需要別人幫忙一些', hint: '例如幫忙切菜、夾菜' },
      { value: '0', label: '要別人餵' },
    ],
  },
  {
    id: 'b_transfer',
    text: '從床上坐到椅子（或輪椅）',
    options: [
      { value: '15', label: '可以自己做' },
      { value: '10', label: '需要別人稍微扶一下，或在旁邊提醒' },
      { value: '5', label: '可以自己坐起來，但要別人幫忙才能移過去' },
      { value: '0', label: '完全要別人搬' },
    ],
  },
  {
    id: 'b_groom',
    text: '洗臉、刷牙、梳頭、刮鬍子',
    options: [
      { value: '5', label: '可以自己做' },
      { value: '0', label: '需要別人幫忙' },
    ],
  },
  {
    id: 'b_toilet',
    text: '上廁所',
    hint: '包含穿脫褲子、擦屁股、沖水',
    options: [
      { value: '10', label: '可以自己做' },
      { value: '5', label: '需要別人幫忙一部分' },
      { value: '0', label: '完全要別人幫忙' },
    ],
  },
  {
    id: 'b_bath',
    text: '洗澡',
    options: [
      { value: '5', label: '可以自己洗' },
      { value: '0', label: '需要別人幫忙' },
    ],
  },
  {
    id: 'b_walk',
    text: '在平地走動',
    options: [
      { value: '15', label: '可以自己走 50 公尺以上', hint: '用拐杖或助行器也算' },
      { value: '10', label: '需要別人稍微扶著，才能走 50 公尺' },
      { value: '5', label: '不能走，但可以自己推輪椅 50 公尺' },
      { value: '0', label: '不能走，也不能自己推輪椅' },
    ],
  },
  {
    id: 'b_stairs',
    text: '上下樓梯',
    options: [
      { value: '10', label: '可以自己上下樓', hint: '可以扶扶手或用拐杖' },
      { value: '5', label: '需要別人稍微扶或在旁邊看著' },
      { value: '0', label: '沒辦法上下樓梯' },
    ],
  },
  {
    id: 'b_dress',
    text: '穿脫衣服、鞋襪',
    options: [
      { value: '10', label: '可以自己穿脫', hint: '包含扣釦子、拉拉鍊、綁鞋帶' },
      { value: '5', label: '需要別人幫忙一部分' },
      { value: '0', label: '完全要別人幫忙' },
    ],
  },
  {
    id: 'b_bowel',
    text: '大便控制',
    options: [
      { value: '10', label: '不會失禁' },
      { value: '5', label: '偶爾失禁（每週不到一次）' },
      { value: '0', label: '常常失禁，或需要別人幫忙處理' },
    ],
  },
  {
    id: 'b_bladder',
    text: '小便控制',
    options: [
      { value: '10', label: '日夜都不會失禁' },
      { value: '5', label: '偶爾失禁（每週不到一次）' },
      { value: '0', label: '常常失禁，或需要別人幫忙處理（例如尿管）' },
    ],
  },
] as const

export const barthelFlow: Flow = {
  id: 'barthel',
  title: '巴氏量表自我檢查',
  questions: q(
    BARTHEL_ITEMS.map((it) => ({
      id: it.id,
      kind: 'choice' as const,
      text: it.text,
      hint: 'hint' in it ? it.hint : undefined,
      options: it.options.map((o) => ({ ...o })),
    })),
  ),
  next: (a) => firstMissing(a, BARTHEL_ITEMS.map((x) => x.id)),
}

/* ──────────────────────── 身心障礙證明 ──────────────────────── */

export const disabilityFlow: Flow = {
  id: 'disability',
  title: '我可以申請身心障礙證明嗎？',
  questions: q([
    {
      id: 'hasCert',
      kind: 'yesno',
      text: '他已經有身心障礙證明（或以前的手冊）了嗎？',
    },
    {
      id: 'certNeed',
      kind: 'choice',
      text: '你想要做什麼？',
      options: [
        { value: 'renew', label: '證明快到期了，要重新鑑定' },
        { value: 'worse', label: '狀況變嚴重了，想重新鑑定等級' },
        { value: 'lost', label: '證明不見了或壞了，要補發' },
        { value: 'benefits', label: '想知道有哪些福利可以用' },
      ],
    },
    {
      id: 'longterm',
      kind: 'yesno',
      allowUnsure: true,
      text: '他是不是有長期的身體或心智上的障礙，影響日常生活、工作或上學？',
      hint: '例如：中風後手腳不方便、看不清楚、聽不清楚、說話困難、失智、精神疾病、洗腎、器官失去功能、罕見疾病。',
    },
    {
      id: 'stable',
      kind: 'yesno',
      allowUnsure: true,
      text: '這個狀況已經看醫生治療一段時間，病情大致穩定了嗎？',
    },
    {
      id: 'canGoOut',
      kind: 'yesno',
      text: '他可以出門到醫院做鑑定嗎？',
      hint: '有家人陪同、坐輪椅或叫車去，都算可以。',
    },
    {
      id: 'homeCase',
      kind: 'yesno',
      text: '他是否全身癱瘓沒辦法下床、需要 24 小時用呼吸器，或長期重度昏迷？',
    },
    {
      id: 'livesInHukou',
      kind: 'yesno',
      text: '他現在住的縣市，就是戶籍所在的縣市嗎？',
    },
  ]),
  next(a) {
    if (!has(a, 'hasCert')) return 'hasCert'
    if (a.hasCert === 'yes') return firstMissing(a, ['certNeed'])
    if (!has(a, 'longterm')) return 'longterm'
    if (a.longterm === 'no') return null
    if (!has(a, 'stable')) return 'stable'
    if (!has(a, 'canGoOut')) return 'canGoOut'
    if (a.canGoOut === 'no' && !has(a, 'homeCase')) return 'homeCase'
    return firstMissing(a, ['livesInHukou'])
  },
}

/* ──────────────────────── 找適合的機構 ──────────────────────── */

export const facilityFlow: Flow = {
  id: 'facility',
  title: '找適合的機構',
  questions: q([
    {
      id: 'age',
      kind: 'choice',
      text: '要住機構的人，今年幾歲？',
      options: [
        { value: '65', label: '65 歲以上' },
        { value: '60', label: '60 到 64 歲' },
        { value: 'under60', label: '未滿 60 歲' },
      ],
    },
    {
      id: 'care',
      kind: 'choice',
      text: '他平常生活需要多少幫忙？',
      options: [
        { value: 'self', label: '大多可以自己來', hint: '吃飯、洗澡、上廁所、走動都可以自己做' },
        { value: 'help', label: '需要別人幫忙', hint: '例如洗澡、上廁所、起床要人扶' },
        { value: 'bed', label: '幾乎全部要別人照顧', hint: '例如長期臥床' },
      ],
    },
    {
      id: 'tube',
      kind: 'choice',
      text: '他身上有管路嗎？',
      options: [
        { value: 'none', label: '沒有' },
        { value: 'basic', label: '有鼻胃管、胃造口或尿管' },
        { value: 'airway', label: '有氣切管，或要用呼吸器' },
      ],
    },
    { id: 'dementia', kind: 'yesno', allowUnsure: true, text: '醫師有診斷他是「中度以上」的失智症嗎？', hint: '失智量表（CDR）2 分是中度，3 分是重度。' },
    { id: 'walk', kind: 'yesno', text: '他可以自己走動嗎？' },
    { id: 'psych', kind: 'yesno', text: '他有慢性的精神疾病，病情穩定，但是需要長期照顧嗎？', hint: '例如思覺失調症。失智症不算在這一題。' },
    {
      id: 'level',
      kind: 'choice',
      text: '他的長照等級是第幾級？',
      options: [
        { value: '4', label: '第 4 到 8 級' },
        { value: '1', label: '第 1 到 3 級' },
        { value: 'none', label: '還沒評估，或不知道' },
      ],
    },
    { id: 'cert', kind: 'yesno', text: '他有身心障礙證明，而且等級是「中度」以上嗎？', hint: '沒有證明，或證明過期了，就選「否」。' },
    { id: 'before112', kind: 'yesno', text: '他在 112 年 1 月 1 日以前就住進機構，一直住到現在嗎？' },
    {
      id: 'other',
      kind: 'choice',
      text: '他現在有領其他住機構的補助嗎？',
      options: [
        { value: 'none', label: '沒有' },
        { value: 'disability', label: '有，身心障礙者住宿式照顧費用補助' },
        { value: 'public', label: '有，政府出錢安置，或榮民之家公費床位', hint: '例如中低收入失能老人機構公費安置' },
        { value: 'unsure', label: '不確定' },
      ],
    },
  ]),
  next(a) {
    const first = firstMissing(a, ['age', 'care', 'tube', 'dementia'])
    if (first) return first
    if (a.dementia === 'yes' && !has(a, 'walk')) return 'walk'
    const more = firstMissing(a, ['psych', 'level', 'cert'])
    if (more) return more
    if (a.level !== '4' && a.cert !== 'yes' && !has(a, 'before112')) return 'before112'
    return firstMissing(a, ['other'])
  },
}

export const FLOWS: Record<FlowId, Flow> = {
  ltc: ltcFlow,
  carer: carerFlow,
  barthel: barthelFlow,
  disability: disabilityFlow,
  facility: facilityFlow,
}

/** 目前答案所走過的題目（依順序），用來算進度和「上一題」 */
export function answeredPath(flow: Flow, a: Answers): string[] {
  const path: string[] = []
  const partial: Answers = {}
  for (let i = 0; i < 50; i++) {
    const id = flow.next(partial)
    if (!id || a[id] === undefined) break
    path.push(id)
    partial[id] = a[id]
  }
  return path
}

/** 只保留目前路徑上的答案（改答案後，不相干的舊答案要丟掉） */
export function prune(flow: Flow, a: Answers): Answers {
  const out: Answers = {}
  for (const id of answeredPath(flow, a)) out[id] = a[id]
  return out
}

/** 把答案寫成畫面上的字 */
export function answerLabel(question: Question, value: AnswerValue): string {
  if (question.kind === 'number') return `${value} ${question.unit ?? ''}`.trim()
  if (question.kind === 'choice') return question.options?.find((o) => o.value === value)?.label ?? String(value)
  return value === 'yes' ? '是' : value === 'no' ? '否' : '不確定'
}

/**
 * 修改其中一題。原本的答案先留著，改完如果多出沒答過的題目，nextId 就是下一題；
 * nextId 是 null 時才算改好。
 */
export function editAnswer(flow: Flow, draft: Answers, id: string, value: AnswerValue): { draft: Answers; nextId: string | null } {
  const next = { ...draft, [id]: value }
  return { draft: next, nextId: flow.next(prune(flow, next)) }
}
