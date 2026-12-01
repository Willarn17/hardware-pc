import { sleep } from '../../utils/time'
import type { AmazonProductSnapshot, AmazonProvider } from './types'

interface CatalogItem {
  title: string
  brand: string
  category: string
  basePriceCents: number
  listPriceCents: number
  rating: number
  reviewCount: number
}

const CATALOG: CatalogItem[] = [
  { title: 'Echo Dot (5th Gen) Smart Speaker with Alexa', brand: 'Amazon', category: 'Smart Home', basePriceCents: 4999, listPriceCents: 5999, rating: 4.7, reviewCount: 152340 },
  { title: 'Fire TV Stick 4K Max Streaming Device', brand: 'Amazon', category: 'Streaming', basePriceCents: 5999, listPriceCents: 7999, rating: 4.7, reviewCount: 98421 },
  { title: 'Apple AirPods Pro (2nd Generation)', brand: 'Apple', category: 'Audio', basePriceCents: 18900, listPriceCents: 24900, rating: 4.7, reviewCount: 421778 },
  { title: 'Anker 20,000mAh Portable Charger Power Bank', brand: 'Anker', category: 'Accesorios', basePriceCents: 2599, listPriceCents: 3599, rating: 4.6, reviewCount: 103442 },
  { title: 'Logitech MX Master 3S Wireless Mouse', brand: 'Logitech', category: 'Computadoras', basePriceCents: 8999, listPriceCents: 9999, rating: 4.7, reviewCount: 28711 },
  { title: 'Instant Pot Duo 7-in-1 Electric Pressure Cooker', brand: 'Instant Pot', category: 'Cocina', basePriceCents: 7995, listPriceCents: 10999, rating: 4.7, reviewCount: 189304 },
  { title: 'Keurig K-Mini Single Serve Coffee Maker', brand: 'Keurig', category: 'Cocina', basePriceCents: 6999, listPriceCents: 8999, rating: 4.3, reviewCount: 76412 },
  { title: 'Samsung 980 PRO SSD 1TB NVMe', brand: 'Samsung', category: 'Almacenamiento', basePriceCents: 8999, listPriceCents: 14999, rating: 4.8, reviewCount: 91234 },
  { title: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones', brand: 'Sony', category: 'Audio', basePriceCents: 32800, listPriceCents: 39999, rating: 4.5, reviewCount: 67821 },
  { title: 'Kindle Paperwhite (16 GB)', brand: 'Amazon', category: 'Lectura', basePriceCents: 13999, listPriceCents: 15999, rating: 4.7, reviewCount: 130945 },
  { title: 'Ring Video Doorbell Wired', brand: 'Ring', category: 'Smart Home', basePriceCents: 9999, listPriceCents: 12999, rating: 4.5, reviewCount: 55210 },
  { title: 'Ninja BL770 Mega Kitchen System Blender', brand: 'Ninja', category: 'Cocina', basePriceCents: 11999, listPriceCents: 15999, rating: 4.6, reviewCount: 41223 },
  { title: 'Roborock Q7 Max Robot Vacuum and Mop', brand: 'Roborock', category: 'Hogar', basePriceCents: 34999, listPriceCents: 59999, rating: 4.4, reviewCount: 18233 },
  { title: 'TP-Link Deco X20 AX1800 Mesh WiFi System', brand: 'TP-Link', category: 'Redes', basePriceCents: 11999, listPriceCents: 15999, rating: 4.5, reviewCount: 33112 },
  { title: 'SanDisk Extreme 128GB microSDXC Card', brand: 'SanDisk', category: 'Almacenamiento', basePriceCents: 1799, listPriceCents: 2499, rating: 4.7, reviewCount: 214567 },
  { title: 'Bose SoundLink Flex Bluetooth Speaker', brand: 'Bose', category: 'Audio', basePriceCents: 11900, listPriceCents: 14900, rating: 4.6, reviewCount: 22341 },
  { title: 'Fitbit Charge 6 Fitness Tracker', brand: 'Fitbit', category: 'Wearables', basePriceCents: 11995, listPriceCents: 15995, rating: 4.3, reviewCount: 15432 },
  { title: 'iRobot Roomba j7 Self-Emptying Robot Vacuum', brand: 'iRobot', category: 'Hogar', basePriceCents: 29999, listPriceCents: 64999, rating: 4.4, reviewCount: 9876 },
  { title: 'Dyson V8 Origin Cordless Vacuum', brand: 'Dyson', category: 'Hogar', basePriceCents: 29999, listPriceCents: 46999, rating: 4.5, reviewCount: 12093 },
  { title: 'ASUS ROG Strix G16 Gaming Laptop RTX 4060', brand: 'ASUS', category: 'Computadoras', basePriceCents: 109999, listPriceCents: 139999, rating: 4.5, reviewCount: 4211 },
  { title: 'Crest 3D Whitestrips Professional Effects', brand: 'Crest', category: 'Cuidado personal', basePriceCents: 3499, listPriceCents: 4999, rating: 4.6, reviewCount: 156789 },
  { title: 'Amazon Basics AA Alkaline Batteries (48-Pack)', brand: 'Amazon Basics', category: 'Pilas', basePriceCents: 1249, listPriceCents: 1999, rating: 4.7, reviewCount: 345678 },
  { title: 'CeraVe Moisturizing Cream for Dry Skin', brand: 'CeraVe', category: 'Cuidado personal', basePriceCents: 1548, listPriceCents: 1999, rating: 4.8, reviewCount: 287654 },
  { title: 'LEGO Star Wars X-Wing Starfighter Set', brand: 'LEGO', category: 'Juguetes', basePriceCents: 4999, listPriceCents: 5999, rating: 4.8, reviewCount: 6789 },
]

const VARIANTS = ['Charcoal', 'Blanco', 'Azul marino', 'Gris espacial']

function hash(value: string): number {
  let result = 0x811c9dc5
  for (let i = 0; i < value.length; i++) {
    result ^= value.charCodeAt(i)
    result = Math.imul(result, 0x01000193) >>> 0
  }
  return result >>> 0
}

const toMoney = (cents: number) => Math.max(99, Math.round(cents / 100) * 100 - 1)

/**
 * Genera datos realistas y deterministas por ASIN, con precio y stock que
 * evolucionan con el tiempo. Permite usar la app sin API keys de pago.
 */
export class DemoProvider implements AmazonProvider {
  readonly name = 'demo'

  async fetchProducts(asins: string[]): Promise<AmazonProductSnapshot[]> {
    await sleep(120)
    return asins.map((asin) => this.buildSnapshot(asin))
  }

  private buildSnapshot(asin: string): AmazonProductSnapshot {
    const seed = hash(asin)
    const template = CATALOG[seed % CATALOG.length]
    const hours = Date.now() / 3_600_000
    const wave = Math.sin(hours / 5 + ((seed % 631) / 631) * Math.PI * 2)
    const priceCents = toMoney(template.basePriceCents * (1 + 0.045 * wave))
    const listPriceCents = template.listPriceCents > priceCents ? template.listPriceCents : null
    const outOfStock = (seed + Math.floor(hours / 24)) % 23 === 0
    const variant = seed % 3 === 0 ? ` - ${VARIANTS[(seed >>> 4) % VARIANTS.length]}` : ''

    return {
      asin,
      title: `${template.title}${variant}`,
      brand: template.brand,
      imageUrl: `https://picsum.photos/seed/${asin}/600/600`,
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
