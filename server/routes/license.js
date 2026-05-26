import { Router } from 'express'
import { verifyLicense } from '../lib/license.js'

const router = Router()

router.post('/verify', (req, res) => {
  const { code } = req.body || {}
  try {
    const result = verifyLicense(code)
    res.json({ ok: true, ...result })
  } catch (err) {
    res.status(400).json({ error: err.message || '激活码无效' })
  }
})

export function requirePro(req, res, next) {
  const token = req.header('X-License') || (req.body && req.body.license)
  try {
    const lic = verifyLicense(token)
    req.license = lic
    next()
  } catch (err) {
    res.status(402).json({ error: err.message || '此功能需要 Pro 激活码', needsPro: true })
  }
}

export default router
