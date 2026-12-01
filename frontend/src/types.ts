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
  ordersTotal: number
  ordersPending: number
  categories: Array<{ name: string; count: number }>
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'CANCELLED'

export interface OrderItem {
  id: string
  asin: string
  title: string
  imageUrl: string | null
  unitPriceCents: number
  quantity: number
  subtotalCents: number
}

export interface Order {
  id: string
  orderNumber: number
  customerName: string
  customerEmail: string
  note: string | null
  status: OrderStatus
  totalCents: number
  createdAt: string
  updatedAt: string
  items: OrderItem[]
}

export interface OrdersResponse {
  items: Order[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface CreateOrderPayload {
  customerName: string
  customerEmail: string
  note?: string
  items: { asin: string; quantity: number }[]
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

export type UserRole = 'USER' | 'ADMIN'

export interface AuthUser {
  id: string
  name: string
  username: string
  email: string
  role: UserRole
  createdAt: string
  lastLoginAt: string | null
}

export interface AuthSession {
  user: AuthUser
  token: string
}

export interface RegisterPayload {
  name: string
  username: string
  email: string
  password: string
}

export interface LoginPayload {
  identifier: string
  password: string
}

export interface ForgotPasswordResponse {
  ok: boolean
  resetToken?: string
  expiresInMinutes?: number
}
