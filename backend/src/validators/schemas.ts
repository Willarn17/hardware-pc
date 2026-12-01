import { z } from 'zod'

export const listProductsQuery = z.object({
  search: z.string().trim().max(120).optional().default(''),
  status: z.enum(['all', 'in_stock', 'out_of_stock']).optional().default('all'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(60).default(24),
})

export const addProductBody = z.object({
  identifier: z.string().trim().min(1, 'Ingresa un ASIN o una URL de Amazon').max(500),
})

export const historyQuery = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(60),
})

export const asinParam = z.object({
  asin: z.string().trim().min(1).max(20),
})
