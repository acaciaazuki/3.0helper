import { describe, expect, it } from 'vitest'
import { FLOWS, answeredPath, prune } from '../src/data/flows'
import { barthelLevel, barthelScore, carerResult, disabilityResult, ltcResult } from '../src/data/results'
import { facilityMatches, facilitySubsidy } from '../src/data/facility'
import type { Answers } from '../src/data/types'

const run = (flow: keyof typeof FLOWS, given: Answers) => {
  // 依序回答，回傳問過的題目
  const a: Answers = {}
  const asked: string[] = []
  for (let i = 0; i < 40; i++) {
    const id = FLOWS[flow].next(a)
    if (!id) break
    asked.push(id)
    if (given[id] === undefined) throw new Error(`沒有準備答案：${id}`)
    a[id] = given[id]
  }
  return { a, asked }
}

describe('長照', () => {
  it('65歲以上又需要幫忙 → 很有機會', () => {
    const { a, asked } = run('ltc', {
      age65: 'yes', adlBath: 'yes', adlEat: 'no', adlMove: 'yes', iadl: 'yes', memory: 'no',
      foreignCarer: 'no', inHospital: 'no',
    })
    expect(asked[0]).toBe('age65')
    expect(asked).not.toContain('indigenous55')
    expect(ltcResult(a).tone).toBe('good')
  })
  it('都不符合身分 → 不在對象內，且不再問生活能力', () => {
    const { a, asked } = run('ltc', { age65: 'no', indigenous55: 'no', dementia: 'no', disabilityCert: 'no', pac: 'no' })
    expect(asked).toHaveLength(5)
    expect(ltcResult(a).identity).toBe('no')
  })
  it('年輕失智者可以申請', () => {
    const { a } = run('ltc', {
      age65: 'no', indigenous55: 'no', dementia: 'yes',
      adlBath: 'no', adlEat: 'no', adlMove: 'no', iadl: 'yes', memory: 'yes',
      foreignCarer: 'no', inHospital: 'yes',
    })
    expect(ltcResult(a).tone).toBe('good')
  })
  it('身分符合但生活都能自理 → 可能還用不到', () => {
    const { a } = run('ltc', {
      age65: 'yes', adlBath: 'no', adlEat: 'no', adlMove: 'no', iadl: 'no', memory: 'no',
      foreignCarer: 'no', inHospital: 'no',
    })
    expect(ltcResult(a).need).toBe('no')
  })
  it('改答案會清掉不相干的舊答案', () => {
    const a = prune(FLOWS.ltc, { age65: 'yes', indigenous55: 'no', adlBath: 'yes' })
    expect(a.indigenous55).toBeUndefined()
    expect(answeredPath(FLOWS.ltc, a)).toEqual(['age65', 'adlBath'])
  })
})

describe('外籍看護', () => {
  it('80歲免評估，只問年齡', () => {
    const { a, asked } = run('carer', { age: 82 })
    expect(asked).toEqual(['age'])
    expect(carerResult(a).route).toBe('exempt80')
  })
  it('75歲癌症二期免評估', () => {
    const { a } = run('carer', { age: 75, cancer23: 'yes' })
    expect(carerResult(a).route).toBe('exemptDoc')
  })
  it('60歲不問癌症二期', () => {
    const { asked } = run('carer', {
      age: 60, cancer4: 'no', paralysis: 'no', ventilator: 'no', hiredBefore: 'no', cdr: 'no', certModerate: 'no', ltc6m: 'no',
    })
    expect(asked).not.toContain('cancer23')
  })
  it('都不符合 → 要做評估', () => {
    const { a } = run('carer', {
      age: 72, cancer23: 'no', cancer4: 'no', paralysis: 'no', ventilator: 'no', hiredBefore: 'no', cdr: 'unsure', certModerate: 'no', ltc6m: 'no',
    })
    expect(carerResult(a).route).toBe('assess')
  })
})

describe('巴氏量表', () => {
  it('滿分100', () => {
    const a: Answers = { b_eat: '10', b_transfer: '15', b_groom: '5', b_toilet: '10', b_bath: '5', b_walk: '15', b_stairs: '10', b_dress: '10', b_bowel: '10', b_bladder: '10' }
    expect(barthelScore(a)).toBe(100)
    expect(barthelLevel(100).label).toBe('可以獨立生活')
    expect(barthelLevel(35).label).toBe('嚴重依賴')
  })
})

describe('身障證明', () => {
  it('不能出門又全癱 → 提到到宅鑑定', () => {
    const { a } = run('disability', { hasCert: 'no', longterm: 'yes', stable: 'yes', canGoOut: 'no', homeCase: 'yes', livesInHukou: 'yes' })
    expect(disabilityResult(a).notes.join()).toContain('到宅鑑定')
  })
  it('已有證明 → 問想做什麼', () => {
    const { a, asked } = run('disability', { hasCert: 'yes', certNeed: 'lost' })
    expect(asked).toEqual(['hasCert', 'certNeed'])
    expect(disabilityResult(a).headline).toContain('補發')
  })
})

describe('找適合的機構', () => {
  const base: Answers = { age: '65', care: 'help', tube: 'none', dementia: 'no', psych: 'no', level: '1', cert: 'no', before112: 'no', other: 'none' }
  const ids = (a: Answers) => facilityMatches({ ...base, ...a }).map((t) => t.id)
  it('依狀況挑機構', () => {
    expect(ids({})).toEqual(['ltc', 'nursingCare'])
    expect(ids({ care: 'self' })).toEqual(['assisted'])
    expect(ids({ care: 'self', age: 'under60' })).toEqual([])
    expect(ids({ dementia: 'yes', walk: 'yes' })[0]).toBe('dementia')
    expect(ids({ dementia: 'yes', walk: 'no' })).not.toContain('dementia')
    expect(ids({ tube: 'airway' })).toEqual(['nursing', 'ltc'])
    expect(ids({ tube: 'basic', age: 'under60', cert: 'yes' })).toEqual(['disability', 'ltc', 'nursing'])
    expect(ids({ psych: 'yes' })[0]).toBe('psych')
  })
  it('補助金額', () => {
    const s = (a: Answers) => facilitySubsidy({ ...base, ...a })
    expect(s({ level: '4' }).monthly).toBe(15000)
    expect(s({ cert: 'yes' }).monthly).toBe(15000)
    expect(s({ before112: 'yes' }).monthly).toBe(5000)
    expect(s({ cert: 'yes', other: 'disability' })).toMatchObject({ kind: 'topup', monthly: 5000 })
    expect(s({ level: '4', other: 'public' }).monthly).toBe(0)
    expect(s({}).kind).toBe('none')
    expect(s({ level: 'none' }).kind).toBe('assess')
  })
  it('第 4 級以上不用問 112 年以前入住', () => {
    const { asked } = run('facility', { ...base, level: '4' })
    expect(asked).not.toContain('before112')
    expect(asked).not.toContain('walk')
  })
})
