import { mapWithConcurrency } from '../../utils/array'
import { logger } from '../../lib/logger'
import { fetchJson } from './http'
import type { AmazonProductSnapshot, AmazonProvider } from './types'

interface RainforestProductResponse {
  product?: {
    title?: string
    brand?: string
    link?: string
    rating?: number
    ratings_total?: number
    main_image?: { link?: string }
    categories?: Array<{ name?: string }>
    availability?: { raw?: string; type?: string }
    buybox_winner?: {
      price?: { value?: number }
      rrp?: { value?: number }
      list_price?: { value?: number }
      is_prime?: boolean
      fulfillment?: { is_prime?: boolean }
    }
  }
}

const toCents = (value?: number | null): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.round(value * 100)
    : null

/**
 * Adaptador para Rainforest API (https://www.rainforestapi.com/).
 * Hace una petición por ASIN con concurrencia limitada para respetar el
 * rate limit del plan; los ASINs que fallan se omiten y se registran.
 */
export class RainforestProvider implements AmazonProvider {
  readonly name = 'rainforest'

  constructor(private readonly apiKey: string) {}

  async fetchProducts(asins: string[]): Promise<AmazonProductSnapshot[]> {
    const results = await mapWithConcurrency(asins, 3, async (asin) => {
      try {
        return await this.fetchOne(asin)
      } catch (error) {
        logger.warn(
          `Rainforest: no se pudo obtener ${asin}:`,
          error instanceof Error ? error.message : error,
        )
        return null
      }
    })

    return results.filter(
      (snapshot): snapshot is AmazonProductSnapshot => snapshot !== null,
    )
  }

  private async fetchOne(asin: string): Promise<AmazonProductSnapshot | null> {
    const url = new URL('https://api.rainforestapi.com/request')
    url.searchParams.set('api_key', this.apiKey)
    url.searchParams.set('type', 'product')
    url.searchParams.set('amazon_domain', 'amazon.com')
    url.searchParams.set('asin', asin)

    const data = await fetchJson<RainforestProductResponse>(url.toString())
    const product = data.product
    if (!product) return null

    const offer = product.buybox_winner
    const availability = product.availability
    const priceCents = toCents(offer?.price?.value)
    const listPriceCents = toCents(offer?.rrp?.value ?? offer?.list_price?.value)

    return {
      asin,
      title: product.title ?? `Producto ${asin}`,
      brand: product.brand ?? null,
      imageUrl: product.main_image?.link ?? null,
      amazonUrl: product.link ?? `https://www.amazon.com/dp/${asin}`,
      category: product.categories?.[0]?.name ?? null,
      currency: 'USD',
      priceCents,
      listPriceCents,
      rating: product.rating ?? null,
      reviewCount: product.ratings_total ?? null,
      inStock:
        availability?.type === 'in_stock' || /in stock/i.test(availability?.raw ?? ''),
      isPrime: Boolean(offer?.fulfillment?.is_prime ?? offer?.is_prime),
    }
  }
}
