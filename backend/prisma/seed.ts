import 'dotenv/config'
import { prisma } from '../src/lib/prisma'
import { amazonProvider } from '../src/providers/amazon'
import { toProductData } from '../src/services/product.mapper'

const SEED_ASINS = [
  'B08N5WRWNW',
  'B0BSHF7WHW',
  'B09XS7JWHH',
  'B07FZ8S74R',
  'B08C1W5N87',
  'B0BDHWDR12',
  'B0BTYCRJSS',
  'B08DF1F5F8',
]

function hash(value: string): number {
  let result = 0x811c9dc5
  for (let i = 0; i < value.length; i++) {
    result ^= value.charCodeAt(i)
    result = Math.imul(result, 0x01000193) >>> 0
  }
  return result >>> 0
}

async function main() {
  const snapshots = await amazonProvider.fetchProducts(SEED_ASINS)

  if (snapshots.length === 0) {
    console.warn('El proveedor no devolvió productos; revisa ASINs o la API key.')
    return
  }

  let created = 0

  for (const snapshot of snapshots) {
    const existing = await prisma.product.findUnique({
      where: { asin: snapshot.asin },
    })
    if (existing) continue

    const product = await prisma.product.create({
      data: { asin: snapshot.asin, ...toProductData(snapshot) },
    })

    const base = hash(snapshot.asin) % 90
    for (let daysAgo = 14; daysAgo >= 1; daysAgo--) {
      const wobble = Math.sin(base + daysAgo / 2)
      const priceCents =
        snapshot.priceCents === null
          ? null
          : Math.max(99, Math.round(snapshot.priceCents * (1 + 0.03 * wobble)))

      await prisma.priceSnapshot.create({
        data: {
          productId: product.id,
          priceCents,
          inStock: true,
          capturedAt: new Date(Date.now() - daysAgo * 86_400_000),
        },
      })
    }

    await prisma.priceSnapshot.create({
      data: {
        productId: product.id,
        priceCents: snapshot.priceCents,
        inStock: snapshot.inStock,
      },
    })

    created += 1
  }

  console.log(
    `Seed completado: ${created} productos nuevos de ${snapshots.length} consultados (proveedor: ${amazonProvider.name}).`,
  )
}

main()
  .catch((error) => {
    console.error('El seed falló:', error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
