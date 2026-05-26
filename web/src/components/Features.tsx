const FEATURES = [
  {
    icon: '⚡',
    title: '30 秒搞定',
    desc: '粘贴链接，原画质视频直接下到本地。不用注册，不用安装。',
  },
  {
    icon: '🌐',
    title: '全平台覆盖',
    desc: 'YouTube、B 站、抖音、小红书、TikTok…\n基于 yt-dlp 引擎，支持 1000+ 个站点。',
  },
  {
    icon: '📱',
    title: '手机原生体验',
    desc: '专为移动浏览器优化，iPhone 安卓直接下载到相册。',
  },
  {
    icon: '✨',
    title: 'AI 总结一切',
    desc: '不想看 2 小时的视频？让 AI 帮你写 3 行精华。',
  },
  {
    icon: '🌍',
    title: '字幕翻译',
    desc: '英文播客、日文 Vlog、韩剧片段，一键翻成中文。',
  },
  {
    icon: '🎯',
    title: '4K · 无水印',
    desc: 'Pro 用户解锁 4K 原画与无水印下载，纯净如本人发布。',
  },
]

export default function Features() {
  return (
    <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
      <div className="text-center mb-12 sm:mb-16">
        <div className="chip text-ink-500 text-xs uppercase tracking-wider mb-4">
          为什么是 GetVid
        </div>
        <h2 className="font-display text-3xl sm:text-5xl font-medium text-ink-900 leading-tight">
          省下每一次<span className="text-flame-500">"复制粘贴"</span>
          <br />
          的浪费时间
        </h2>
        <p className="mt-6 text-ink-500 max-w-xl mx-auto">
          别的下载器：换站点要换工具、要看广告、有水印。
          GetVid 一个页面解决全部。
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURES.map((f, i) => (
          <article
            key={i}
            className="card p-6 sm:p-7 hover:shadow-lift hover:-translate-y-0.5 transition-all duration-300"
          >
            <div className="text-3xl mb-4">{f.icon}</div>
            <h3 className="font-display text-xl font-semibold mb-2 text-ink-900">{f.title}</h3>
            <p className="text-sm text-ink-500 leading-relaxed whitespace-pre-line">{f.desc}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
