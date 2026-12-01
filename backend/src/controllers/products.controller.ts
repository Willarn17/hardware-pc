import { asyncHandler, parseOrThrow } from '../middleware/http'
import * as productService from '../services/product.service'
import { addProductBody, historyQuery, listProductsQuery } from '../validators/schemas'

export const list = asyncHandler(async (req, res) => {
  const query = parseOrThrow(listProductsQuery, req.query)
  res.json(await productService.listProducts(query))
})

export const add = asyncHandler(async (req, res) => {
  const { identifier } = parseOrThrow(addProductBody, req.body)
  const product = await productService.addProduct(identifier)
  res.status(201).json(product)
})

export const remove = asyncHandler(async (req, res) => {
  res.json(await productService.removeProduct(req.params.asin))
})

export const history = asyncHandler(async (req, res) => {
  const { limit } = parseOrThrow(historyQuery, req.query)
  res.json(await productService.getProductHistory(req.params.asin, limit))
})
