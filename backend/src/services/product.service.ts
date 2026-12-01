import type { Prisma } from '@prisma/client'
import { prisma } from '../lib/prisma'
import { AppError } from '../lib/errors'
import { amazonProvider } from '../providers/amazon'
import { extractAsin } from '../utils/asin'
import { toProductData } from './product.mapper'
import { getOrderCounts } from './order.service'
import { isSyncRunning } from './sync.service'
import { env } from '../config/env'

export interface ListProductsParams {
  search: string
  status: 'all' | 'in_stock' | 'out_of_stock'
  page: number
  pageSize: number
}

export async function listProducts({
  search,
  status,
  page,
  pageSize,
}: ListProductsParams) {
  const where: Prisma.ProductWhereInput = {}

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { brand: { contains: search, mode: 'insensitive' } },
      { asin: { contains: search.toUpperCase() } },
    ]
  }

  if (status !== 'all') {
    where.inStock = status === 'in_stock'
  }

  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      orderBy: [{ inStock: 'desc' }, { title: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ])

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  }
}

export async function addProduct(identifier: string) {
  const asin = extractAsin(identifier)
  if (!asin) {
    throw new AppError(
      400,
      'INVALID_IDENTIFIER',
      'Ingresa un ASIN de 10 caracteres o una URL de Amazon válida.',
    )
  }

  const existing = await prisma.product.findUnique({ where: { asin } })
  const [snapshot] = await amazonProvider.fetchProducts([asin])

  if (!snapshot) {
    throw new AppError(
      404,
      'PRODUCT_NOT_FOUND',
      `No se encontraron datos para el ASIN ${asin} en amazon.com.`,
    )
  }

  const data = toProductData(snapshot)
  const product = await prisma.product.upsert({
    where: { asin },
    update: data,
    create: { asin, ...data },
  })

  if (!existing) {
    await prisma.priceSnapshot.create({
      data: {
        productId: product.id,
        priceCents: snapshot.priceCents,
        inStock: snapshot.inStock,
      },
    })
  }

  return product
}

export async function removeProduct(rawAsin: string) {
  const asin = rawAsin.trim().toUpperCase()
  const result = await prisma.product.deleteMany({ where: { asin } })

  if (result.count === 0) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Ese producto no está siendo seguido.')
  }

  return { ok: true, asin }
}

export async function getProductHistory(rawAsin: string, limit: number) {
  const asin = rawAsin.trim().toUpperCase()
  const product = await prisma.product.findUnique({ where: { asin } })

  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Ese producto no está siendo seguido.')
  }

  const items = await prisma.priceSnapshot.findMany({
    where: { productId: product.id },
    orderBy: { capturedAt: 'desc' },
    take: limit,
  })

  return { asin, items: items.reverse() }
}

export async function getDashboardStats() {
  const [total, inStock, lastRun, orders] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { inStock: true } }),
    prisma.syncRun.findFirst({
      where: { status: 'success' },
      orderBy: { finishedAt: 'desc' },
    }),
    getOrderCounts(),
  ])

  return {
    total,
    inStock,
    outOfStock: total - inStock,
    lastSyncAt: lastRun?.finishedAt ?? null,
    provider: amazonProvider.name,
    syncCron: env.SYNC_CRON,
    syncing: isSyncRunning(),
    ordersTotal: orders.total,
    ordersPending: orders.pending,
  }
}
