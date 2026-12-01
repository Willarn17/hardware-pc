import type { Product } from '../types'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

const numberFormatter = new Intl.NumberFormat('en-US')

const dateFormatter = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function formatPrice(cents: number | null): string {
  return cents === null ? '—' : currencyFormatter.format(cents / 100)
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value)
}

export function formatDateTime(iso: string | null): string {
  return iso ? dateFormatter.format(new Date(iso)) : 'sin datos'
}

export function timeAgo(iso: string | null): string {
  if (!iso) return 'sin datos'

  const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000)

  if (seconds < 60) return 'hace unos segundos'

  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `hace ${minutes} min`

  const hours = Math.round(minutes / 60)
  if (hours < 24) return `hace ${hours} h`

  return `hace ${Math.round(hours / 24)} d`
}

export function discountPercent(
  product: Pick<Product, 'priceCents' | 'listPriceCents'>,
): number {
  if (!product.priceCents || !product.listPriceCents) return 0
  if (product.listPriceCents <= product.priceCents) return 0
  return Math.round((1 - product.priceCents / product.listPriceCents) * 100)
}
