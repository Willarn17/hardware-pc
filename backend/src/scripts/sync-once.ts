import { logger } from '../lib/logger'
import { prisma } from '../lib/prisma'
import { runSync } from '../services/sync.service'

runSync('manual')
  .then((summary) => {
    logger.info('Sincronización manual completada:', summary)
  })
  .catch((error) => {
    logger.error('Sincronización manual falló:', error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
