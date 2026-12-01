import { Router } from 'express'
import * as statsController from '../controllers/stats.controller'

export const statsRouter = Router()

statsRouter.get('/', statsController.get)
