import { env } from '../../config/env'
import { DemoProvider } from './demo.provider'
import { KeepaProvider } from './keepa.provider'
import { RainforestProvider } from './rainforest.provider'
import type { AmazonProvider } from './types'

function createProvider(): AmazonProvider {
  switch (env.AMAZON_PROVIDER) {
    case 'keepa':
      if (!env.KEEPA_API_KEY) {
        throw new Error('AMAZON_PROVIDER=keepa requiere KEEPA_API_KEY en backend/.env')
      }
      return new KeepaProvider(env.KEEPA_API_KEY)
    case 'rainforest':
      if (!env.RAINFOREST_API_KEY) {
        throw new Error(
          'AMAZON_PROVIDER=rainforest requiere RAINFOREST_API_KEY en backend/.env',
        )
      }
      return new RainforestProvider(env.RAINFOREST_API_KEY)
    default:
      return new DemoProvider()
  }
}

export const amazonProvider = createProvider()
export type { AmazonProvider, AmazonProductSnapshot } from './types'
