import { useState } from 'react'

type Props = {
  onClose: () => void
  onSubmit: (code: string) => Promise<void>
}

export default function Activate({ onClose, onSubmit }: Props) {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return
    setLoading(true); setError(null)
    try {
      await onSubmit(code.trim())
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-ink-900/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={e => e.stopPropagation()}
        className="card max-w-md w-full p-7 sm:p-9"
      >
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-display text-2xl font-semibold">激活 Pro</h3>
            <p className="text-sm text-ink-500 mt-1">把邮件里的激活码粘贴到这里</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-cream-200/60 -mr-2 -mt-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <textarea
          autoFocus
          value={code}
          onChange={e => setCode(e.target.value)}
          placeholder="eyJhbGciOi..."
          rows={4}
          className="mt-5 w-full font-mono text-xs px-4 py-3 bg-cream-200/40 border border-ink-900/10 rounded-2xl outline-none focus:border-flame-500/50 focus:bg-cream-50 resize-none"
        />

        {error && (
          <div className="mt-3 text-sm text-flame-600 bg-flame-500/5 border border-flame-500/20 rounded-2xl px-4 py-3">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !code.trim()}
          className="mt-5 w-full btn-primary py-3 disabled:opacity-50"
        >
          {loading ? '验证中…' : '激活'}
        </button>

        <p className="mt-5 text-xs text-ink-400 text-center">
          还没有激活码？
          <button
            type="button"
            onClick={() => { onClose(); /* open pricing handled outside */ }}
            className="ml-1 text-flame-500 underline underline-offset-2"
          >
            查看定价
          </button>
        </p>
      </form>
    </div>
  )
}
