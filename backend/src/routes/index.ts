import { Router } from 'express'
import { authRouter } from './auth.routes'
import { healthRouter } from './health.routes'
import { ordersRouter } from './orders.routes'
import { productsRouter } from './products.routes'
import { statsRouter } from './stats.routes'
import { syncRouter } from './sync.routes'

export const apiRouter = Router()

apiRouter.use('/health', healthRouter)
apiRouter.use('/auth', authRouter)
apiRouter.use('/products', productsRouter)
apiRouter.use('/orders', ordersRouter)
apiRouter.use('/stats', statsRouter)
apiRouter.use('/sync', syncRouter)
