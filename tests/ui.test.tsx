// @vitest-environment jsdom
import 'fake-indexeddb/auto'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from '../src/App'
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
  it('首頁有四個主要功能', async () => {
    await goto('#/')
    render(<App />)
    expect(screen.getByText('我可以申請長照服務嗎？')).toBeTruthy()
    expect(screen.getByText('常用電話和資源')).toBeTruthy()
  })

  it('長照問答一路點到結果', async () => {
    await goto('#/ltc')
    render(<App />)
    click('是') // 65歲
    for (let i = 0; i < 5; i++) click('是')
    click(/一般家庭/)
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
