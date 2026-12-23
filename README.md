# 長照申請小幫手

用「是／否」問答，讓長者和家人馬上知道：

1. **能不能申請長照服務**（長照 3.0）
2. **能不能請外籍看護、要不要做巴氏量表**（含巴氏量表自我檢查）
3. **能不能申請身心障礙證明**
4. **長照費用試算**：選長照等級、經濟狀況和要用的服務次數，算出照顧及專業服務、交通接送、喘息服務、輔具的政府補助、自付額和超過額度要自費的金額
5. **常用專線電話、附近長照單位、官方網站**

每頁一個問題、字大、按鈕大，可以「唸給我聽」，結果頁可以列印，帶去給照管專員看。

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

- 不用登入，答案只存在使用者自己裝置的 IndexedDB，不會傳到任何伺服器。
- 「關於與隱私」頁可以一鍵清除所有答案。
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
