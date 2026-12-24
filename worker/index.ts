// 瀏覽人次計數：只記一個總數，不記任何個人資料（不記 IP、不用 cookie）
interface D1Result<T> {
  results: T[]
}
interface D1Stmt {
  first<T>(): Promise<T | null>
  all<T>(): Promise<D1Result<T>>
}
interface D1 {
  prepare(sql: string): D1Stmt
}
interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> }
  DB: D1
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/api/visits') {
      try {
        if (request.method === 'POST') {
          const row = await env.DB.prepare("UPDATE counter SET n = n + 1 WHERE id = 'visits' RETURNING n").first<{ n: number }>()
          return json({ visits: row?.n ?? 0 })
        }
        if (request.method === 'GET') {
          const row = await env.DB.prepare("SELECT n FROM counter WHERE id = 'visits'").first<{ n: number }>()
          return json({ visits: row?.n ?? 0 })
        }
        return json({ error: 'method' }, 405)
      } catch {
        return json({ error: 'unavailable' }, 503)
      }
    }
    return env.ASSETS.fetch(request)
  },
}
