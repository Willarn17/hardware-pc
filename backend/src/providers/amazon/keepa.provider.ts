import { chunk } from '../../utils/array'
import { fetchJson } from './http'
import type { AmazonProductSnapshot, AmazonProvider } from './types'

interface KeepaProduct {
  asin?: string
  title?: string
  brand?: string
  productGroup?: string
  categoryTree?: Array<{ name?: string }>
  imagesCSV?: string
  stats?: { current?: number[] }
}

interface KeepaResponse {
  products?: KeepaProduct[]
}

const cents = (value?: number | null): number | null =>
  typeof value === 'number' && value >= 0 ? value : null

/**
 * Adaptador para Keepa (https://keepa.com/#!api).
 * domain=1 corresponde a amazon.com. Keepa expresa precios en centavos y -1
 * significa "sin dato". El mapeo de rating/reseñas depende del plan contratado.
 */
export class KeepaProvider implements AmazonProvider {
  readonly name = 'keepa'

  constructor(private readonly apiKey: string) {}

  async fetchProducts(asins: string[]): Promise<AmazonProductSnapshot[]> {
    const snapshots: AmazonProductSnapshot[] = []

    for (const group of chunk(asins, 100)) {
      const url = new URL('https://api.keepa.com/product')
      url.searchParams.set('key', this.apiKey)
      url.searchParams.set('domain', '1')
      url.searchParams.set('asin', group.join(','))
      url.searchParams.set('stats', '90')

      const data = await fetchJson<KeepaResponse>(url.toString())

      for (const product of data.products ?? []) {
        if (!product.asin) continue
        const current = product.stats?.current ?? []
        const priceCents = cents(current[0]) ?? cents(current[1])
        const listPriceCents = cents(current[4])
        const imageFile = product.imagesCSV?.split(',')[0]

        snapshots.push({
          asin: product.asin,
          title: product.title ?? `Producto ${product.asin}`,
          brand: product.brand ?? null,
          imageUrl: imageFile
            ? `https://m.media-amazon.com/images/I/${imageFile}`
            : null,
          amazonUrl: `https://www.amazon.com/dp/${product.asin}`,
          category: product.categoryTree?.[0]?.name ?? product.productGroup ?? null,
          currency: 'USD',
          priceCents,
          listPriceCents: listPriceCents !== priceCents ? listPriceCents : null,
          rating: null,
          reviewCount: null,
          inStock: priceCents !== null,
          isPrime: false,
        })
      }
    }

    return snapshots
  }
}
