import { useEffect, useState } from 'react'
import type { PricePoint, Product } from '../types'
import {
  discountPercent,
  formatDateTime,
  formatNumber,
  formatPrice,
  timeAgo,
} from '../utils/format'
import { CloseIcon, ExternalIcon, TrashIcon } from './icons'
import { Sparkline } from './Sparkline'

interface ProductDrawerProps {
  product: Product
  history: PricePoint[] | null
  loadingHistory: boolean
  onClose: () => void
  onRemove: (product: Product) => void
  onAddToCart: (product: Product) => void
}

export function ProductDrawer({
  product,
  history,
  loadingHistory,
  onClose,
  onRemove,
  onAddToCart,
}: ProductDrawerProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const discount = discountPercent(product)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const showListPrice =
    product.priceCents !== null &&
    product.listPriceCents !== null &&
    product.listPriceCents > product.priceCents

  const firstPoint = history && history.length > 0 ? history[0] : null
  const lastPoint = history && history.length > 0 ? history[history.length - 1] : null

  return (
    <div className="drawer-overlay" onClick={onClose} role="presentation">
      <aside
        className="drawer"
        aria-label={`Detalle de ${product.title}`}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="drawer-header">
          <span className={`badge ${product.inStock ? 'badge-success' : 'badge-danger'}`}>
            {product.inStock ? 'Disponible' : 'Agotado'}
          </span>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar">
            <CloseIcon />
          </button>
        </header>

        <div className="drawer-body">
          <div className="drawer-product">
            <div className="drawer-image">
              {product.imageUrl && !imageFailed ? (
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <div className="media-fallback" aria-hidden="true">
                  {product.asin.slice(0, 2)}
                </div>
              )}
            </div>
            <div className="drawer-headings">
              <span className="product-category">{product.category ?? 'Amazon'}</span>
              <h2>{product.title}</h2>
              <div className="product-price-row">
                <span className="price">{formatPrice(product.priceCents)}</span>
                {showListPrice && (
                  <span className="list-price">{formatPrice(product.listPriceCents)}</span>
                )}
                {discount >= 5 && <span className="badge badge-sale">-{discount}%</span>}
              </div>
              <button
                type="button"
                className="btn btn-secondary drawer-cart-btn"
                disabled={!product.inStock || product.priceCents === null}
                onClick={() => onAddToCart(product)}
              >
                {product.inStock ? 'Añadir al pedido' : 'Agotado'}
              </button>
            </div>
          </div>

          <section className="drawer-section">
            <h4>Historial de precio</h4>
            {loadingHistory ? (
              <p className="chart-empty">Cargando historial…</p>
            ) : (
              <Sparkline points={history ?? []} />
            )}
            {firstPoint && lastPoint && history && history.length > 1 && (
              <p className="chart-range">
                {formatDateTime(firstPoint.capturedAt)} — {formatDateTime(lastPoint.capturedAt)}
              </p>
            )}
          </section>

          <section className="drawer-section drawer-info">
            <div>
              <span>ASIN</span>
              <strong>{product.asin}</strong>
            </div>
            <div>
              <span>Marca</span>
              <strong>{product.brand ?? '—'}</strong>
            </div>
            <div>
              <span>Valoración</span>
              <strong>{product.rating ? `★ ${product.rating.toFixed(1)}` : '—'}</strong>
            </div>
            <div>
              <span>Reseñas</span>
              <strong>
                {product.reviewCount !== null ? formatNumber(product.reviewCount) : '—'}
              </strong>
            </div>
            <div>
              <span>Prime</span>
              <strong>{product.isPrime ? 'Sí' : 'No'}</strong>
            </div>
            <div>
              <span>Última sincronización</span>
              <strong>{timeAgo(product.lastSyncedAt)}</strong>
            </div>
          </section>
        </div>

        <footer className="drawer-footer">
          <a
            className="btn btn-primary"
            href={product.amazonUrl}
            target="_blank"
            rel="noreferrer noopener"
          >
            Ver en Amazon <ExternalIcon />
          </a>
          <button type="button" className="btn btn-danger" onClick={() => onRemove(product)}>
            <TrashIcon /> Dejar de seguir
          </button>
        </footer>
      </aside>
    </div>
  )
}
