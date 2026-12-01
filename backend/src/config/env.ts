import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL es obligatoria'),
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  AMAZON_PROVIDER: z.enum(['demo', 'keepa', 'rainforest']).default('demo'),
  KEEPA_API_KEY: z.string().optional(),
  RAINFOREST_API_KEY: z.string().optional(),
  SYNC_CRON: z.string().default('*/5 * * * *'),
  SYNC_ON_START: z.enum(['true', 'false']).default('true'),
  JWT_SECRET: z.string().min(16).default('dev-only-secret-change-me-123456'),
  AUTH_EXPOSE_RESET_TOKEN: z.enum(['true', 'false']).default('true'),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('Variables de entorno inválidas:')
  console.error(parsed.error.flatten().fieldErrors)
  process.exit(1)
}

export const env = {
  ...parsed.data,
  SYNC_ON_START: parsed.data.SYNC_ON_START === 'true',
  AUTH_EXPOSE_RESET_TOKEN: parsed.data.AUTH_EXPOSE_RESET_TOKEN === 'true',
  CORS_ORIGINS: parsed.data.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
}
