import { Router } from 'express'
import * as ordersController from '../controllers/order.controller'

export const ordersRouter = Router()

ordersRouter.get('/', ordersController.list)
ordersRouter.post('/', ordersController.create)
ordersRouter.patch('/:id/status', ordersController.updateStatus)
