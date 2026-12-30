import type { Source } from './types'

/** 所有內容最後一次對照官方資料的日期 */
export const CHECKED_DATE = '2026年12月24日'

export const SOURCES: Record<'ltc' | 'carer' | 'disability' | 'cost' | 'process' | 'subsidy' | 'levels' | 'facility', Source[]> = {
  facility: [
    { title: '衛福部：住宿式服務機構使用者補助方案（115年8月28日核定本）', url: 'https://www.mohw.gov.tw/dl-102464-0fdda332-2964-4525-a998-cb55761c255c.html' },
    { title: '衛福部：機構住民補助每年最高18萬', url: 'https://www.mohw.gov.tw/cp-16-87895-1.html' },
    { title: '老人福利機構設立標準（各類機構收什麼人）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050039' },
    { title: '長期照顧服務法', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0070040' },
    { title: '衛福部長照專區（1966）：長照機構評鑑結果', url: 'https://1966.gov.tw/LTC/cp-6457-69929-207.html' },
    { title: '衛福部：住宿式長照機構清冊（點了會下載檔案）', url: 'https://www.mohw.gov.tw/dl-78174-63873444-aa54-4671-9fc6-e6006e84c5b2.html' },
    { title: '馨安長照：住宿式長照機構怎麼挑（民間機構的整理）', url: 'https://xaec.com.tw/long-term-care-facility-guide/' },
  ],
  subsidy: [
    { title: '行政院：八大津貼及補助調增 23.5%，回溯自 115 年 7 月（115年12月17日）', url: 'https://www.ey.gov.tw/Page/9277F759E41CCD91/839bb93d-4e2c-4d76-b75c-28c279647891' },
    { title: '衛福部：六大社福津貼調整規劃（各項金額）', url: 'https://www.ey.gov.tw/File/8C3F7D24816F09D9' },
    { title: '衛福部：116 年低收入戶及中低收入戶審核標準', url: 'https://dep.mohw.gov.tw/dosaasw/fp-566-88308-103.html' },
    { title: '中低收入老人生活津貼發給辦法', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050045' },
    { title: '中低收入老人特別照顧津貼發給辦法', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050149' },
  ],
  ltc: [
    { title: '衛福部長照專區（1966）：申請長照服務', url: 'https://1966.gov.tw/LTC/cp-6533-70777-207.html' },
    { title: '長期照顧服務申請及給付辦法（114年6月19日修正）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=L0070059' },
    { title: '衛福部：長照服務申請及給付辦法修正（115年起擴大對象）', url: 'https://www.mohw.gov.tw/cp-7177-82811-1.html' },
    { title: '衛福部：長照3.0 住宿式機構補助調高', url: 'https://www.mohw.gov.tw/cp-16-87895-1.html' },
  ],
  levels: [
    { title: '衛福部長照專區（1966）：申請長照服務（各等級額度）', url: 'https://1966.gov.tw/LTC/cp-6533-70777-207.html' },
    { title: '長期照顧服務申請及給付辦法（附表二額度、附表四到宅沐浴車）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=L0070059' },
    { title: '衛福部：第 2 級以上都可以申請交通接送', url: 'https://mohw.gov.tw/cp-16-65958-1.html' },
    { title: '衛福部：住宿式機構補助調高（第 4 級以上）', url: 'https://www.mohw.gov.tw/cp-16-87895-1.html' },
    { title: '衛福部：長照服務介紹（第 1 級可用社區據點、喘息額度）', url: 'https://www.mohw.gov.tw/dl-102933-bb6a9ed0-3b37-4a82-9577-92ce6b6fecfd.html' },
  ],
  carer: [
    { title: '外國人工作資格及審查標準（第18條資格、第21條親屬關係，115年4月11日修正）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0090029' },
    { title: '勞動部：八十歲免評聘看護移工 8/1 上路', url: 'https://www.mol.gov.tw/1607/1632/1633/81743/post' },
    { title: '勞動力發展署：就業服務法第46條修正配套措施問答集（115年3月9日修）', url: 'https://fw.wda.gov.tw/wda-employer/home/download-file/2c95efb39895cb87019896c31bd10227.pdf' },
  ],
  cost: [
    { title: '桃園市政府社會局：長照交通接送（車資計算方式在「實施計畫」檔案裡）', url: 'https://sab.tycg.gov.tw/News_Content.aspx?n=21506&s=1412290' },
    { title: '長期照顧服務申請及給付辦法（附表二額度、附表三交通分區、附表四價格、附表五自付比例）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=L0070059' },
    { title: '行政院公報：給付辦法附表（額度、各項價格、免付費的輔具、三類自付比例）', url: 'https://gazette.nat.gov.tw/EG_FileManager/eguploadpub/eg031113/ch08/type1/gov70/num29/images/Eg01.pdf' },
    { title: '衛福部長照專區（1966）：申請長照服務', url: 'https://1966.gov.tw/LTC/cp-6533-70777-207.html' },
  ],
  process: [
    { title: '衛福部長照專區（1966）：申請長照服務', url: 'https://1966.gov.tw/LTC/cp-6533-70777-207.html' },
    { title: '新北市衛生局：長照服務申請及流程', url: 'https://www.health.ntpc.gov.tw/article/%E9%95%B7%E7%85%A7%E6%9C%8D%E5%8B%99%E7%94%B3%E8%AB%8B%E5%8F%8A%E6%B5%81%E7%A8%8B' },
    { title: '衛福部：社區整合型服務中心（A）個案管理人員工作手冊', url: 'https://ws.tycg.gov.tw/001/Upload/11/relfile/8064/76/4024c6d1-9fed-4b72-b366-f5c3c29790b9.pdf' },
  ],
  disability: [
    { title: '身心障礙者福利與服務需求評估及證明核發辦法', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=D0050050' },
    { title: '基隆市政府：ICF 新制身心障礙鑑定及需求評估流程', url: 'https://www.klcg.gov.tw/tw/klcg1/2797-113112.html' },
    { title: '臺中市社會局：請領身心障礙證明', url: 'https://www.society.taichung.gov.tw/2706411/post' },
    { title: '桃園市：身心障礙證明申請說明', url: 'https://ws.tycg.gov.tw/001/Upload/74/relfile/11870/684509/3.pdf' },
  ],
}

export interface Phone {
  number: string
  dial: string
  name: string
  what: string
}

export const PHONES: Phone[] = [
  { number: '1966', dial: '1966', name: '長照服務專線', what: '申請長照、問長照服務，會幫你轉到住家所在縣市的長照管理中心。週一到週五 8:30–12:00、13:30–17:30（前 5 分鐘免費）' },
  { number: '1957', dial: '1957', name: '福利諮詢專線', what: '問社會福利、補助、低收入戶等問題。每天早上 8 點到晚上 10 點' },
  { number: '1955', dial: '1955', name: '勞工諮詢專線', what: '問請外籍看護（看護移工）的資格和手續' },
  { number: '0800-507-272', dial: '0800507272', name: '家庭照顧者關懷專線', what: '照顧家人很累、需要有人聽你說或給建議。週一到週五早上 9 點到下午 6 點' },
  { number: '0800-474-580', dial: '0800474580', name: '失智症關懷專線', what: '家人可能失智、不知道怎麼照顧。週一到週五早上 9 點到晚上 9 點' },
  { number: '1925', dial: '1925', name: '安心專線', what: '心情很低落、壓力大，24小時有人接' },
  { number: '113', dial: '113', name: '保護專線', what: '家暴、老人或身障者被虐待、被疏忽' },
  { number: '165', dial: '165', name: '反詐騙諮詢專線', what: '接到要你匯錢、給提款卡或密碼的電話' },
]

/** 用 Google 地圖找附近的單位 */
export const mapUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`

export const SITE_URL = 'https://ltc-helper.s3311453038.workers.dev/'
/** 同一位作者做的失智網站 */
export const DEMENTIA_SITE = 'https://dementia-care-check.s3311453038.workers.dev/'
