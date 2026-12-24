// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from '../src/App'
import { BARTHEL_ITEMS } from '../src/data/flows'
import { useStore } from '../src/store'

const click = (name: string | RegExp) => fireEvent.click(screen.getAllByRole('button', { name })[0])
const goto = async (hash: string) => {
  await act(async () => {
    window.location.hash = hash
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
}

beforeEach(() => {
  window.scrollTo = () => {}
  useStore.getState().clearAll()
})
afterEach(cleanup)

describe('畫面', () => {
  it('首頁最明顯的按鈕是「我可以申請嗎？」，下面是六張入口卡片', async () => {
    await goto('#/')
    render(<App />)
    const cta = document.querySelector('.hero .cta')!
    expect(cta.getAttribute('href')).toBe('#/ltc')
    expect(cta.textContent).toContain('我可以申請嗎？')
    expect(screen.queryByText('從頭重新回答')).toBeNull()
    const links = Array.from(document.querySelectorAll('.qcard')).map((a) => a.getAttribute('href'))
    expect(links).toEqual(['#/apply', '#/levels', '#/facility', '#/carer', '#/disability', '#/resources'])
    expect(screen.queryByText('巴氏量表自我檢查')).toBeNull()
  })

  it('首頁和電話頁最下面不重複放電話連結，其他頁才放', async () => {
    const footerLinks = () => Array.from(document.querySelectorAll('.footer-links a')).map((a) => a.getAttribute('href'))
    for (const [hash, shown] of [['#/', false], ['#/resources', false], ['#/apply', true]] as const) {
      await goto(hash)
      render(<App />)
      expect(footerLinks().includes('#/resources')).toBe(shown)
      expect(footerLinks().includes('tel:1966')).toBe(shown)
      expect(footerLinks()).toContain('#/about')
      cleanup()
    }
  })

  it('答到一半回首頁，可以接著回答或從頭來', async () => {
    useStore.getState().answer('ltc', 'age65', 'yes')
    await goto('#/')
    render(<App />)
    expect(document.querySelector('.hero .cta')!.textContent).toContain('接著上次的地方回答')
    click('從頭重新回答')
    expect(useStore.getState().answers.ltc).toEqual({})
    expect(window.location.hash).toBe('#/ltc')
  })

  it('申請長照頁列出 5 個步驟', async () => {
    await goto('#/apply')
    render(<App />)
    expect(document.querySelectorAll('.next-links .tile').length).toBe(5)
    expect(screen.getByText('4. 要付多少錢？')).toBeTruthy()
  })

  it('申請小抄整理答過的狀況', async () => {
    useStore.getState().reset('ltc')
    useStore.getState().answer('ltc', 'age65', 'yes')
    useStore.getState().answer('ltc', 'adlBath', 'yes')
    await goto('#/summary')
    render(<App />)
    expect(screen.getByText(/已經 65 歲以上/)).toBeTruthy()
    expect(screen.getByText('洗澡或穿衣服要人幫忙')).toBeTruthy()
    expect(screen.getByText(/反詐騙：165/)).toBeTruthy()
  })

  it('流程圖頁有防詐騙和付錢說明', async () => {
    await goto('#/process')
    render(<App />)
    expect(screen.getByText('怎麼知道是真的照管專員打來？')).toBeTruthy()
    expect(screen.getByText('自己付的錢，怎麼付？')).toBeTruthy()
    expect(screen.getByText('一個人住，或子女不在身邊，誰能幫忙申請？')).toBeTruthy()
    expect(document.querySelectorAll('.flow-step').length).toBe(7)
  })

  it('費用試算先列常用服務，其他收在更多服務', async () => {
    useStore.getState().resetCost()
    await goto('#/cost')
    render(<App />)
    const more = document.querySelector('details.more-services') as HTMLDetailsElement
    expect(more).toBeTruthy()
    expect(more.open).toBe(false)
    expect(more.textContent).toContain('代購、代領、代送')
    expect(screen.getByText('常用的服務')).toBeTruthy()
  })

  it('長照有哪些服務頁', async () => {
    await goto('#/services')
    render(<App />)
    expect(screen.getByText('照服員不能做什麼？')).toBeTruthy()
  })

  it('長照問答一路點到結果', async () => {
    await goto('#/ltc')
    render(<App />)
    click('是') // 65歲
    for (let i = 0; i < 5; i++) click('是')
    click('否') // 外籍看護
    click('是') // 住院
    expect(screen.getByText('很有機會可以申請長照服務')).toBeTruthy()
    expect(screen.getByText(/出院準備服務/)).toBeTruthy()
    expect(screen.getAllByRole('link').some((l) => l.getAttribute('href') === 'tel:1966')).toBe(true)
  })

  it('上一題可以回去', async () => {
    await goto('#/ltc')
    render(<App />)
    click('否')
    expect(screen.getByText(/原住民/)).toBeTruthy()
    click(/上一題/)
    expect(screen.getByText(/65 歲以上/)).toBeTruthy()
  })

  it('外籍看護：輸入年齡 85 → 免評估', async () => {
    await goto('#/carer')
    render(<App />)
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '85' } })
    click('下一步')
    expect(screen.getByText('不用做巴氏量表，可以直接申請')).toBeTruthy()
    expect(screen.getByText(/台灣就業通/)).toBeTruthy()
  })

  it('巴氏量表 10 題算分', async () => {
    await goto('#/barthel')
    render(<App />)
    for (let i = 0; i < 10; i++) fireEvent.click(screen.getAllByRole('button').filter((b) => b.className.includes('btn-choice'))[0])
    expect(screen.getByText(/大約 100 分/)).toBeTruthy()
  })

  it('身障證明與資源頁', async () => {
    await goto('#/disability')
    render(<App />)
    click('否')
    click('是')
    click('是')
    click('是')
    click('否')
    expect(screen.getByText('可以去申請身心障礙鑑定')).toBeTruthy()
    expect(screen.getByText(/跨縣市郵寄申請/)).toBeTruthy()
    cleanup()
    await goto('#/resources')
    render(<App />)
    expect(screen.getAllByRole('link').some((l) => l.getAttribute('href') === 'tel:1966')).toBe(true)
  })
})

describe('費用試算畫面', () => {
  it('加洗澡次數會算出補助和自付', async () => {
    useStore.getState().resetCost()
    await goto('#/cost')
    render(<App />)
    // 第4級（預設）、第三類（預設）；洗澡 +1 兩次
    const bath = screen.getByText('協助洗澡、洗頭').closest('li')!
    const plus = bath.querySelector('button[aria-label="增加"]')!
    fireEvent.click(plus)
    fireEvent.click(plus)
    // 650 × 16% = 104
    expect(screen.getAllByText('104 元').length).toBeGreaterThan(0)
    expect(screen.getAllByText('546 元').length).toBeGreaterThan(0)
  })
  it('一次只看一種服務，從算算看進來會打開那一種', async () => {
    Element.prototype.scrollIntoView = () => {} // 測試環境沒有這個功能
    useStore.getState().resetCost()
    await goto('#/services')
    render(<App />)
    const link = [...document.querySelectorAll<HTMLAnchorElement>('.calc-link')][1]
    fireEvent.click(link)
    cleanup()
    await goto('#/cost')
    render(<App />)
    const shown = () => [...document.querySelectorAll('.cost-tab')].filter((e) => !(e as HTMLElement).hidden).map((e) => e.id)
    expect(shown()).toEqual(['cost-transport'])
    fireEvent.click(screen.getByText(/接著看喘息服務/))
    expect(shown()).toEqual(['cost-respite'])
  })
  it('輔具分項算：氣墊床不用付，照顧床要付 30%', async () => {
    useStore.getState().resetCost()
    useStore.getState().setCost({ aidsItems: { EG02: 1, EH01: 1 } })
    await goto('#/cost')
    render(<App />)
    const tab = document.querySelector('#cost-aids')!
    const row = (name: string) => [...tab.querySelectorAll('.item-row')].find((e) => e.querySelector('strong')!.textContent === name)!
    expect(row('氣墊床 B 款').textContent).toContain('額度內不用付')
    expect(row('居家用照顧床').textContent).not.toContain('額度內不用付')
    // 12,000 免付；8,000 × 30% = 2,400
    expect(tab.querySelector('.split .pay')!.textContent).toContain('2,400 元')
  })
  it('三類的名稱、誰屬於哪一類和比例都看得到', async () => {
    useStore.getState().resetCost()
    await goto('#/cost')
    render(<App />)
    const text = document.querySelector('main')!.textContent!
    expect(text).toContain('第一類：有列冊的低收入戶、中低收入戶')
    expect(text).toContain('第一類不用付，第二類和第三類都要付')
    expect(text).toContain('第二類付 7%，第三類付 21%')
  })
  it('有外籍看護時不列居家服務', async () => {
    useStore.getState().resetCost()
    useStore.getState().setCost({ foreignCarer: true })
    await goto('#/cost')
    render(<App />)
    expect(screen.queryByText('協助洗澡、洗頭')).toBeNull()
    expect(screen.getByText(/日間照顧中心（全天）/)).toBeTruthy()
  })
})

describe('代購服務', () => {
  it('試算頁看得到代購並能計算', async () => {
    useStore.getState().resetCost()
    await goto('#/cost')
    render(<App />)
    const row = screen.getByText('代購、代領、代送').closest('li')!
    const plus = row.querySelector('button[aria-label="增加"]')!
    for (let i = 0; i < 10; i++) fireEvent.click(plus)
    // 1300 × 16% = 208
    expect(screen.getAllByText('208 元').length).toBeGreaterThan(0)
  })
})

describe('申請流程圖', () => {
  it('有 7 個步驟，每步寫要等多久和誰會聯絡', async () => {
    await goto('#/process')
    render(<App />)
    expect(document.querySelectorAll('.flow-wait').length).toBe(7)
    expect(screen.getAllByText(/誰會聯絡你/).length).toBe(7)
    expect(screen.getAllByText(/個案管理員/).length).toBeGreaterThan(0)
  })
})

describe('剩餘額度與已選清單', () => {
  it('選服務後，進度條和已選清單會更新', async () => {
    useStore.getState().resetCost()
    useStore.getState().setCost({ level: 2, care: { BB01: 20 } }) // 675×20 = 13,500 > 10,020
    await goto('#/cost')
    render(<App />)
    // 超過額度 3,480
    expect(screen.getAllByText(/超過額度 3,480 元/).length).toBeGreaterThan(0)
    expect(screen.getAllByText('日間照顧中心（全天）').length).toBeGreaterThan(1) // 清單裡也有
    expect(screen.getAllByRole('progressbar').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/還剩/).length).toBeGreaterThan(0)
  })
})

describe('額度寫法', () => {
  it('交通與輔具顯示補助上限和自負額推估', async () => {
    useStore.getState().resetCost()
    useStore.getState().setCost({ county: '新北市', aidsGroup: 2 })
    await goto('#/cost')
    render(<App />)
    expect(screen.getAllByText('1,840 元／月').length).toBeGreaterThan(0)
    expect(screen.getAllByText('496 元／月').length).toBeGreaterThan(0)
    expect(screen.getAllByText('60,000 元／3年').length).toBeGreaterThan(0)
    expect(screen.getByText(/可以保留 6 個月/)).toBeTruthy()
  })
})

describe('結果頁的按鈕', () => {
  const answerLtc = (list: Record<string, 'yes' | 'no' | 'unsure'>) => {
    for (const [id, v] of Object.entries(list)) useStore.getState().answer('ltc', id, v)
  }
  const complete = { age65: 'yes', adlBath: 'yes', adlEat: 'no', adlMove: 'no', iadl: 'no', memory: 'no', foreignCarer: 'no', inHospital: 'no' } as const
  const row = (text: RegExp) => screen.getByText(text).closest('button')!

  it('各種檢測的結果頁都有修改答案、存下這次結果、回首頁', async () => {
    answerLtc(complete)
    useStore.getState().answer('carer', 'age', 85)
    useStore.getState().answer('disability', 'hasCert', 'no')
    useStore.getState().answer('disability', 'longterm', 'no')
    for (const it of BARTHEL_ITEMS) useStore.getState().answer('barthel', it.id, '0')
    for (const [id, v] of Object.entries({ age: '65', care: 'bed', tube: 'basic', dementia: 'no', psych: 'no', level: '4', cert: 'no', other: 'none' })) useStore.getState().answer('facility', id, v)
    for (const page of ['#/ltc', '#/carer', '#/disability', '#/barthel', '#/facility']) {
      await goto(page)
      render(<App />)
      const box = document.querySelector('.result-buttons')!
      expect(box.textContent).toContain('修改答案')
      expect(box.textContent).toContain('存下這次結果')
      expect(box.querySelector('a')!.getAttribute('href')).toBe('#/')
      cleanup()
    }
  })

  it('修改其中一題，其他答案留著，結果跟著變', async () => {
    answerLtc(complete)
    await goto('#/ltc')
    render(<App />)
    click('修改答案')
    expect(document.querySelectorAll('.answer-row').length).toBe(8)
    fireEvent.click(row(/洗澡或穿脫衣服/))
    expect(screen.getByText('✓ 上次選的')).toBeTruthy()
    click('否')
    expect(screen.getByText(/答案改好了/)).toBeTruthy()
    click('看新的結果')
    expect(screen.getByText('目前可能還用不到長照補助')).toBeTruthy()
    expect(useStore.getState().answers.ltc).toEqual({ ...complete, adlBath: 'no' })
  })

  it('改了答案多出新題目：答完才存，不改了就維持原本的答案', async () => {
    answerLtc(complete)
    await goto('#/ltc')
    render(<App />)
    click('修改答案')
    fireEvent.click(row(/65 歲以上/))
    click('否')
    expect(screen.getByText(/原住民/)).toBeTruthy()
    click(/不改了/)
    expect(useStore.getState().answers.ltc).toEqual(complete)

    fireEvent.click(row(/65 歲以上/))
    click('否')
    click('是') // 55 歲以上原住民
    // 後面生活上的答案不用重答
    expect(useStore.getState().answers.ltc).toEqual({ ...complete, age65: 'no', indigenous55: 'yes' })
  })

  it('存下結果後可以在我的紀錄打開和刪除', async () => {
    window.confirm = () => true
    answerLtc(complete)
    await goto('#/ltc')
    render(<App />)
    click('存下這次結果')
    expect((screen.getByRole('button', { name: '✓ 已經存好了' }) as HTMLButtonElement).disabled).toBe(true)
    expect(useStore.getState().saved.length).toBe(1)

    // 大括號不能省：reset 會回傳 Promise，act 會以為是非同步的
    act(() => {
      useStore.getState().reset('ltc')
    })
    await goto('#/')
    expect(screen.getByText(/看我存下來的結果（1 筆）/).getAttribute('href')).toBe('#/saved')
    await goto('#/saved')
    expect(screen.getByText('很有機會可以申請長照服務')).toBeTruthy()
    click('打開結果')
    expect(useStore.getState().answers.ltc).toEqual(complete)
    expect(window.location.hash).toBe('#/ltc')

    await goto('#/saved')
    click('刪除')
    expect(screen.getByText(/還沒有存任何結果/)).toBeTruthy()
  })
})

describe('依長照等級找服務', () => {
  const open = async (label: string) => {
    await goto('#/levels')
    render(<App />)
    click(label)
    return document.querySelector('main')!.textContent!
  }

  it('每一級的額度和等級限制', async () => {
    for (const [level, care, respite, facility, bathCar] of [
      ['2', '10,020 元', '32,340 元', false, false],
      ['4', '18,580 元', '32,340 元', true, false],
      ['5', '24,100 元', '32,340 元', true, true],
      ['8', '36,180 元', '48,510 元', true, true],
    ] as const) {
      const text = await open(level)
      expect(text).toContain(`每月最多 ${care}`)
      expect(text).toContain(`每年最多 ${respite}`)
      expect(text.includes('需要長期住機構')).toBe(facility)
      expect(text.includes('到宅沐浴車：把浴缸搬到家裡')).toBe(bathCar)
      cleanup()
    }
  })

  it('第 1 級和還不知道，不顯示補助額度', async () => {
    expect(await open('1')).toContain('要第 2 級以上才有')
    cleanup()
    expect(await open('還不知道')).toContain('長照等級不能自己算')
  })

  it('全部對照列出 1 到 8 級', async () => {
    expect(await open('全部對照')).toContain('8 級36,180')
    expect(document.querySelectorAll('.level-table tbody tr')).toHaveLength(8)
  })

  it('按算算看會帶入選的等級', async () => {
    await open('7')
    fireEvent.click(screen.getAllByText(/算算看/)[0])
    expect(useStore.getState().cost.level).toBe(7)
    // 連結換頁會晚一點才發生，等它換完，才不會影響下一個測試
    await waitFor(() => expect(window.location.hash).toBe('#/cost'))
  })
})

describe('找適合的機構', () => {
  it('從頭答到結果：失智可走動的長輩，第 4 級以上', async () => {
    await goto('#/facility')
    render(<App />)
    click(/65 歲以上/)
    click(/需要別人幫忙/)
    click(/沒有/)
    click('是') // 中度以上失智
    click('是') // 可以走動
    click('否') // 精神疾病
    click(/第 4 到 8 級/)
    click('否') // 身障證明
    click(/沒有/)
    const text = document.querySelector('main')!.textContent!
    expect(text).toContain('可以先找：長照中心（失智照顧型）')
    expect(text).toContain('每月最多 15,000 元')
    expect(text).toContain('一年最多 180,000 元')
  })
})
