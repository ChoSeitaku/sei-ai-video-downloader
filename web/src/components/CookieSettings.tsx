import { useState } from 'react'
import {
  getAllCookies,
  getDomainCookies,
  setDomainCookies,
  removeDomainCookies,
} from '../lib/api'

const PRESETS = [
  { domain: 'bilibili.com', label: 'Bilibili (B站)' },
  { domain: 'douyin.com', label: '抖音' },
  { domain: 'youtube.com', label: 'YouTube' },
  { domain: 'kuaishou.com', label: '快手' },
  { domain: 'xiaohongshu.com', label: '小红书' },
  { domain: 'weibo.com', label: '微博' },
]

export default function CookieSettings() {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [value, setValue] = useState('')
  const [customDomain, setCustomDomain] = useState('')
  const [showCustom, setShowCustom] = useState(false)
  const [saved, setSaved] = useState(false)

  const store = getAllCookies()
  const configured = Object.keys(store).length

  const startEdit = (domain: string) => {
    setEditing(domain)
    setValue(getDomainCookies(domain))
    setShowCustom(false)
  }

  const save = () => {
    const domain = editing
    if (!domain) return
    setDomainCookies(domain, value)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const remove = () => {
    if (!editing) return
    removeDomainCookies(editing)
    setEditing(null)
    setValue('')
  }

  const addCustom = () => {
    const domain = customDomain.trim().replace(/^www\./, '').replace(/\/+$/, '').split('/')[0]
    if (!domain.includes('.')) return
    setEditing(domain)
    setValue('')
    setShowCustom(false)
    setCustomDomain('')
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="text-xs text-ink-400 hover:text-ink-700 underline underline-offset-2 transition-colors"
      >
        {configured > 0
          ? `已配置 ${configured} 个站点 · 点击管理`
          : 'Cookie 设置（抖音/B站/快手等需要）'}
      </button>
    )
  }

  return (
    <div className="mt-3 max-w-md">
      {/* Instructions */}
      <div className="text-xs text-ink-500 mb-3">
        <p className="mb-1 font-medium">如何获取 Cookie：</p>
        <ol className="list-decimal list-inside space-y-0.5 text-ink-400">
          <li>浏览器登录目标网站</li>
          <li>F12 → Application → Cookies → 选对应域名</li>
          <li>复制任一 cookie 值或请求头里的完整 Cookie 字符串</li>
          <li>支持 <code className="text-[10px] bg-cream-200/60 px-1 rounded">key1=val1; key2=val2</code> 格式，自动识别转换</li>
        </ol>
      </div>

      {/* Preset site list */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {PRESETS.map(p => {
          const has = p.domain in store
          return (
            <button
              key={p.domain}
              onClick={() => startEdit(p.domain)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                editing === p.domain
                  ? 'bg-ink-900 text-cream-50 border-ink-900'
                  : has
                    ? 'bg-cream-200/60 border-ink-900/20 text-ink-700 hover:border-ink-900/40'
                    : 'border-ink-900/10 text-ink-400 hover:border-ink-900/30 hover:text-ink-600'
              }`}
            >
              {p.label}
              {has && <span className="ml-1 text-[9px] opacity-60">已配</span>}
            </button>
          )
        })}
        <button
          onClick={() => { setShowCustom(!showCustom); setEditing(null) }}
          className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
            showCustom
              ? 'bg-ink-900 text-cream-50 border-ink-900'
              : 'border-ink-900/10 text-ink-400 hover:border-ink-900/30 hover:text-ink-600'
          }`}
        >
          + 自定义
        </button>
      </div>

      {/* Custom domain input */}
      {showCustom && (
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={customDomain}
            onChange={e => setCustomDomain(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addCustom()}
            placeholder="输入域名，如 instagram.com"
            className="flex-1 text-xs px-3 py-1.5 bg-cream-200/40 border border-ink-900/10 rounded-lg outline-none focus:border-flame-500/50"
          />
          <button onClick={addCustom} className="btn-primary text-xs px-3 py-1.5">添加</button>
        </div>
      )}

      {/* Editor panel */}
      {editing && (
        <div className="p-3 bg-cream-200/40 rounded-xl border border-ink-900/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-ink-700">
              {editing}
              {editing in store && <span className="ml-1 text-flame-500 text-[10px]">已保存</span>}
            </span>
            <button
              onClick={remove}
              className="text-[10px] text-ink-400 hover:text-flame-500 transition-colors"
            >
              删除此站点
            </button>
          </div>
          <textarea
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder={`粘贴 ${editing} 的 Cookie...\n如: SESSDATA=xxx; bili_jct=xxx`}
            rows={3}
            className="w-full font-mono text-[10px] px-3 py-2 bg-cream-50 border border-ink-900/10 rounded-lg outline-none focus:border-flame-500/50 resize-none"
          />
          <div className="flex gap-2 mt-2">
            <button onClick={save} className="btn-primary text-xs px-4 py-1.5">
              {saved ? '已保存' : '保存'}
            </button>
            <button onClick={() => { setEditing(null); setValue('') }} className="btn-ghost text-xs px-3 py-1.5">
              取消
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => { setOpen(false); setEditing(null); setShowCustom(false) }}
        className="btn-ghost text-xs px-3 py-1.5 mt-3"
      >
        收起
      </button>
    </div>
  )
}
