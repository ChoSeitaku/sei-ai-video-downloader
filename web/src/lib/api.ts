export type Format = {
  id: string
  ext: string
  height: number
  width: number
  fps: number
  vcodec: string
  acodec: string
  filesize: number | null
  tbr: number
  hasAudio: boolean
  codec: string
  label: string
}

export type AudioFormat = {
  id: string
  ext: string
  abr: number
  acodec: string
  filesize: number | null
  label: string
}

export type VideoInfo = {
  id: string
  title: string
  description?: string
  thumbnail: string
  duration: number
  uploader?: string
  uploaderUrl?: string
  extractor: string
  webpageUrl: string
  viewCount?: number
  uploadDate?: string
  isLive?: boolean
  subtitles: string[]
  autoSubtitles: string[]
  formats: Format[]
  audioFormats: AudioFormat[]
  maxHeight: number
}

export type License = {
  tier: 'free' | 'pro' | 'lifetime'
  email?: string
  expiresAt?: number
  raw?: string
}

const API_BASE = import.meta.env.VITE_API_BASE || ''
const COOKIE_KEY = 'getvid_cookies_v1'

// --- Multi-domain cookie storage ---

export type CookieStore = Record<string, string>

export function getAllCookies(): CookieStore {
  try {
    const raw = localStorage.getItem(COOKIE_KEY)
    if (!raw) return {}
    // v2 format: JSON { "bilibili.com": "...", "douyin.com": "..." }
    if (raw.startsWith('{')) return JSON.parse(raw)
    // v1 format: plain string — migrate to new format
    const v1 = raw.trim()
    if (!v1) return {}
    const store: CookieStore = {}
    const domain = guessCookieDomain(v1)
    if (domain) store[domain] = v1
    localStorage.setItem(COOKIE_KEY, JSON.stringify(store))
    return store
  } catch { return {} }
}

function saveAllCookies(store: CookieStore) {
  if (Object.keys(store).length === 0) {
    localStorage.removeItem(COOKIE_KEY)
  } else {
    localStorage.setItem(COOKIE_KEY, JSON.stringify(store))
  }
}

function guessCookieDomain(str: string): string | null {
  const m = str.match(/Domain=\.?([^;\s]+)/i)
  if (m) return m[1].replace(/^\./, '')
  if (/bilibili|bili_jct|SESSDATA|DedeUserID/i.test(str)) return 'bilibili.com'
  if (/douyin|ttwid|passport_csrf/i.test(str)) return 'douyin.com'
  if (/youtube|LOGIN_INFO|SAPISID/i.test(str)) return 'youtube.com'
  if (/kuaishou|did=web/i.test(str)) return 'kuaishou.com'
  return null
}

export function extractDomain(url: string): string {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, '')
    return hostname
  } catch { return '' }
}

export function getCookiesForUrl(url: string): string {
  const domain = extractDomain(url)
  if (!domain) return ''
  const store = getAllCookies()
  // Try exact match first, then parent domain
  const parts = domain.split('.')
  for (let i = 0; i < parts.length - 1; i++) {
    const d = parts.slice(i).join('.')
    if (store[d]) return store[d]
  }
  return ''
}

export function getDomainCookies(domain: string): string {
  return getAllCookies()[domain] || ''
}

export function setDomainCookies(domain: string, cookies: string) {
  const store = getAllCookies()
  if (cookies.trim()) {
    store[domain] = cookies.trim()
  } else {
    delete store[domain]
  }
  saveAllCookies(store)
}

export function removeDomainCookies(domain: string) {
  const store = getAllCookies()
  delete store[domain]
  saveAllCookies(store)
}

// Legacy accessors — used by CookieSettings for backwards compat display
export function getCookies(): string {
  const store = getAllCookies()
  return Object.values(store).join('; ')
}

export function setCookies(c: string) {
  // Kept for backwards compat — prefer setDomainCookies
  if (!c.trim()) {
    localStorage.removeItem(COOKIE_KEY)
    return
  }
  const domain = guessCookieDomain(c) || 'bilibili.com'
  setDomainCookies(domain, c)
}

// --- API helpers ---

function bodyWithCookies(obj: Record<string, unknown>, url?: string) {
  const cookies = url ? getCookiesForUrl(url) : ''
  if (cookies) return { ...obj, cookies }
  return obj
}

export async function parseUrl(url: string): Promise<{ info: VideoInfo; normalizedUrl?: string }> {
  const res = await fetch(`${API_BASE}/api/parse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bodyWithCookies({ url }, url)),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || '解析失败')
  return { info: data.info, normalizedUrl: data.normalizedUrl }
}

export function downloadUrl(url: string, title: string, format?: string, audio = false, audioFormat?: string): string {
  const params = new URLSearchParams({ url, title })
  if (format) params.set('format', format)
  if (audio) params.set('audio', '1')
  if (audioFormat) params.set('aformat', audioFormat)
  const cookies = getCookiesForUrl(url)
  if (cookies) params.set('cookies', cookies)
  return `${API_BASE}/api/download?${params.toString()}`
}

export async function verifyLicense(code: string): Promise<License> {
  const res = await fetch(`${API_BASE}/api/license/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || '激活码无效')
  return { ...data, raw: code }
}

export async function aiSummarize(url: string, licenseCode: string): Promise<{ summary: string; lang: string }> {
  const res = await fetch(`${API_BASE}/api/ai/summarize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-License': licenseCode },
    body: JSON.stringify(bodyWithCookies({ url }, url)),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'AI 总结失败')
  return data
}

export async function aiTranslate(
  url: string,
  targetLang: string,
  licenseCode: string,
): Promise<{ translated: string; sourceLang: string }> {
  const res = await fetch(`${API_BASE}/api/ai/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-License': licenseCode },
    body: JSON.stringify(bodyWithCookies({ url, targetLang }, url)),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || '翻译失败')
  return data
}

export function formatDuration(s: number) {
  if (!s || !isFinite(s)) return '--:--'
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  if (h) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  return `${m}:${String(sec).padStart(2, '0')}`
}

export function formatSize(b: number | null) {
  if (!b) return ''
  const mb = b / 1024 / 1024
  if (mb < 1) return (b / 1024).toFixed(0) + ' KB'
  if (mb < 1024) return mb.toFixed(1) + ' MB'
  return (mb / 1024).toFixed(2) + ' GB'
}

export function formatViews(n?: number) {
  if (!n) return ''
  if (n >= 1e8) return (n / 1e8).toFixed(1) + ' 亿'
  if (n >= 1e4) return (n / 1e4).toFixed(1) + ' 万'
  return n.toLocaleString()
}
