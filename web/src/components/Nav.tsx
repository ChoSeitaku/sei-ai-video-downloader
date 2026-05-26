type Props = {
  isPro: boolean
  onOpenActivate: () => void
  onOpenPricing: () => void
}

export default function Nav({ isPro, onOpenActivate, onOpenPricing }: Props) {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-cream-100/70 border-b border-ink-900/5">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2 group">
          <Logo />
          <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight">
            Get<span className="text-flame-500">Vid</span>
          </span>
        </a>
        <nav className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onOpenPricing}
            className="px-3 sm:px-4 py-2 text-sm text-ink-700 hover:text-ink-900 transition-colors"
          >
            定价
          </button>
          {isPro ? (
            <span className="chip bg-honey-500/15 border-honey-500/40 text-honey-600 font-medium text-sm">
              <Sparkle /> Pro 已激活
            </span>
          ) : (
            <button
              onClick={onOpenActivate}
              className="btn-primary px-4 sm:px-5 py-2 text-sm"
            >
              解锁 Pro
            </button>
          )}
        </nav>
      </div>
    </header>
  )
}

function Logo() {
  return (
    <span className="relative inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-flame-500 text-cream-50 transition-transform group-hover:rotate-3">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M5 4l14 8-14 8V4z" fill="currentColor" />
      </svg>
      <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-honey-500 border-2 border-cream-100" />
    </span>
  )
}

function Sparkle() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4L12 0z" />
    </svg>
  )
}
