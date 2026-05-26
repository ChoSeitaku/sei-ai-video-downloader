import { useState } from 'react'
import {
  type VideoInfo,
  downloadUrl,
  formatDuration,
  formatSize,
  formatViews,
} from '../lib/api'

type Props = {
  info: VideoInfo
  originalUrl: string
  isPro: boolean
  onAskAI: (kind: 'summarize' | 'translate') => void
  onUpgrade: () => void
  onReset: () => void
}

export default function VideoCard({
  info,
  originalUrl,
  isPro,
  onAskAI,
  onUpgrade,
  onReset,
}: Props) {
  const [selected, setSelected] = useState<string>(info.formats[0]?.id || '')
  const [audioId, setAudioId] = useState<string>(info.audioFormats[0]?.id || '')
  const [tab, setTab] = useState<'video' | 'audio'>('video')
  const [downloading, setDownloading] = useState(false)

  const triggerDownload = async (audioOnly = false) => {
    const fmt = audioOnly ? '' : selected
    const link = downloadUrl(originalUrl, info.title, fmt, audioOnly, audioOnly ? audioId : undefined)
    setDownloading(true)
    try {
      const res = await fetch(link)
      if (!res.ok) {
        const msg = await res.text()
        throw new Error(msg || `HTTP ${res.status}`)
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const cd = res.headers.get('Content-Disposition') || ''
      const m = cd.match(/filename\*?=(?:UTF-8'')?(.+?)(?:;|$)/i)
      a.download = m ? decodeURIComponent(m[1]) : (audioOnly ? 'audio.mp3' : 'video.mp4')
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      alert('下载失败：' + ((err as Error).message || '未知错误'))
    } finally {
      setDownloading(false)
    }
  }

  const has4k = info.formats.some(f => f.height >= 2160)
  const hasSub = info.subtitles.length > 0 || info.autoSubtitles.length > 0
  const maxH = info.maxHeight || 0
  const isLowRes = maxH > 0 && maxH <= 480
  const needCookie = info.extractor === 'BiliBili' && isLowRes

  // Group by height for compact display
  const heightGroups = new Map<number, typeof info.formats>()
  for (const f of info.formats) {
    const list = heightGroups.get(f.height) || []
    list.push(f)
    heightGroups.set(f.height, list)
  }
  const heights = [...heightGroups.keys()].sort((a, b) => b - a)

  return (
    <section className="max-w-5xl mx-auto px-5 sm:px-8 pb-16 sm:pb-24">
      <div className="card overflow-hidden">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          {/* Thumbnail */}
          <div className="relative bg-ink-900 aspect-video lg:aspect-auto lg:h-full">
            <img
              src={info.thumbnail}
              alt={info.title}
              className="absolute inset-0 w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-transparent to-transparent" />
            <div className="absolute bottom-3 right-3 px-2 py-1 rounded-lg bg-ink-900/80 text-cream-50 text-xs font-mono tabular-nums">
              {formatDuration(info.duration)}
            </div>
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-cream-50/95 text-ink-900 text-xs font-medium">
              {info.extractor}
            </div>
          </div>

          {/* Info */}
          <div className="p-5 sm:p-7 lg:p-8 flex flex-col">
            <div className="flex items-start gap-3">
              <h2 className="flex-1 font-display text-2xl sm:text-3xl text-ink-900 leading-tight font-medium">
                {info.title}
              </h2>
              <button
                onClick={onReset}
                className="shrink-0 p-2 rounded-full hover:bg-cream-200/60 text-ink-400 hover:text-ink-700 transition-colors"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-500">
              {info.uploader && <span>{info.uploader}</span>}
              {info.viewCount ? <span>· {formatViews(info.viewCount)} 次观看</span> : null}
              <span className="chip bg-ink-900/5 text-ink-700 text-xs">
                最高 {maxH}p
                {has4k && <span className="text-honey-600 ml-1">· 4K 可用</span>}
              </span>
            </div>

            {/* Cookie hint for Bilibili */}
            {needCookie && (
              <div className="mt-3 text-xs bg-honey-500/10 border border-honey-500/20 rounded-2xl px-4 py-2.5 text-ink-700">
                <span className="font-medium">B 站限制</span>：未登录只能获取 {maxH}p。
                在页面底部 <span className="text-flame-500 font-medium">设置 cookie</span> 后即可解锁 1080p / 4K / HDR。
              </div>
            )}

            {/* Tab switch */}
            <div className="mt-5 flex gap-1 p-1 bg-cream-200/50 rounded-full self-start">
              <button
                onClick={() => setTab('video')}
                className={`px-4 py-1.5 rounded-full text-sm transition-all ${
                  tab === 'video' ? 'bg-cream-50 text-ink-900 shadow-sm' : 'text-ink-500'
                }`}
              >
                视频 ({info.formats.length})
              </button>
              <button
                onClick={() => setTab('audio')}
                className={`px-4 py-1.5 rounded-full text-sm transition-all ${
                  tab === 'audio' ? 'bg-cream-50 text-ink-900 shadow-sm' : 'text-ink-500'
                }`}
              >
                仅音频 ({info.audioFormats.length})
              </button>
            </div>

            {/* Video formats */}
            {tab === 'video' ? (
              <div className="mt-4 flex flex-col gap-2">
                {info.formats.length === 0 ? (
                  <span className="text-sm text-ink-400">未发现可下载的视频流</span>
                ) : (
                  heights.map(h => {
                    const list = heightGroups.get(h)!
                    return (
                      <div key={h} className="flex items-center gap-2">
                        <span className="text-xs text-ink-400 w-10 shrink-0 text-right tabular-nums font-medium">
                          {h}p
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {list.map(f => {
                            const isPremium = f.height >= 2160 && !isPro
                            const active = selected === f.id
                            return (
                              <button
                                key={f.id}
                                onClick={() => {
                                  if (isPremium) onUpgrade()
                                  else setSelected(f.id)
                                }}
                                className={`text-xs px-2.5 py-1.5 rounded-xl border transition-all flex items-center gap-1.5 ${
                                  active
                                    ? 'bg-ink-900 text-cream-50 border-ink-900'
                                    : 'border-ink-900/10 hover:border-ink-900/30 bg-cream-50'
                                } ${isPremium ? 'opacity-50' : ''}`}
                              >
                                <span className="font-medium">{f.codec}</span>
                                {f.filesize && <span className="text-[10px] opacity-70">{formatSize(f.filesize)}</span>}
                                {!f.hasAudio && <span className="text-[10px] opacity-50">· 仅视频</span>}
                                {isPremium && <Lock />}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {info.audioFormats.length === 0 ? (
                  <span className="text-sm text-ink-400">该视频未提供独立音轨</span>
                ) : (
                  info.audioFormats.map(a => (
                    <button
                      key={a.id}
                      onClick={() => setAudioId(a.id)}
                      className={`chip transition-all text-sm ${
                        audioId === a.id
                          ? 'bg-ink-900 text-cream-50 border-ink-900'
                          : 'hover:border-ink-900/30'
                      }`}
                    >
                      {a.label}
                      {a.filesize && <span className="text-xs opacity-60">· {formatSize(a.filesize)}</span>}
                    </button>
                  ))
                )}
              </div>
            )}

            {/* Download button */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => triggerDownload(tab === 'audio')}
                disabled={downloading}
                className="btn-primary flex-1 px-6 py-4 text-base sm:text-lg disabled:opacity-60"
              >
                {downloading ? (
                  <><Spinner /> 服务器合成中，请稍候…</>
                ) : (
                  <><DownloadIcon />
                  {tab === 'audio'
                    ? '下载 M4A'
                    : `下载 ${info.formats.find(f => f.id === selected)?.height || ''}p MP4`}</>
                )}
              </button>
            </div>

            <div className="mt-2 text-xs text-ink-400 text-center sm:text-left">
              自动选择最佳音轨合成 · 下载后保存到"下载"文件夹
            </div>

            {/* AI tools */}
            <div className="mt-6 pt-6 border-t border-ink-900/10">
              <div className="flex items-center gap-2 text-sm font-medium text-ink-900">
                <Sparkle /> AI 工具箱
                {!isPro && (
                  <span className="chip bg-honey-500/10 border-honey-500/40 text-honey-600 text-xs px-2 py-0.5">
                    Pro
                  </span>
                )}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => (isPro ? onAskAI('summarize') : onUpgrade())}
                  className="btn-ghost px-3 py-3 text-sm justify-start"
                >
                  <FileTextIcon />
                  <span className="flex-1 text-left">
                    AI 总结
                    {!hasSub && isPro && <span className="block text-[10px] text-ink-400">无字幕</span>}
                  </span>
                  {!isPro && <Lock />}
                </button>
                <button
                  onClick={() => (isPro ? onAskAI('translate') : onUpgrade())}
                  className="btn-ghost px-3 py-3 text-sm justify-start"
                >
                  <LanguagesIcon />
                  <span className="flex-1 text-left">字幕翻译</span>
                  {!isPro && <Lock />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function DownloadIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
    </svg>
  )
}
function Spinner() {
  return (
    <svg className="animate-spin shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
      <path d="M22 12a10 10 0 01-10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
function Lock() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2"/>
      <path d="M7 11V7a5 5 0 0110 0v4"/>
    </svg>
  )
}
function Sparkle() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-flame-500">
      <path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4L12 0z"/>
    </svg>
  )
}
function FileTextIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
      <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>
    </svg>
  )
}
function LanguagesIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 8l6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>
    </svg>
  )
}
