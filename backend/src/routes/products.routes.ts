import { Router } from 'express'
import * as productsController from '../controllers/products.controller'

export const productsRouter = Router()

productsRouter.get('/', productsController.list)
productsRouter.post('/', productsController.add)
productsRouter.get('/:asin/history', productsController.history)
productsRouter.delete('/:asin', productsController.remove)
