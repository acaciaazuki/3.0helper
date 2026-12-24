import { describe, expect, it } from 'vitest'
import { CARE_GROUPS, careLimitFor, communityItems, split, sumItems, zoneOf, respiteLimit, splitAids, AIDS_GROUPS, RESPITE_ITEMS } from '../src/data/cost'

describe('費用試算', () => {
  it('額度內：一般戶自付 16%', () => {
    // 第4級，每月洗澡8次 = 325×8 = 2600
    const items = CARE_GROUPS[0].items
    const total = sumItems(items, { BA07: 8 }, false)
    expect(total).toBe(2600)
    const s = split(total, careLimitFor(4, false), 0.16)
    expect(s).toMatchObject({ copay: 416, gov: 2184, over: 0, pay: 416 })
  })
  it('超過額度：超過的全額自費', () => {
    const s = split(20000, 18580, 0.16)
    expect(s.copay).toBe(Math.floor(18580 * 0.16))
    expect(s.over).toBe(1420)
    expect(s.pay).toBe(Math.floor(18580 * 0.16) + 1420)
  })
  it('低收入戶自付 0', () => {
    expect(split(5000, 10020, 0).pay).toBe(0)
  })
  it('外籍看護家庭只有 30% 額度', () => {
    expect(careLimitFor(8, true)).toBe(Math.floor(36180 * 0.3))
  })
  it('日照價格依等級', () => {
    expect(communityItems(2)[0]).toMatchObject({ code: 'BB01', price: 675 })
    expect(communityItems(8)[0]).toMatchObject({ code: 'BB13', price: 1285 })
    expect(communityItems(8)[1]).toMatchObject({ code: 'BB14', price: 645 })
    expect(communityItems(5)[2]).toMatchObject({ code: 'BC07', price: 880 })
  })
  it('原民區或離島用較高價格', () => {
    expect(sumItems(RESPITE_ITEMS, { GA09: 2 }, true)).toBe(1850)
  })
  it('喘息額度與交通分區', () => {
    expect(respiteLimit(6)).toBe(32340)
    expect(respiteLimit(7)).toBe(48510)
    expect(zoneOf('臺北市', false)).toBe(1)
    expect(zoneOf('高雄市', false)).toBe(3)
    expect(zoneOf('高雄市', true)).toBe(4)
    expect(zoneOf('花蓮縣', false)).toBe(4)
    expect(zoneOf('彰化縣', true)).toBe(2)
  })
})

describe('照顧組合清單', () => {
  it('有代購服務，價格 130 元', async () => {
    const { CARE_GROUPS } = await import('../src/data/cost')
    const all = CARE_GROUPS.flatMap((g) => g.items)
    expect(all.find((x) => x.code === 'BA16')).toMatchObject({ price: 130, priceRemote: 155 })
    expect(new Set(all.map((x) => x.code)).size).toBe(all.length)
  })
  it('到宅沐浴車限第5級以上', async () => {
    const { CARE_GROUPS, availableAt } = await import('../src/data/cost')
    const bus = CARE_GROUPS.flatMap((g) => g.items).find((x) => x.code === 'BA09')!
    expect(availableAt(bus, 4)).toBe(false)
    expect(availableAt(bus, 5)).toBe(true)
  })
})

describe('居服員服務清單', () => {
  it('使用者列的代碼都有', async () => {
    const { CARE_GROUPS } = await import('../src/data/cost')
    const shown = new Set(CARE_GROUPS.flatMap((g) => g.items).map((x) => x.displayCode ?? x.code))
    for (const c of ['BA01', 'BA02', 'BA03', 'BA04', 'BA05', 'BA07', 'BA09', 'BA09a', 'BA10', 'BA11', 'BA12', 'BA13', 'BA14', 'BA15', 'BA16', 'BA17a', 'BA17b', 'BA17c', 'BA17d1', 'BA17d2', 'BA17e', 'BA18', 'BA20', 'BA22', 'BA23', 'BA24']) {
      expect(shown.has(c), c).toBe(true)
    }
  })
})

describe('輔具', () => {
  const all = AIDS_GROUPS.flatMap((g) => g.items)
  it('免部分負擔的代碼和公報附表四一樣，照顧床不在內', () => {
    const free = [...new Set(all.filter((x) => x.free).map((x) => x.displayCode ?? x.code))].sort()
    expect(free).toEqual(['EC03', 'EC04', 'EC05', 'EC06', 'EC07', 'EC08', 'EC09', 'EC10', 'EG01', 'EG02', 'EG03', 'EG04', 'EG05', 'EG06', 'EG07', 'EG08', 'EG09'])
    expect(new Set(all.map((x) => x.code)).size).toBe(all.length)
  })
  it('免付的不算自付，其他照比例，超過額度全部自己付', () => {
    expect(splitAids({ free: 12000, home: 0, other: 8000, extra: 0 }, 1, 0.3)).toMatchObject({ copay: 2400, over: 0, pay: 2400 })
    expect(splitAids({ free: 30000, home: 0, other: 20000, extra: 500 }, 1, 0.3)).toMatchObject({ covered: 40000, copay: 3000, over: 10500, pay: 13500 })
  })
  it('第二組居家無障礙 3 年最多 2 萬', () => {
    expect(splitAids({ free: 0, home: 30000, other: 10000, extra: 0 }, 2, 0.1)).toMatchObject({ covered: 30000, copay: 3000, over: 10000 })
  })
  it('請外籍看護也可以用到宅沐浴車', () => {
    const items = CARE_GROUPS.flatMap((g) => g.items)
    expect(items.filter((x) => x.code.startsWith('BA') && !x.homeCare).map((x) => x.code)).toEqual(['BA09', 'BA09a'])
  })
})
