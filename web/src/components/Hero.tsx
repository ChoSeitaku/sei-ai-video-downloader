import { useState } from 'react'

const PLATFORMS = [
  'YouTube', 'Bilibili', '抖音', '快手', '小红书', 'Twitter/X', 'Instagram',
  'TikTok', 'Facebook', 'Vimeo', 'Twitch', 'Reddit', '微博', '西瓜视频',
  '腾讯视频', '优酷', '爱奇艺', 'SoundCloud', 'Dailymotion', '1000+ 站点',
]

type Props = {
  loading: boolean
  onParse: (url: string) => void
  error?: string | null
}

export default function Hero({ loading, onParse, error }: Props) {
  const [url, setUrl] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (url.trim()) onParse(url.trim())
  }

  return (
    <section className="relative pt-12 sm:pt-20 pb-10 sm:pb-16">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-center mb-6">
          <span className="chip text-ink-700">
            <span className="w-1.5 h-1.5 rounded-full bg-flame-500 animate-pulse-soft" />
            支持 1000+ 平台 · 手机也能用
          </span>
        </div>

        <h1 className="font-display text-hero sm:text-mega text-center text-ink-900 font-medium">
          把全网视频<span className="text-flame-500">，</span>
          <br className="sm:hidden" />
          装进你<span className="relative">
            <span className="relative z-10">的口袋</span>
            <svg
              className="absolute -bottom-2 left-0 w-full"
              viewBox="0 0 200 12"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden
            >
              <path
                d="M2 7 Q 60 -2, 120 5 T 198 6"
                stroke="#FF6B35"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </span>
        </h1>

        <p className="mt-7 sm:mt-10 text-center text-base sm:text-lg text-ink-500 max-w-2xl mx-auto leading-relaxed">
          粘贴链接，30 秒拿到原画质视频。
          <span className="hidden sm:inline">AI 一键总结、字幕翻译，</span>
          省下你在各种"解析器"之间反复横跳的时间。
        </p>

        <form onSubmit={submit} className="mt-10 sm:mt-12 max-w-3xl mx-auto">
          <div className="relative card p-2 sm:p-2.5 flex items-center gap-2 focus-within:shadow-lift transition-shadow">
            <div className="pl-3 sm:pl-4 text-ink-400 hidden sm:block">
              <LinkIcon />
            </div>
            <input
              type="url"
              inputMode="url"
              autoComplete="off"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="把视频链接粘到这里，例如 https://www.bilibili.com/..."
              disabled={loading}
              className="flex-1 min-w-0 bg-transparent outline-none text-base sm:text-lg py-3 sm:py-4 placeholder:text-ink-400"
            />
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="btn-primary px-5 sm:px-7 py-3 sm:py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Spinner /> 解析中
                </>
              ) : (
                <>
                  抓取 <ArrowRight />
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="mt-3 text-sm text-flame-600 text-center bg-flame-500/5 border border-flame-500/20 rounded-2xl px-4 py-3">
              {error}
            </div>
          )}

          <div className="mt-4 flex items-center justify-center gap-4 text-xs sm:text-sm text-ink-400">
            <span className="flex items-center gap-1.5"><Check /> 无需注册</span>
            <span className="flex items-center gap-1.5"><Check /> 不留水印</span>
            <span className="flex items-center gap-1.5"><Check /> 手机直接下</span>
          </div>
        </form>
      </div>

      <div className="mt-12 sm:mt-20 overflow-hidden">
        <div className="text-center text-xs sm:text-sm text-ink-400 mb-5 tracking-wider uppercase">
          支持的平台
        </div>
        <div className="relative">
          <div className="flex w-max animate-marquee gap-3">
            {[...PLATFORMS, ...PLATFORMS].map((p, i) => (
              <span
                key={i}
                className="chip text-ink-700 whitespace-nowrap text-sm"
              >
                {p}
              </span>
            ))}
          </div>
          <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-cream-100 to-transparent pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-cream-100 to-transparent pointer-events-none" />
        </div>
      </div>
    </section>
  )
}

function LinkIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.72" />
      <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
    </svg>
  )
}
function ArrowRight() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 5l7 7-7 7" />
    </svg>
  )
}
function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  )
}
function Spinner() {
  return (
    <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
      <path d="M22 12a10 10 0 01-10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
