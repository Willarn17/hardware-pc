import { asyncHandler, parseOrThrow } from '../middleware/http'
import * as orderService from '../services/order.service'
import {
  createOrderBody,
  listOrdersQuery,
  updateOrderStatusBody,
} from '../validators/schemas'

export const create = asyncHandler(async (req, res) => {
  const payload = parseOrThrow(createOrderBody, req.body)
  const order = await orderService.createOrder(payload)
  res.status(201).json(order)
})

export const list = asyncHandler(async (req, res) => {
  const query = parseOrThrow(listOrdersQuery, req.query)
  res.json(await orderService.listOrders(query))
})

export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = parseOrThrow(updateOrderStatusBody, req.body)
  res.json(await orderService.updateOrderStatus(req.params.id, status))
})
