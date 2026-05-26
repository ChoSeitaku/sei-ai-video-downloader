import type { License } from '../lib/api'
import CookieSettings from './CookieSettings'

type Props = {
  license: License | null
  onLogout: () => void
}

export default function Footer({ license, onLogout }: Props) {
  return (
    <footer className="border-t border-ink-900/5 bg-cream-100">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-semibold">
                Get<span className="text-flame-500">Vid</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-ink-500">
              全网视频，一键带走。
              <br />
              你的口袋视频馆。
            </p>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-ink-400 mb-3">产品</div>
            <ul className="space-y-2 text-sm text-ink-700">
              <li><a href="#" className="hover:text-flame-500">支持的平台</a></li>
              <li><a href="#" className="hover:text-flame-500">下载教程</a></li>
              <li><a href="#" className="hover:text-flame-500">手机版指南</a></li>
            </ul>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-ink-400 mb-3">支持</div>
            <ul className="space-y-2 text-sm text-ink-700">
              <li><a href="mailto:hello@getvid.app" className="hover:text-flame-500">联系邮箱</a></li>
              <li><a href="#" className="hover:text-flame-500">常见问题</a></li>
              <li><a href="#" className="hover:text-flame-500">退款政策</a></li>
            </ul>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-ink-400 mb-3">条款</div>
            <ul className="space-y-2 text-sm text-ink-700">
              <li><a href="#" className="hover:text-flame-500">服务条款</a></li>
              <li><a href="#" className="hover:text-flame-500">隐私政策</a></li>
              <li className="text-ink-400">遵守平台版权规定，仅供个人合法使用</li>
            </ul>
            <div className="mt-4 pt-4 border-t border-ink-900/5">
              <CookieSettings />
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-ink-900/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink-400">
          <div>© 2026 GetVid · 基于开源的 yt-dlp 引擎构建</div>
          {license && (
            <div className="flex items-center gap-3">
              <span>
                已激活：<span className="text-honey-600 font-medium">{license.tier === 'lifetime' ? '终身版' : 'Pro 月卡'}</span>
                {license.email && <span className="ml-1">({license.email})</span>}
              </span>
              <button onClick={onLogout} className="underline hover:text-ink-700">注销</button>
            </div>
          )}
        </div>
      </div>
    </footer>
  )
}
