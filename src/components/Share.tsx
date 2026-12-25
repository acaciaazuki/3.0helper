import { useState } from 'react'
import { SITE_URL } from '../data/meta'
import { LinkIcon, ShareIcon } from './Icons'

const TITLE = '長照申請小幫手：回答幾題，就知道能不能申請長照'
const lineUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(SITE_URL)}`

/** 把網站傳給家人。只傳網址，不帶任何答案 */
export function ShareSite() {
  const [msg, setMsg] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${TITLE}\n${SITE_URL}`)
      setMsg('網址複製好了，貼到訊息裡就可以')
    } catch {
      setMsg(`請自己複製網址：${SITE_URL}`)
    }
  }
  return (
    <section className="share-box no-print" aria-label="把這個網站傳給家人">
      <p className="share-title">把這個網站傳給家人，一起看</p>
      <div className="share-btns">
        <a className="share-btn line" href={lineUrl} target="_blank" rel="noopener noreferrer">
          <ShareIcon />用 LINE 傳
        </a>
        <button type="button" className="share-btn" onClick={copy}>
          <LinkIcon />
          複製網址
        </button>
      </div>
      <p className="share-msg" aria-live="polite">
        {msg}
      </p>
    </section>
  )
}
