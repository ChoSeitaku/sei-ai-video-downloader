import { useEffect, useState } from 'react'
import { aiSummarize, aiTranslate } from '../lib/api'

type Props = {
  kind: 'summarize' | 'translate'
  url: string
  title: string
  licenseCode: string
  onClose: () => void
}

const LANGS = [
  { code: 'zh', label: '中文' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
]

export default function AIPanel({ kind, url, title, licenseCode, onClose }: Props) {
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [targetLang, setTargetLang] = useState('zh')

  const run = async (lang?: string) => {
    setLoading(true); setError(null); setText('')
    try {
      if (kind === 'summarize') {
        const r = await aiSummarize(url, licenseCode)
        setText(r.summary)
      } else {
        const r = await aiTranslate(url, lang || targetLang, licenseCode)
        setText(r.translated)
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { run() }, [])

  const heading = kind === 'summarize' ? 'AI 视频总结' : '字幕翻译'

  return (
    <div className="fixed inset-0 z-50 bg-ink-900/60 backdrop-blur-sm overflow-y-auto p-4 sm:p-8" onClick={onClose}>
      <div
        className="max-w-3xl mx-auto card p-6 sm:p-9"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-flame-500 mb-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4L12 0z"/>
              </svg>
              {heading}
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold">{title}</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-cream-200/60 -mr-2 -mt-2 shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {kind === 'translate' && (
          <div className="mt-5 flex flex-wrap gap-2">
            {LANGS.map(l => (
              <button
                key={l.code}
                onClick={() => { setTargetLang(l.code); run(l.code) }}
                className={`chip text-sm ${
                  targetLang === l.code ? 'bg-ink-900 text-cream-50 border-ink-900' : 'hover:bg-cream-200/40'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        )}

        <div className="mt-6 min-h-[200px]">
          {loading ? (
            <div className="space-y-3">
              <div className="h-4 bg-cream-200/60 rounded-full w-3/4 animate-pulse-soft" />
              <div className="h-4 bg-cream-200/60 rounded-full w-full animate-pulse-soft" />
              <div className="h-4 bg-cream-200/60 rounded-full w-5/6 animate-pulse-soft" />
              <div className="h-4 bg-cream-200/60 rounded-full w-2/3 animate-pulse-soft" />
              <div className="mt-4 text-sm text-ink-400 italic">
                正在让 AI 看视频字幕… 请稍等几秒
              </div>
            </div>
          ) : error ? (
            <div className="bg-flame-500/5 border border-flame-500/20 rounded-2xl p-5">
              <div className="font-medium text-flame-600 mb-1">出错了</div>
              <div className="text-sm text-ink-500">{error}</div>
              <button onClick={() => run()} className="mt-3 btn-ghost text-sm px-4 py-2">重试</button>
            </div>
          ) : (
            <div className="prose-content whitespace-pre-wrap text-ink-700 leading-relaxed">
              {text}
            </div>
          )}
        </div>

        {!loading && !error && text && (
          <div className="mt-6 pt-6 border-t border-ink-900/10 flex justify-end gap-2">
            <button
              onClick={() => navigator.clipboard.writeText(text)}
              className="btn-ghost text-sm px-4 py-2"
            >
              复制结果
            </button>
            <button onClick={() => run()} className="btn-ghost text-sm px-4 py-2">
              重新生成
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
