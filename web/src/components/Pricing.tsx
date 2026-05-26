type Props = {
  isPro: boolean
  onActivate: () => void
}

type ModalProps = Props & { onClose: () => void }

const PLANS = [
  {
    tier: 'free',
    name: '免费',
    price: '¥0',
    period: '随便用',
    cta: '已开放',
    highlight: false,
    features: [
      { ok: true, label: '所有平台基础下载' },
      { ok: true, label: '最高 1080p 画质' },
      { ok: true, label: '手机/电脑通用' },
      { ok: false, label: '4K · HDR · 60fps' },
      { ok: false, label: 'AI 总结 / 字幕翻译' },
      { ok: false, label: '批量下载 · 无水印' },
    ],
  },
  {
    tier: 'pro',
    name: 'Pro 月卡',
    price: '¥39',
    period: '/ 月',
    cta: '解锁 Pro',
    highlight: true,
    badge: '最受欢迎',
    features: [
      { ok: true, label: '免费版的全部功能' },
      { ok: true, label: '4K · HDR · 60fps 解锁' },
      { ok: true, label: 'AI 视频总结（无限次）' },
      { ok: true, label: '字幕翻译（多语言）' },
      { ok: true, label: '批量下载 · 去水印' },
      { ok: true, label: '优先客服' },
    ],
  },
  {
    tier: 'lifetime',
    name: '终身买断',
    price: '¥199',
    period: '一次付清',
    cta: '一劳永逸',
    highlight: false,
    badge: '省 ¥3000+',
    features: [
      { ok: true, label: 'Pro 全部功能' },
      { ok: true, label: '永久有效 · 不再续费' },
      { ok: true, label: '所有未来新功能免费' },
      { ok: true, label: '激活码可换设备' },
      { ok: true, label: '专属升级邮件' },
      { ok: true, label: '心理：再也不为 ¥39 纠结' },
    ],
  },
]

function PricingBody({ isPro, onActivate, compact }: Props & { compact?: boolean }) {
  return (
    <div>
      {!compact && (
        <div className="text-center mb-12 sm:mb-16">
          <div className="chip text-ink-500 text-xs uppercase tracking-wider mb-4">
            定价
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-medium text-ink-900">
            一杯咖啡的钱
            <br />
            <span className="text-flame-500">省回一整年</span>
            的时间
          </h2>
          <p className="mt-6 text-ink-500 max-w-xl mx-auto">
            付款后 1 分钟内邮件收到激活码，输入即可解锁。
            <br />支持退款 · 不满意 7 天全额退。
          </p>
        </div>
      )}

      <div className={`grid lg:grid-cols-3 gap-4 ${compact ? '' : 'max-w-5xl mx-auto'}`}>
        {PLANS.map(p => (
          <div
            key={p.tier}
            className={`relative card p-6 sm:p-7 flex flex-col ${
              p.highlight ? 'ring-2 ring-flame-500 shadow-lift' : ''
            }`}
          >
            {p.badge && (
              <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-medium ${
                p.highlight ? 'bg-flame-500 text-cream-50' : 'bg-honey-500 text-ink-900'
              }`}>
                {p.badge}
              </div>
            )}
            <div className="font-display text-xl font-semibold text-ink-900">{p.name}</div>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-display text-4xl sm:text-5xl font-semibold text-ink-900">{p.price}</span>
              <span className="text-sm text-ink-500">{p.period}</span>
            </div>
            <ul className="mt-5 space-y-2.5 flex-1">
              {p.features.map((f, i) => (
                <li key={i} className={`flex items-start gap-2 text-sm ${f.ok ? 'text-ink-700' : 'text-ink-400 line-through'}`}>
                  {f.ok ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF6B35" strokeWidth="2.5" strokeLinecap="round" className="shrink-0 mt-0.5">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 mt-0.5">
                      <path d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                  <span>{f.label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {p.tier === 'free' ? (
                <div className="text-center text-sm text-ink-400 py-3">已可使用</div>
              ) : isPro ? (
                <div className="text-center text-sm text-ink-500 py-3 chip bg-cream-200/60 w-full justify-center">
                  你已经是 Pro
                </div>
              ) : (
                <button
                  onClick={onActivate}
                  className={`w-full py-3 ${p.highlight ? 'btn-primary' : 'btn-ghost'}`}
                >
                  {p.cta}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {!compact && (
        <div className="mt-10 text-center text-xs text-ink-400">
          支付方式：Stripe / 微信 / 支付宝 · 所有数据本地存储，不上传服务器
        </div>
      )}
    </div>
  )
}

export default function Pricing(props: Props) {
  return (
    <section className="bg-cream-200/30 border-y border-ink-900/5 py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <PricingBody {...props} />
      </div>
    </section>
  )
}

Pricing.Modal = function PricingModal({ onClose, ...rest }: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-ink-900/60 backdrop-blur-sm overflow-y-auto p-4 sm:p-8" onClick={onClose}>
      <div
        className="max-w-5xl mx-auto bg-cream-100 rounded-3xl shadow-2xl p-6 sm:p-10"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-6">
          <h3 className="font-display text-2xl sm:text-3xl font-semibold">选个适合你的方案</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-cream-200/60">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>
        <PricingBody {...rest} compact />
      </div>
    </div>
  )
}
