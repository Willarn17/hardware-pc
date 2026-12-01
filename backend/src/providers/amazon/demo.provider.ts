import { sleep } from '../../utils/time'
import type { AmazonProductSnapshot, AmazonProvider } from './types'

interface CatalogItem {
  title: string
  brand: string
  category: string
  imageSlug: string
  basePriceCents: number
  listPriceCents: number
  rating: number
  reviewCount: number
}

const CATALOG: CatalogItem[] = [
  { title: 'ASUS TUF Gaming GeForce RTX 4070 Ti Super 16GB GDDR6X', brand: 'ASUS', category: 'Tarjetas gráficas', imageSlug: 'asus-rtx-4070-ti-super', basePriceCents: 79999, listPriceCents: 84999, rating: 4.6, reviewCount: 1876 },
  { title: 'MSI GeForce RTX 4060 Gaming X 8G Graphics Card', brand: 'MSI', category: 'Tarjetas gráficas', imageSlug: 'msi-rtx-4060-gaming-x', basePriceCents: 29999, listPriceCents: 32999, rating: 4.5, reviewCount: 3412 },
  { title: 'Gigabyte Radeon RX 7800 XT Gaming OC 16G', brand: 'Gigabyte', category: 'Tarjetas gráficas', imageSlug: 'gigabyte-rx-7800-xt', basePriceCents: 49999, listPriceCents: 52999, rating: 4.6, reviewCount: 2104 },
  { title: 'AMD Ryzen 7 7800X3D 8-Core Desktop Processor', brand: 'AMD', category: 'Procesadores', imageSlug: 'amd-ryzen-7-7800x3d', basePriceCents: 39999, listPriceCents: 44999, rating: 4.8, reviewCount: 12456 },
  { title: 'Intel Core i5-14600K Desktop Processor', brand: 'Intel', category: 'Procesadores', imageSlug: 'intel-core-i5-14600k', basePriceCents: 28999, listPriceCents: 31999, rating: 4.7, reviewCount: 4321 },
  { title: 'AMD Ryzen 5 7600 6-Core Desktop Processor', brand: 'AMD', category: 'Procesadores', imageSlug: 'amd-ryzen-5-7600', basePriceCents: 19999, listPriceCents: 22999, rating: 4.7, reviewCount: 2654 },
  { title: 'Corsair Vengeance DDR5 32GB (2x16GB) 6000MHz CL36', brand: 'Corsair', category: 'Memoria RAM', imageSlug: 'corsair-vengeance-ddr5-32gb', basePriceCents: 9499, listPriceCents: 11999, rating: 4.7, reviewCount: 8934 },
  { title: 'G.Skill Trident Z5 RGB 32GB (2x16GB) DDR5 6400', brand: 'G.Skill', category: 'Memoria RAM', imageSlug: 'gskill-trident-z5-rgb-32gb', basePriceCents: 11499, listPriceCents: 13499, rating: 4.6, reviewCount: 3245 },
  { title: 'Kingston Fury Beast 16GB DDR5 6000MHz', brand: 'Kingston', category: 'Memoria RAM', imageSlug: 'kingston-fury-beast-16gb', basePriceCents: 4799, listPriceCents: 5999, rating: 4.6, reviewCount: 5412 },
  { title: 'Samsung 990 PRO 2TB NVMe M.2 SSD', brand: 'Samsung', category: 'Almacenamiento', imageSlug: 'samsung-990-pro-2tb', basePriceCents: 16999, listPriceCents: 24999, rating: 4.8, reviewCount: 15023 },
  { title: 'WD_BLACK SN850X 1TB NVMe M.2 Gaming SSD', brand: 'Western Digital', category: 'Almacenamiento', imageSlug: 'wd-black-sn850x-1tb', basePriceCents: 9499, listPriceCents: 12999, rating: 4.7, reviewCount: 21876 },
  { title: 'Samsung 980 PRO SSD 1TB NVMe', brand: 'Samsung', category: 'Almacenamiento', imageSlug: 'samsung-980-pro', basePriceCents: 8999, listPriceCents: 14999, rating: 4.8, reviewCount: 91234 },
  { title: 'ASUS TUF Gaming B650-PLUS WIFI AM5 Motherboard', brand: 'ASUS', category: 'Placas base', imageSlug: 'asus-tuf-b650-plus-wifi', basePriceCents: 16999, listPriceCents: 19999, rating: 4.5, reviewCount: 2187 },
  { title: 'MSI MAG B650 Tomahawk WIFI AM5 Motherboard', brand: 'MSI', category: 'Placas base', imageSlug: 'msi-mag-b650-tomahawk', basePriceCents: 18999, listPriceCents: 21999, rating: 4.6, reviewCount: 3345 },
  { title: 'Gigabyte B760M DS3H DDR4 LGA 1700 Motherboard', brand: 'Gigabyte', category: 'Placas base', imageSlug: 'gigabyte-b760m-ds3h', basePriceCents: 11999, listPriceCents: 13999, rating: 4.4, reviewCount: 1876 },
  { title: 'Corsair RM850x 850W 80 Plus Gold Fully Modular PSU', brand: 'Corsair', category: 'Fuentes de poder', imageSlug: 'corsair-rm850x', basePriceCents: 11999, listPriceCents: 14999, rating: 4.8, reviewCount: 9823 },
  { title: 'Seasonic Focus GX-750 750W 80 Plus Gold PSU', brand: 'Seasonic', category: 'Fuentes de poder', imageSlug: 'seasonic-focus-gx-750', basePriceCents: 9999, listPriceCents: 11999, rating: 4.7, reviewCount: 4312 },
  { title: 'NZXT H5 Flow Mid-Tower ATX PC Case', brand: 'NZXT', category: 'Gabinetes', imageSlug: 'nzxt-h5-flow', basePriceCents: 9499, listPriceCents: 10999, rating: 4.7, reviewCount: 5623 },
  { title: 'Corsair 4000D Airflow Mid-Tower ATX Case', brand: 'Corsair', category: 'Gabinetes', imageSlug: 'corsair-4000d-airflow', basePriceCents: 9499, listPriceCents: 11999, rating: 4.7, reviewCount: 12034 },
  { title: 'Noctua NH-D15 Dual Tower CPU Cooler', brand: 'Noctua', category: 'Refrigeración', imageSlug: 'noctua-nh-d15', basePriceCents: 10995, listPriceCents: 11995, rating: 4.8, reviewCount: 15432 },
  { title: 'NZXT Kraken 240 AIO Liquid CPU Cooler', brand: 'NZXT', category: 'Refrigeración', imageSlug: 'nzxt-kraken-240', basePriceCents: 13999, listPriceCents: 15999, rating: 4.4, reviewCount: 2912 },
  { title: 'LG UltraGear 27GP850-B 27" QHD 165Hz Gaming Monitor', brand: 'LG', category: 'Monitores', imageSlug: 'lg-27gp850-b', basePriceCents: 34999, listPriceCents: 44999, rating: 4.6, reviewCount: 6234 },
  { title: 'Samsung Odyssey G55A 32" QHD 165Hz Curved Monitor', brand: 'Samsung', category: 'Monitores', imageSlug: 'samsung-odyssey-g55a', basePriceCents: 32999, listPriceCents: 39999, rating: 4.5, reviewCount: 4123 },
  { title: 'ASUS ROG Strix G16 Gaming Laptop RTX 4060', brand: 'ASUS', category: 'Laptops', imageSlug: 'asus-rog-strix-g16', basePriceCents: 109999, listPriceCents: 139999, rating: 4.5, reviewCount: 4211 },
  { title: 'Logitech G Pro X Superlight 2 Wireless Gaming Mouse', brand: 'Logitech', category: 'Mouse', imageSlug: 'logitech-g-pro-x-superlight-2', basePriceCents: 13999, listPriceCents: 15999, rating: 4.6, reviewCount: 3812 },
  { title: 'Logitech MX Master 3S Wireless Mouse', brand: 'Logitech', category: 'Mouse', imageSlug: 'logitech-mx-master-3s', basePriceCents: 8999, listPriceCents: 9999, rating: 4.7, reviewCount: 28711 },
  { title: 'Logitech G915 TKL Wireless Mechanical Keyboard', brand: 'Logitech', category: 'Teclados', imageSlug: 'logitech-g915-tkl', basePriceCents: 19999, listPriceCents: 22999, rating: 4.6, reviewCount: 5234 },
  { title: 'HyperX Cloud III Gaming Headset', brand: 'HyperX', category: 'Headsets', imageSlug: 'hyperx-cloud-iii', basePriceCents: 8999, listPriceCents: 9999, rating: 4.5, reviewCount: 8321 },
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
