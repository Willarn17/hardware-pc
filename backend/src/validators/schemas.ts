import { z } from 'zod'

export const listProductsQuery = z.object({
  search: z.string().trim().max(120).optional().default(''),
  status: z.enum(['all', 'in_stock', 'out_of_stock']).optional().default('all'),
  category: z.string().trim().max(80).optional().default(''),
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

export const createOrderBody = z.object({
  customerName: z.string().trim().min(2, 'Ingresa tu nombre').max(120),
  customerEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email('Ingresa un correo electrónico válido')
    .max(200),
  note: z.string().trim().max(500).optional(),
  items: z
    .array(
      z.object({
        asin: z.string().trim().min(1).max(20),
        quantity: z.coerce.number().int().min(1).max(99),
      }),
    )
    .min(1, 'El pedido necesita al menos un producto')
    .max(50),
})

export const listOrdersQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
})

export const updateOrderStatusBody = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'SHIPPED', 'CANCELLED']),
})
