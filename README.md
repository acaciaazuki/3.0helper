# 長照申請小幫手

首頁最上面是「我可以申請嗎？」大按鈕，按下去就開始是／否問答。下面六張卡片，同一件事只放在一個地方：

- **申請長照服務**：我可以申請嗎、怎麼申請和要等多久、有哪些服務、要付多少錢、申請小抄
- **依長照等級找服務**：選第 1 到 8 級，看補助額度、能用的服務，並連到 Google 地圖找附近的單位；也可以一次對照全部等級
- **找適合的機構**：回答他的狀況，列出適合的機構種類和住宿補助每月金額（`src/data/facility.ts`）
- **請外籍看護**：能不能請、要不要做巴氏量表；巴氏量表自我檢查
- **辦身心障礙證明**：資格、流程、要帶什麼
- **常用電話和補助**：專線電話、附近長照單位、還可以申請的補助、官方網站

首頁、上方列（`src/home.css`）和內頁（`src/styles.css` 開頭的配色、`PageHead` 標題區）的設計都與「失智照護小幫手」同一套，圖示都是自己畫的線條圖示（`src/components/Icons.tsx`）；插圖 `public/family-*.webp` 由網站作者用 AI 產生。

每頁一個問題、字大、按鈕大，可以「唸給我聽」。結果頁可以列印，帶去給照管專員看；也可以修改其中一題，或存到「我的紀錄」（`#/saved`）之後再看。

「怎麼申請」頁最上面有七個步驟的總覽圖，圖片版是 `public/seven-steps.png`。時間或步驟有改時，`PROCESS_STEPS` 和圖片版要一起改。

首頁可以用 LINE 把網址傳給家人（`src/components/Share.tsx`），傳出去顯示的圖是 `public/share.jpg`。

## 內容來源

所有資格、額度和流程都對照衛福部長照專區（1966）、長期照顧服務申請及給付辦法、勞動部與勞動力發展署、身心障礙相關法規和縣市政府公開資料整理，最後查證日期寫在 `src/data/meta.ts` 的 `CHECKED_DATE`，各結果頁也列出來源連結。政策有變動時，主要改這幾個檔案：

| 檔案 | 內容 |
| --- | --- |
| `src/data/flows.ts` | 每一題的文字，以及下一題要問什麼 |
| `src/data/results.ts` | 依答案判斷結果、自付比例 |
| `src/data/cost.ts` | 費用試算：各級額度、服務價格、交通分區、自付比例 |
| `src/data/meta.ts` | 查證日期、資料來源、專線電話 |
| `src/screens/*.tsx` | 結果頁的說明文字和申請步驟 |

## 隱私

- 不用登入，答案和存下來的結果只存在使用者自己裝置的 IndexedDB，不會傳到任何伺服器。
- 「關於與隱私」頁可以一鍵清除所有答案和存下來的結果。
- Service Worker 只快取本站自己的檔案，不碰政府網站或地圖。
- 「找附近的單位」是直接開啟 Google 地圖搜尋，不經過本站，也不需要 API 金鑰。

## 技術

- React 19（React Compiler）、TypeScript、Vite
- Zustand，存在 IndexedDB（idb-keyval）
- 瀏覽器內建語音（Web Speech API）唸題目
- 部署：Cloudflare Workers 靜態網站（`wrangler.jsonc`），推到 `main` 會自動部署

## 開發

```bash
npm install
npm run dev      # 本機預覽
npm test         # 判斷邏輯和畫面測試
npm run build    # 輸出到 dist/
```

## 之後可以加

- Google 登入與 Google Drive（appDataFolder）同步答案
- 透過 Cloudflare Worker 代理 Google Places，直接在站內列出附近據點
- Capacitor 包成 iOS App（共用同一份程式）

- **不識字也能作答**：「是」有綠圈、「否」有紅叉、不確定有問號（`src/components/YesNoMark.tsx`）
