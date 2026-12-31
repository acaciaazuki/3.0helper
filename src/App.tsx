import { useEffect } from 'react'
import { useRoute } from './router'
import { useStore } from './store'
import { AboutScreen } from './screens/AboutScreen'
import { BarthelScreen } from './screens/BarthelScreen'
import { CarerScreen } from './screens/CarerScreen'
import { CostScreen } from './screens/CostScreen'
import { ProcessScreen } from './screens/ProcessScreen'
import { ServicesScreen } from './screens/ServicesScreen'
import { ApplyScreen } from './screens/ApplyScreen'
import { SummaryScreen } from './screens/SummaryScreen'
import { DisabilityScreen } from './screens/DisabilityScreen'
import { FacilityScreen } from './screens/FacilityScreen'
import { HomeScreen } from './screens/HomeScreen'
import { LevelsScreen } from './screens/LevelsScreen'
import { LtcScreen } from './screens/LtcScreen'
import { ResourcesScreen } from './screens/ResourcesScreen'
import { SavedScreen } from './screens/SavedScreen'
import { stopSpeaking } from './speech'
import { HomeHeartIcon } from './components/Icons'
import { VisitCounter } from './components/VisitCounter'

export function App() {
  const route = useRoute()
  const fontSize = useStore((s) => s.fontSize)
  const setFontSize = useStore((s) => s.setFontSize)

  useEffect(() => {
    document.documentElement.dataset.font = fontSize
  }, [fontSize])

  useEffect(() => {
    stopSpeaking()
    window.scrollTo({ top: 0 })
  }, [route])

  return (
    <>
      <header className="topbar no-print">
        <div className="topbar-in">
          <a href="#/" className="brand">
            <span className="brand-icon">
              <HomeHeartIcon />
            </span>
            長照申請小幫手
          </a>
          <button
            type="button"
            className="font-toggle"
            aria-pressed={fontSize === 'xlarge'}
            aria-label={fontSize === 'large' ? '字體放大' : '字體恢復預設大小'}
            onClick={() => setFontSize(fontSize === 'large' ? 'xlarge' : 'large')}
          >
            <span className="font-a" aria-hidden="true">
              {fontSize === 'large' ? 'A+' : 'A−'}
            </span>
            {fontSize === 'large' ? '字體放大' : '恢復預設'}
          </button>
        </div>
      </header>
      <main id="main" className={route === '/cost' ? 'wide' : undefined}>
        {route !== '/' && (
          <a href="#/" className="home-link no-print">
            ← 回首頁
          </a>
        )}
        {route === '/' && <HomeScreen />}
        {route === '/ltc' && <LtcScreen />}
        {route === '/carer' && <CarerScreen />}
        {route === '/barthel' && <BarthelScreen />}
        {route === '/disability' && <DisabilityScreen />}
        {route === '/resources' && <ResourcesScreen />}
        {route === '/about' && <AboutScreen />}
        {route === '/cost' && <CostScreen />}
        {route === '/process' && <ProcessScreen />}
        {route === '/services' && <ServicesScreen />}
        {route === '/apply' && <ApplyScreen />}
        {route === '/summary' && <SummaryScreen />}
        {route === '/saved' && <SavedScreen />}
        {route === '/levels' && <LevelsScreen />}
        {route === '/facility' && <FacilityScreen />}
      </main>
      <footer className="footer">
        <p>結果僅供參考，實際以長照管理中心、勞動部及社政單位評估為準。</p>
        <nav className="footer-links no-print" aria-label="網頁最下面的連結">
          {/* 首頁和電話頁本身就有這兩項，不重複放 */}
          {route !== '/' && route !== '/resources' && (
            <>
              <a href="tel:1966">長照專線 1966（前 5 分鐘免費）</a>
              <a href="#/resources">常用電話和補助</a>
            </>
          )}
          <a href="#/about">關於與隱私</a>
          <a href="mailto:acacia.qiqi@gmail.com">回報錯誤</a>
        </nav>
        <VisitCounter />
        <p className="license-line">
          本站文字採用{' '}
          <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/deed.zh-hant" target="_blank" rel="noopener noreferrer">
            CC BY-NC-ND 4.0
          </a>{' '}
          授權，歡迎非營利轉載，請註明出處，不要改寫。
        </p>
        <p>發布者：acacia</p>
      </footer>
    </>
  )
}
