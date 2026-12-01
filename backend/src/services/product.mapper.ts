import type { AmazonProductSnapshot } from '../providers/amazon/types'

export function toProductData(snapshot: AmazonProductSnapshot) {
  return {
    title: snapshot.title,
    brand: snapshot.brand,
    imageUrl: snapshot.imageUrl,
    amazonUrl: snapshot.amazonUrl,
    category: snapshot.category,
    currency: snapshot.currency,
    priceCents: snapshot.priceCents,
    listPriceCents: snapshot.listPriceCents,
    rating: snapshot.rating,
    reviewCount: snapshot.reviewCount,
    inStock: snapshot.inStock,
    isPrime: snapshot.isPrime,
    lastSyncedAt: new Date(),
  }
}
