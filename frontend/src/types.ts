export type StockFilter = 'all' | 'in_stock' | 'out_of_stock'

export interface Product {
  id: string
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
  lastSyncedAt: string
  createdAt: string
  updatedAt: string
}

export interface PricePoint {
  id: string
  priceCents: number | null
  inStock: boolean
  capturedAt: string
}

export interface ProductsResponse {
  items: Product[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface DashboardStats {
  total: number
  inStock: number
  outOfStock: number
  lastSyncAt: string | null
  provider: string
  syncCron: string
  syncing: boolean
}

export interface SyncSummary {
  runId: string
  provider: string
  productsChecked: number
  productsUpdated: number
  durationMs: number
}

export type ToastKind = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  kind: ToastKind
  message: string
}
