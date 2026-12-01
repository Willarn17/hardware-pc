import { useCallback, useEffect, useState } from 'react'
import type { Product } from '../types'

export interface CartLine {
  asin: string
  title: string
  imageUrl: string | null
  priceCents: number
  quantity: number
}

const STORAGE_KEY = 'hardware-pc-cart-v1'

function loadCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartLine[]
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (line) =>
        typeof line?.asin === 'string' &&
        typeof line?.title === 'string' &&
        typeof line?.priceCents === 'number' &&
        typeof line?.quantity === 'number' &&
        line.quantity > 0,
    )
  } catch {
    return []
  }
}

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>(loadCart)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  }, [lines])

  const add = useCallback((product: Product) => {
    const priceCents = product.priceCents
    if (priceCents === null || !product.inStock) return

    setLines((current) => {
      const existing = current.find((line) => line.asin === product.asin)
      if (existing) {
        return current.map((line) =>
          line.asin === product.asin
            ? {
                ...line,
                title: product.title,
                imageUrl: product.imageUrl,
                priceCents,
                quantity: Math.min(99, line.quantity + 1),
              }
            : line,
        )
      }
      return [
        ...current,
        {
          asin: product.asin,
          title: product.title,
          imageUrl: product.imageUrl,
          priceCents,
          quantity: 1,
        },
      ]
    })
  }, [])

  const setQuantity = useCallback((asin: string, quantity: number) => {
    setLines((current) =>
      quantity < 1
        ? current.filter((line) => line.asin !== asin)
        : current.map((line) =>
            line.asin === asin ? { ...line, quantity: Math.min(99, quantity) } : line,
          ),
    )
  }, [])

  const remove = useCallback((asin: string) => {
    setLines((current) => current.filter((line) => line.asin !== asin))
  }, [])

  const clear = useCallback(() => setLines([]), [])

  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  const totalCents = lines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0)

  return { lines, add, setQuantity, remove, clear, count, totalCents }
}
