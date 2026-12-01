import { app } from './app'
import { env } from './config/env'
import { logger } from './lib/logger'
import { prisma } from './lib/prisma'
import { amazonProvider } from './providers/amazon'
import { startScheduler, stopScheduler } from './services/scheduler.service'
import { runSync } from './services/sync.service'

async function main() {
  await prisma.$connect()

  const server = app.listen(env.PORT, () => {
    logger.info(`API HARDWARE PC en http://localhost:${env.PORT}`)
    logger.info(`Fuente de datos Amazon: ${amazonProvider.name}`)
    startScheduler()

    if (env.SYNC_ON_START) {
      runSync('startup').catch((error) =>
        logger.error(
          'La sincronización inicial falló:',
          error instanceof Error ? error.message : error,
        ),
      )
    }
  })

  const shutdown = async (signal: string) => {
    logger.info(`Recibido ${signal}; cerrando servidor...`)
    stopScheduler()
    server.close()
    await prisma.$disconnect()
    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))
}

main().catch((error) => {
  logger.error(
    'No se pudo arrancar la API. Verifica que PostgreSQL esté corriendo (npm run db:up) y DATABASE_URL.',
  )
  logger.error(error)
  process.exit(1)
})
