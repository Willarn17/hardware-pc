import { Router } from 'express'
import { healthRouter } from './health.routes'
import { productsRouter } from './products.routes'
import { statsRouter } from './stats.routes'
import { syncRouter } from './sync.routes'

export const apiRouter = Router()

apiRouter.use('/health', healthRouter)
apiRouter.use('/products', productsRouter)
apiRouter.use('/stats', statsRouter)
apiRouter.use('/sync', syncRouter)
