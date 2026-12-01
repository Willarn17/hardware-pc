import type {
  CreateOrderPayload,
  DashboardStats,
  Order,
  OrderStatus,
  OrdersResponse,
  PricePoint,
  Product,
  ProductsResponse,
  StockFilter,
  SyncSummary,
} from '../types'

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
  })

  const payload = (await response.json().catch(() => null)) as
    | { error?: { message?: string } }
    | T
    | null

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && 'error' in payload
        ? payload.error?.message
        : undefined
    throw new ApiError(response.status, message ?? `Error ${response.status}`)
  }

  return payload as T
}

export interface ProductQuery {
  search?: string
  status?: StockFilter
  category?: string
  page?: number
  pageSize?: number
}

export const api = {
  products(query: ProductQuery = {}) {
    const params = new URLSearchParams()
    if (query.search) params.set('search', query.search)
    if (query.status && query.status !== 'all') params.set('status', query.status)
    if (query.category) params.set('category', query.category)
    if (query.page) params.set('page', String(query.page))
    if (query.pageSize) params.set('pageSize', String(query.pageSize))
    return request<ProductsResponse>(`/products?${params.toString()}`)
  },

  stats: () => request<DashboardStats>('/stats'),

  history: (asin: string) =>
    request<{ asin: string; items: PricePoint[] }>(
      `/products/${encodeURIComponent(asin)}/history`,
    ),

  addProduct: (identifier: string) =>
    request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    }),

  removeProduct: (asin: string) =>
    request<{ ok: boolean }>(`/products/${encodeURIComponent(asin)}`, {
      method: 'DELETE',
    }),

  sync: () => request<SyncSummary>('/sync/run', { method: 'POST' }),

  createOrder: (payload: CreateOrderPayload) =>
    request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  orders: (page = 1, pageSize = 20) =>
    request<OrdersResponse>(`/orders?page=${page}&pageSize=${pageSize}`),

  updateOrderStatus: (id: string, status: OrderStatus) =>
    request<Order>(`/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
}
