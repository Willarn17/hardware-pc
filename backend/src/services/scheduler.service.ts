import cron, { type ScheduledTask } from 'node-cron'
import { env } from '../config/env'
import { logger } from '../lib/logger'
import { isSyncRunning, runSync } from './sync.service'

let task: ScheduledTask | null = null

export function startScheduler() {
  if (task) return

  if (!cron.validate(env.SYNC_CRON)) {
    logger.error(`Expresión cron inválida en SYNC_CRON: "${env.SYNC_CRON}"`)
    return
  }

  task = cron.schedule(env.SYNC_CRON, () => {
    if (isSyncRunning()) {
      logger.warn('Hay una sincronización en curso; se omite este ciclo.')
      return
    }

    runSync('cron')
      .then((summary) =>
        logger.info(
          `Sincronización automática: ${summary.productsUpdated}/${summary.productsChecked} actualizados`,
        ),
      )
      .catch((error) => logger.error('Sincronización automática falló:', error))
  })

  logger.info(`Scheduler activo con cron "${env.SYNC_CRON}"`)
}

export function stopScheduler() {
  task?.stop()
  task = null
}
