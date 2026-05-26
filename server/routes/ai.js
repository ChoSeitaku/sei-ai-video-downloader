import { Router } from 'express'
import { fetchSubtitleText, resolveCookies } from '../lib/ytdlp.js'
import { summarize, translate } from '../lib/deepseek.js'
import { requirePro } from './license.js'

const router = Router()

async function getCookies(req) {
  const explicit = (req.body && req.body.cookies) || req.header('X-Cookies') || null
  const url = (req.body && req.body.url) || null
  return await resolveCookies(explicit, url)
}

router.post('/summarize', requirePro, async (req, res) => {
  const { url } = req.body || {}
  if (!url) return res.status(400).json({ error: 'url is required' })

  try {
    const sub = await fetchSubtitleText(url, null, await getCookies(req))
    if (!sub || !sub.text || sub.text.length < 20) {
      return res.status(422).json({ error: '这个视频没有可用字幕，无法做 AI 总结' })
    }
    const summary = await summarize(sub.text, sub.lang)
    res.json({ ok: true, summary, lang: sub.lang })
  } catch (err) {
    console.error('[summarize]', err?.message || err)
    res.status(500).json({ error: err.message || 'AI 总结失败' })
  }
})

router.post('/translate', requirePro, async (req, res) => {
  const { url, targetLang } = req.body || {}
  if (!url) return res.status(400).json({ error: 'url is required' })

  try {
    const sub = await fetchSubtitleText(url, null, await getCookies(req))
    if (!sub || !sub.text || sub.text.length < 20) {
      return res.status(422).json({ error: '这个视频没有可用字幕，无法翻译' })
    }
    const translated = await translate(sub.text, sub.lang, targetLang || 'zh')
    res.json({ ok: true, translated, sourceLang: sub.lang })
  } catch (err) {
    console.error('[translate]', err?.message || err)
    res.status(500).json({ error: err.message || '翻译失败' })
  }
})

export default router
