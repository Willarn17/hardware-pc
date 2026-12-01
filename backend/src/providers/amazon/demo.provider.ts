import { sleep } from '../../utils/time'
import { hashString } from '../../utils/hash'
import { CATALOG, CATALOG_BY_ASIN } from './catalog'
import type { AmazonProductSnapshot, AmazonProvider } from './types'

const VARIANTS = ['Charcoal', 'Blanco', 'Azul marino', 'Gris espacial']

const toMoney = (cents: number) => Math.max(99, Math.round(cents / 100) * 100 - 1)

/**
 * Genera datos realistas y deterministas por ASIN, con precio y stock que
 * evolucionan con el tiempo. Los ASINs del catálogo devuelven su producto
 * exacto; cualquier otro ASIN recibe un producto determinista del catálogo.
 */
export class DemoProvider implements AmazonProvider {
  readonly name = 'demo'

  async fetchProducts(asins: string[]): Promise<AmazonProductSnapshot[]> {
    await sleep(120)
    return asins.map((asin) => this.buildSnapshot(asin))
  }

  private buildSnapshot(asin: string): AmazonProductSnapshot {
    const seed = hashString(asin)
    const item = CATALOG_BY_ASIN.get(asin)
    const template = item ?? CATALOG[seed % CATALOG.length]
    const hours = Date.now() / 3_600_000
    const wave = Math.sin(hours / 5 + ((seed % 631) / 631) * Math.PI * 2)
    const priceCents = toMoney(template.basePriceCents * (1 + 0.045 * wave))
    const listPriceCents = template.listPriceCents > priceCents ? template.listPriceCents : null
    const outOfStock = (seed + Math.floor(hours / 24)) % 23 === 0
    const variant =
      !item && seed % 3 === 0 ? ` - ${VARIANTS[(seed >>> 4) % VARIANTS.length]}` : ''

    return {
      asin,
      title: `${template.title}${variant}`,
      brand: template.brand,
      imageUrl: `/images/products/${template.imageSlug}.jpg`,
      amazonUrl: `https://www.amazon.com/dp/${asin}`,
      category: template.category,
      currency: 'USD',
      priceCents,
      listPriceCents,
      rating: template.rating,
      reviewCount:
        template.reviewCount + (Math.floor(hours / 24) % 500) * (2 + (seed % 5)),
      inStock: !outOfStock,
      isPrime: seed % 5 !== 0,
    }
  }
}
