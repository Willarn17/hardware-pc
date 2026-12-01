import type { Product } from '../types'
import { ProductCard } from './ProductCard'

interface ProductGridProps {
  products: Product[]
  loading: boolean
  onOpen: (product: Product) => void
  onRemove: (product: Product) => void
  onAddToCart: (product: Product) => void
}

export function ProductGrid({
  products,
  loading,
  onOpen,
  onRemove,
  onAddToCart,
}: ProductGridProps) {
  if (loading && products.length === 0) {
    return (
      <div className="product-grid">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="product-card skeleton" aria-hidden="true">
            <div className="skeleton-media" />
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
            <div className="skeleton-line tiny" />
          </div>
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="empty-state">
        <h2>Sin productos por aquí</h2>
        <p>
          Agrega un ASIN o una URL de Amazon para empezar a seguir su stock y su
          precio. La sincronización automática mantendrá los datos al día.
        </p>
      </div>
    )
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onOpen={onOpen}
          onRemove={onRemove}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  )
}
