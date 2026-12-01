export interface AmazonProductSnapshot {
  asin: string
  title: string
  brand: string | null
  imageUrl: string | null
  amazonUrl: string
  category: string | null
  currency: string
  priceCents: number | null
  listPriceCents: number | null
  rating: number | null
  reviewCount: number | null
  inStock: boolean
  isPrime: boolean
}

export interface AmazonProvider {
  readonly name: string
  fetchProducts(asins: string[]): Promise<AmazonProductSnapshot[]>
}
