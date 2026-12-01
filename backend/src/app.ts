import fs from 'node:fs'
import path from 'node:path'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env'
import { errorHandler, notFoundHandler } from './middleware/http'
import { apiRouter } from './routes'

export const app = express()

app.disable('x-powered-by')
// La SPA carga imágenes de Amazon/picsum; el CSP por defecto de helmet las bloquearía.
app.use(helmet({ contentSecurityPolicy: false }))
app.use(cors({ origin: env.CORS_ORIGINS }))
app.use(express.json({ limit: '100kb' }))

app.use('/api', apiRouter)

const clientDist = path.resolve(__dirname, '../../frontend/dist')
if (env.NODE_ENV === 'production' && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next()
      return
    }
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

app.use(notFoundHandler)
app.use(errorHandler)
