import { useEffect, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import VideoCard from './components/VideoCard'
import Pricing from './components/Pricing'
import Activate from './components/Activate'
import AIPanel from './components/AIPanel'
import Features from './components/Features'
import Footer from './components/Footer'
import { parseUrl, verifyLicense, type License, type VideoInfo } from './lib/api'

const LICENSE_KEY = 'getvid_license_v1'

export default function App() {
  const [info, setInfo] = useState<VideoInfo | null>(null)
  const [originalUrl, setOriginalUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [license, setLicense] = useState<License | null>(null)

  const [showActivate, setShowActivate] = useState(false)
  const [showPricing, setShowPricing] = useState(false)
  const [aiKind, setAiKind] = useState<'summarize' | 'translate' | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem(LICENSE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as License
        if (!parsed.expiresAt || parsed.expiresAt > Date.now() / 1000) {
          setLicense(parsed)
        } else {
          localStorage.removeItem(LICENSE_KEY)
        }
      } catch { /* ignore */ }
    }
  }, [])

  const handleParse = async (url: string) => {
    setError(null)
    setLoading(true)
    setOriginalUrl(url)
    try {
      const result = await parseUrl(url)
      setInfo(result.info)
      if (result.normalizedUrl) setOriginalUrl(result.normalizedUrl)
      setTimeout(() => {
        document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } catch (err) {
      setError((err as Error).message)
      setInfo(null)
    } finally {
      setLoading(false)
    }
  }

  const handleActivate = async (code: string) => {
    const lic = await verifyLicense(code)
    setLicense(lic)
    localStorage.setItem(LICENSE_KEY, JSON.stringify(lic))
    setShowActivate(false)
  }

  const handleLogout = () => {
    localStorage.removeItem(LICENSE_KEY)
    setLicense(null)
  }

  const isPro = license?.tier === 'pro' || license?.tier === 'lifetime'

  return (
    <div className="min-h-screen relative">
      <Nav
        isPro={isPro}
        onOpenActivate={() => setShowActivate(true)}
        onOpenPricing={() => setShowPricing(true)}
      />

      <main>
        <Hero loading={loading} onParse={handleParse} error={error} />

        {info && (
          <div id="result" className="-mt-4">
            <VideoCard
              info={info}
              originalUrl={originalUrl}
              isPro={isPro}
              onAskAI={k => setAiKind(k)}
              onUpgrade={() => setShowPricing(true)}
              onReset={() => { setInfo(null); setError(null) }}
            />
          </div>
        )}

        {!info && <Features />}

        <Pricing
          isPro={isPro}
          onActivate={() => { setShowPricing(false); setShowActivate(true) }}
        />
      </main>

      <Footer license={license} onLogout={handleLogout} />

      {showActivate && (
        <Activate
          onClose={() => setShowActivate(false)}
          onSubmit={handleActivate}
        />
      )}
      {showPricing && (
        <Pricing.Modal
          isPro={isPro}
          onClose={() => setShowPricing(false)}
          onActivate={() => { setShowPricing(false); setShowActivate(true) }}
        />
      )}
      {aiKind && info && (
        <AIPanel
          kind={aiKind}
          url={originalUrl}
          title={info.title}
          licenseCode={license?.raw || ''}
          onClose={() => setAiKind(null)}
        />
      )}
    </div>
  )
}
