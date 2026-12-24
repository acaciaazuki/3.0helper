import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { describe, expect, it, vi } from 'vitest'

/** 網站剛更新時，新的樣式檔可能還沒到位，伺服器會先回一頁 HTML（狀態碼也是 200） */
const html = () => new Response('<!doctype html>', { headers: { 'content-type': 'text/html; charset=utf-8' } })
const css = () => new Response('body{}', { headers: { 'content-type': 'text/css' } })

function loadWorker(fetchMock: () => Promise<Response>) {
  const handlers: Record<string, (e: unknown) => void> = {}
  const store = new Map<string, Response>()
  const cache = { put: async (req: { url: string }, res: Response) => void store.set(req.url, res) }
  vm.runInNewContext(readFileSync('public/sw.js', 'utf8'), {
    URL,
    Promise,
    fetch: fetchMock,
    caches: { open: async () => cache, match: async (req: { url: string }) => store.get(req.url)?.clone() },
    self: {
      location: { origin: 'https://site.test' },
      addEventListener: (name: string, fn: (e: unknown) => void) => (handlers[name] = fn),
      skipWaiting: () => {},
    },
  })
  const get = async (url: string) => {
    let out: Promise<Response> | undefined
    handlers.fetch({ request: { url, method: 'GET', mode: 'no-cors' }, respondWith: (p: Promise<Response>) => (out = p) })
    const res = await out!
    await new Promise((r) => setTimeout(r, 0))
    return res
  }
  return { get, store }
}

describe('網站剛更新時', () => {
  it('樣式檔拿到 HTML 時不存起來，下一次會重新下載', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(html()).mockResolvedValueOnce(css())
    const { get, store } = loadWorker(fetchMock)
    await get('https://site.test/assets/index-new.css')
    expect(store.size).toBe(0)
    const second = await get('https://site.test/assets/index-new.css')
    expect(second.headers.get('content-type')).toBe('text/css')
    expect(store.size).toBe(1)
  })
})

describe('網頁檔案沒載入時', () => {
  const script = readFileSync('index.html', 'utf8').match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? ''
  const run = (saved: Map<string, string>) => {
    let onError: ((e: unknown) => void) | undefined
    const reload = vi.fn()
    vm.runInNewContext(script, {
      Number,
      Date,
      sessionStorage: { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => void saved.set(k, v) },
      setTimeout: (fn: () => void) => fn(),
      location: { reload },
      addEventListener: (_: string, fn: (e: unknown) => void) => (onError = fn),
    })
    return { reload, fail: (tagName: string, rel = '') => onError?.({ target: { tagName, rel } }) }
  }

  it('樣式或程式沒載入會自動重新打開，最多 3 次', () => {
    const saved = new Map<string, string>()
    const counts = [1, 2, 3, 4].map(() => {
      const page = run(saved)
      page.fail('LINK', 'stylesheet')
      page.fail('SCRIPT')
      return page.reload.mock.calls.length
    })
    expect(counts).toEqual([1, 1, 1, 0])
  })

  it('圖片或圖示沒載入不會重新打開', () => {
    const page = run(new Map())
    page.fail('IMG')
    page.fail('LINK', 'icon')
    expect(page.reload).not.toHaveBeenCalled()
  })
})
