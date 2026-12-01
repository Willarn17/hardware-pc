import { env } from '../config/env'
import { AppError } from '../lib/errors'
import { logger } from '../lib/logger'
import { prisma } from '../lib/prisma'
import { amazonProvider } from '../providers/amazon'
import { toProductData } from './product.mapper'

export type SyncTrigger = 'manual' | 'cron' | 'startup'

export interface SyncSummary {
  runId: string
  provider: string
  productsChecked: number
  productsUpdated: number
  durationMs: number
}

let activeSync: Promise<SyncSummary> | null = null

export function isSyncRunning(): boolean {
  return activeSync !== null
}

export function runSync(trigger: SyncTrigger): Promise<SyncSummary> {
  if (activeSync) {
    return Promise.reject(
      new AppError(409, 'SYNC_IN_PROGRESS', 'Ya hay una sincronización en curso.'),
    )
  }

  activeSync = executeSync(trigger).finally(() => {
    activeSync = null
  })

  return activeSync
}

async function executeSync(trigger: SyncTrigger): Promise<SyncSummary> {
  const startedAt = Date.now()
  const run = await prisma.syncRun.create({
    data: { provider: amazonProvider.name, status: 'running' },
  })

  try {
    const tracked = await prisma.product.findMany({
      select: { id: true, asin: true, priceCents: true, inStock: true },
    })

    let productsUpdated = 0

    if (tracked.length > 0) {
      const snapshots = await amazonProvider.fetchProducts(tracked.map((p) => p.asin))
      const byAsin = new Map(tracked.map((p) => [p.asin, p]))

      for (const snapshot of snapshots) {
        const existing = byAsin.get(snapshot.asin)
        const changed =
          !existing ||
          existing.priceCents !== snapshot.priceCents ||
          existing.inStock !== snapshot.inStock
        const data = toProductData(snapshot)

        const product = await prisma.product.upsert({
          where: { asin: snapshot.asin },
          update: data,
          create: { asin: snapshot.asin, ...data },
        })

        if (changed) {
          productsUpdated += 1
          await prisma.priceSnapshot.create({
            data: {
              productId: product.id,
              priceCents: snapshot.priceCents,
              inStock: snapshot.inStock,
            },
          })
        }
      }
    }

    const durationMs = Date.now() - startedAt
    await prisma.syncRun.update({
      where: { id: run.id },
      data: {
        status: 'success',
        productsChecked: tracked.length,
        productsUpdated,
        finishedAt: new Date(),
      },
    })

    logger.info(
      `Sync (${trigger}) OK: ${productsUpdated}/${tracked.length} productos actualizados en ${durationMs} ms`,
    )

    return {
      runId: run.id,
      provider: amazonProvider.name,
      productsChecked: tracked.length,
      productsUpdated,
      durationMs,
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido'

    await prisma.syncRun
      .update({
        where: { id: run.id },
        data: {
          status: 'failed',
          errorMessage: message.slice(0, 500),
          finishedAt: new Date(),
        },
      })
      .catch(() => undefined)

    logger.error(`Sync (${trigger}) falló:`, message)

    if (error instanceof AppError) throw error
    throw new AppError(502, 'SYNC_FAILED', 'La sincronización falló. Revisa los logs del backend.')
  }
}

export async function getSyncStatus() {
  const [lastRun, lastSuccess] = await Promise.all([
    prisma.syncRun.findFirst({ orderBy: { startedAt: 'desc' } }),
    prisma.syncRun.findFirst({
      where: { status: 'success' },
      orderBy: { finishedAt: 'desc' },
    }),
  ])

  return {
    running: isSyncRunning(),
    provider: amazonProvider.name,
    syncCron: env.SYNC_CRON,
    lastRun,
    lastSuccessAt: lastSuccess?.finishedAt ?? null,
  }
}
