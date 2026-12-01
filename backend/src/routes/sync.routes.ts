import { Router } from 'express'
import * as syncController from '../controllers/sync.controller'

export const syncRouter = Router()

syncRouter.post('/run', syncController.run)
syncRouter.get('/status', syncController.status)
