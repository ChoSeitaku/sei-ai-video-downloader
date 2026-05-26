import express from 'express'
import cors from 'cors'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import downloadRouter from './routes/download.js'
import aiRouter from './routes/ai.js'
import licenseRouter from './routes/license.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 3001
const app = express()

app.use(cors())
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, name: 'GetVid', version: '0.1.0' })
})

app.use('/api', downloadRouter)
app.use('/api/ai', aiRouter)
app.use('/api/license', licenseRouter)

const webDist = path.resolve(__dirname, '..', 'web', 'dist')
app.use(express.static(webDist))
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next()
  res.sendFile(path.join(webDist, 'index.html'), err => {
    if (err) res.status(404).send('Frontend not built. Run `npm run build`.')
  })
})

app.use((err, _req, res, _next) => {
  console.error('[server error]', err)
  res.status(err.status || 500).json({ error: err.message || 'Internal error' })
})

app.listen(PORT, () => {
  console.log(`\n  GetVid server  →  http://localhost:${PORT}\n`)
})
