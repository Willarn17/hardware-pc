import 'dotenv/config'
import { prisma } from '../src/lib/prisma'
import { amazonProvider } from '../src/providers/amazon'
import { CATALOG } from '../src/providers/amazon/catalog'
import { toProductData } from '../src/services/product.mapper'
import { hashString } from '../src/utils/hash'

const SAMPLE_ASINS = [
  'B08N5WRWNW',
  'B0BSHF7WHW',
  'B09XS7JWHH',
  'B07FZ8S74R',
  'B08C1W5N87',
  'B0BDHWDR12',
  'B0BTYCRJSS',
  'B08DF1F5F8',
]

async function main() {
  const isDemo = amazonProvider.name === 'demo'
  const asins = isDemo ? CATALOG.map((item) => item.asin) : SAMPLE_ASINS

  if (isDemo) {
    const removed = await prisma.product.deleteMany({
      where: { asin: { notIn: asins } },
    })
    if (removed.count > 0) {
      console.log(`Eliminados ${removed.count} productos fuera del catálogo actual.`)
    }
  }

  const snapshots = await amazonProvider.fetchProducts(asins)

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

    const base = hashString(snapshot.asin) % 90
    const history = []
    for (let daysAgo = 14; daysAgo >= 1; daysAgo--) {
      const wobble = Math.sin(base + daysAgo / 2)
      const priceCents =
        snapshot.priceCents === null
          ? null
          : Math.max(99, Math.round(snapshot.priceCents * (1 + 0.03 * wobble)))

      history.push({
        productId: product.id,
        priceCents,
        inStock: true,
        capturedAt: new Date(Date.now() - daysAgo * 86_400_000),
      })
    }

    history.push({
      productId: product.id,
      priceCents: snapshot.priceCents,
      inStock: snapshot.inStock,
      capturedAt: new Date(),
    })

    await prisma.priceSnapshot.createMany({ data: history })
    created += 1
  }

  const total = await prisma.product.count()
  console.log(
    `Seed completado: ${created} productos nuevos de ${snapshots.length} consultados (proveedor: ${amazonProvider.name}). Total en base: ${total}.`,
  )
}

main()
  .catch((error) => {
    console.error('El seed falló:', error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
