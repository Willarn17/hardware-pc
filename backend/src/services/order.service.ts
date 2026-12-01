import type { OrderStatus } from '@prisma/client'
import { prisma } from '../lib/prisma'
import { AppError } from '../lib/errors'

export interface CreateOrderInput {
  customerName: string
  customerEmail: string
  note?: string
  items: { asin: string; quantity: number }[]
}

export async function createOrder(input: CreateOrderInput) {
  const quantities = new Map<string, number>()
  for (const item of input.items) {
    const asin = item.asin.trim().toUpperCase()
    const quantity = (quantities.get(asin) ?? 0) + item.quantity
    quantities.set(asin, Math.min(quantity, 99))
  }

  const asins = [...quantities.keys()]
  const products = await prisma.product.findMany({ where: { asin: { in: asins } } })
  const byAsin = new Map(products.map((product) => [product.asin, product]))

  const missing = asins.filter((asin) => !byAsin.has(asin))
  if (missing.length > 0) {
    throw new AppError(
      400,
      'PRODUCT_NOT_TRACKED',
      `Estos productos ya no están en el catálogo: ${missing.join(', ')}.`,
    )
  }

  const lines = asins.map((asin) => {
    const product = byAsin.get(asin)!
    if (product.priceCents === null) {
      throw new AppError(
        400,
        'PRODUCT_WITHOUT_PRICE',
        `"${product.title}" no tiene precio disponible en este momento.`,
      )
    }
    if (!product.inStock) {
      throw new AppError(
        400,
        'PRODUCT_OUT_OF_STOCK',
        `"${product.title}" está agotado; quítalo del pedido para continuar.`,
      )
    }

    const quantity = quantities.get(asin)!
    return {
      asin,
      title: product.title,
      imageUrl: product.imageUrl,
      unitPriceCents: product.priceCents,
      quantity,
      subtotalCents: product.priceCents * quantity,
    }
  })

  const totalCents = lines.reduce((sum, line) => sum + line.subtotalCents, 0)
  const note = input.note?.trim()

  return prisma.order.create({
    data: {
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      note: note ? note : null,
      totalCents,
      items: { create: lines },
    },
    include: { items: true },
  })
}

export async function listOrders({ page, pageSize }: { page: number; pageSize: number }) {
  const [items, total] = await prisma.$transaction([
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { items: true },
    }),
    prisma.order.count(),
  ])

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  }
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const order = await prisma.order.findUnique({ where: { id } })
  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Ese pedido no existe.')
  }

  return prisma.order.update({
    where: { id },
    data: { status },
    include: { items: true },
  })
}

export async function getOrderCounts() {
  const [total, pending] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: 'PENDING' } }),
  ])
  return { total, pending }
}
