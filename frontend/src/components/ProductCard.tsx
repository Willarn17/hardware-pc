import { useState } from 'react'
import type { Product } from '../types'
import { discountPercent, formatNumber, formatPrice, timeAgo } from '../utils/format'
import { CloseIcon } from './icons'

interface ProductCardProps {
  product: Product
  onOpen: (product: Product) => void
  onRemove: (product: Product) => void
  onAddToCart: (product: Product) => void
}

export function ProductCard({
  product,
  onOpen,
  onRemove,
  onAddToCart,
}: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const discount = discountPercent(product)
  const showListPrice =
    product.priceCents !== null &&
    product.listPriceCents !== null &&
    product.listPriceCents > product.priceCents

  return (
    <article
      className="product-card"
      role="button"
      tabIndex={0}
      aria-label={`Ver detalle de ${product.title}`}
      onClick={() => onOpen(product)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onOpen(product)
        }
      }}
    >
      <div className="product-media">
        {product.imageUrl && !imageFailed ? (
          <img
            src={product.imageUrl}
            alt={product.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="media-fallback" aria-hidden="true">
            {product.asin.slice(0, 2)}
          </div>
        )}

        <div className="badges">
          <span className={`badge ${product.inStock ? 'badge-success' : 'badge-danger'}`}>
            {product.inStock ? 'En stock' : 'Agotado'}
          </span>
          {product.isPrime && <span className="badge badge-prime">Prime</span>}
          {discount >= 5 && <span className="badge badge-sale">-{discount}%</span>}
        </div>

        <button
          type="button"
          className="card-remove"
          aria-label={`Dejar de seguir ${product.title}`}
          onClick={(event) => {
            event.stopPropagation()
            onRemove(product)
          }}
        >
          <CloseIcon />
        </button>
      </div>

      <div className="product-body">
        <span className="product-category">{product.category ?? 'Amazon'}</span>
        <h3 className="product-title">{product.title}</h3>

        <div className="product-price-row">
          <span className="price">{formatPrice(product.priceCents)}</span>
          {showListPrice && (
            <span className="list-price">{formatPrice(product.listPriceCents)}</span>
          )}
        </div>

        <div className="product-meta">
          <span className="rating">
            {product.rating ? `★ ${product.rating.toFixed(1)}` : 'Sin valoraciones'}
          </span>
          {product.reviewCount !== null && (
            <span>{formatNumber(product.reviewCount)} reseñas</span>
          )}
        </div>

        <button
          type="button"
          className="btn btn-secondary card-cart"
          disabled={!product.inStock || product.priceCents === null}
          onClick={(event) => {
            event.stopPropagation()
            onAddToCart(product)
          }}
        >
          {product.inStock ? 'Añadir al pedido' : 'Agotado'}
        </button>

        <div className="product-footer">
          <span className="asin">ASIN {product.asin}</span>
          <span className="synced">Actualizado {timeAgo(product.lastSyncedAt)}</span>
        </div>
      </div>
    </article>
  )
}
