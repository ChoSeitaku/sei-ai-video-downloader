import jwt from 'jsonwebtoken'

const SECRET = process.env.LICENSE_SECRET || 'getvid-dev-secret-do-not-use-in-prod'

export function signLicense({ tier, email, days }) {
  const now = Math.floor(Date.now() / 1000)
  const payload = {
    tier,
    email,
    iat: now,
  }
  if (tier === 'pro' && days) {
    payload.exp = now + days * 86400
  }
  return jwt.sign(payload, SECRET, { algorithm: 'HS256' })
}

export function verifyLicense(token) {
  if (!token || typeof token !== 'string') {
    throw new Error('激活码格式不正确')
  }
  try {
    const decoded = jwt.verify(token, SECRET, { algorithms: ['HS256'] })
    if (!decoded.tier || !['pro', 'lifetime'].includes(decoded.tier)) {
      throw new Error('激活码无效')
    }
    return {
      tier: decoded.tier,
      email: decoded.email || null,
      expiresAt: decoded.exp || null,
    }
  } catch (err) {
    if (err.name === 'TokenExpiredError') throw new Error('激活码已过期')
    if (err.name === 'JsonWebTokenError') throw new Error('激活码无效')
    throw err
  }
}
