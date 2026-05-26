import { Router } from 'express'
import { fetchInfo, spawnDownloadStream, resolveCookies } from '../lib/ytdlp.js'

const router = Router()

const URL_RE = /^https?:\/\/[^\s<>"']+$/i

/**
 * Normalize known URL patterns into direct video URLs that yt-dlp supports.
 */
function normalizeUrl(url) {
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\./, '')

    // Douyin: /search/...?modal_id=XXXX  or  /user/...?modal_id=XXXX  → /video/XXXX
    if (host === 'douyin.com') {
      const modalId = u.searchParams.get('modal_id')
      if (modalId && /^\d+$/.test(modalId)) {
        return `https://www.douyin.com/video/${modalId}`
      }
    }

    // YouTube: /shorts/XXXX → /watch?v=XXXX
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const m = u.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]+)/)
      if (m) return `https://www.youtube.com/watch?v=${m[1]}`
    }
  } catch { /* invalid URL, return as-is */ }
  return url
}

async function getCookies(req) {
  const explicit = (req.body && req.body.cookies) || (req.query && req.query.cookies) || req.header('X-Cookies') || null
  const url = (req.body && req.body.url) || (req.query && req.query.url) || null
  return await resolveCookies(explicit, url)
}

router.post('/parse', async (req, res) => {
  let { url } = req.body || {}
  if (typeof url !== 'string' || !URL_RE.test(url)) {
    return res.status(400).json({ error: '请输入有效的视频链接' })
  }
  url = normalizeUrl(url)
  try {
    const info = await fetchInfo(url, await getCookies(req))
    res.json({ ok: true, info, normalizedUrl: url !== req.body.url ? url : undefined })
  } catch (err) {
    console.error('[parse]', err?.stderr || err?.message || err)
    res.status(422).json({ error: parseYtError(err) })
  }
})

router.get('/download', async (req, res) => {
  let { url, format, audio, aformat, title } = req.query
  if (typeof url !== 'string' || !URL_RE.test(url)) {
    return res.status(400).send('Invalid url')
  }
  url = normalizeUrl(url)

  const audioOnly = audio === '1' || audio === 'true' || format === 'audio'
  const audioFormatId = typeof aformat === 'string' ? aformat : null
  const cookies = await getCookies(req)

  const safeTitle = (typeof title === 'string' && title || 'video').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 80)
  const ext = audioOnly ? 'm4a' : 'mp4'
  const filename = `${safeTitle}.${ext}`

  const subprocess = spawnDownloadStream(
    url,
    typeof format === 'string' && !audioOnly ? format : null,
    audioOnly,
    cookies,
    audioFormatId,
  )

  let aborted = false
  req.on('close', () => {
    aborted = true
    try { subprocess.kill('SIGTERM') } catch {}
  })

  subprocess.stderr?.on('data', chunk => process.stderr.write(`[yt-dlp] ${chunk}`))

  res.setHeader('Content-Type', audioOnly ? 'audio/mp4' : 'video/mp4')
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`)
  res.setHeader('Cache-Control', 'no-store')

  subprocess.stdout.pipe(res)
  subprocess.stdout.on('error', () => { if (!res.headersSent) res.status(500).end() })

  try {
    await subprocess
  } catch (err) {
    if (aborted) return
    console.error('[download] yt-dlp failed', err?.stderr || err)
    if (!res.headersSent) res.status(500).send(parseYtError(err))
  }
})

function parseYtError(err) {
  const text = (err?.stderr || err?.message || '').toString()
  if (/Unsupported URL/i.test(text)) return '暂不支持这个站点'
  if (/Fresh cookies.*needed/i.test(text)) return '此站点需要浏览器 Cookie 才能解析。请在页面底部设置 Cookie，或先关闭 Edge 浏览器后重试（让系统自动提取）'
  if (/Could not copy.*cookie database/i.test(text)) return '无法读取浏览器 Cookie：Edge 浏览器正在运行。请关闭 Edge 后重试，或手动在页面底部粘贴 Cookie'
  if (/Private video|members-only|sign in/i.test(text)) return '这个视频需要登录或会员权限'
  if (/Video unavailable/i.test(text)) return '视频已被移除或不可用'
  if (/HTTP Error 4\d\d/i.test(text)) return '链接无效或视频已下架'
  if (/network|timed? out|ECONN|Connection aborted/i.test(text)) return '网络超时，请检查连接（YouTube 等海外站点需代理）'
  return '解析失败，请确认链接是否正确'
}

export default router
