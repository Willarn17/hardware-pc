import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { api, ApiError } from '../api/client'
import type { CartLine } from '../hooks/useCart'
import type { Order, ToastKind } from '../types'
import { formatPrice } from '../utils/format'
import { CartIcon, CloseIcon, TrashIcon } from './icons'

interface CartDrawerProps {
  lines: CartLine[]
  totalCents: number
  onClose: () => void
  onSetQuantity: (asin: string, quantity: number) => void
  onRemove: (asin: string) => void
  onOrdered: (order: Order) => void
  pushToast: (kind: ToastKind, message: string) => void
  defaultName?: string
  defaultEmail?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function CartDrawer({
  lines,
  totalCents,
  onClose,
  onSetQuantity,
  onRemove,
  onOrdered,
  pushToast,
  defaultName = '',
  defaultEmail = '',
}: CartDrawerProps) {
  const [name, setName] = useState(defaultName)
  const [email, setEmail] = useState(defaultEmail)
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const canSubmit =
    lines.length > 0 && name.trim().length >= 2 && EMAIL_PATTERN.test(email.trim())

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit || submitting) return

    setSubmitting(true)
    try {
      const order = await api.createOrder({
        customerName: name.trim(),
        customerEmail: email.trim(),
        note: note.trim() || undefined,
        items: lines.map((line) => ({ asin: line.asin, quantity: line.quantity })),
      })
      setName('')
      setEmail('')
      setNote('')
      onOrdered(order)
    } catch (error) {
      pushToast(
        'error',
        error instanceof ApiError ? error.message : 'No se pudo registrar el pedido',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="drawer-overlay" onClick={onClose} role="presentation">
      <aside
        className="drawer"
        aria-label="Carrito de pedido"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="drawer-header">
          <div>
            <h2 className="drawer-title">
              <CartIcon /> Tu pedido
            </h2>
            <p className="drawer-sub">
              {lines.length === 0
                ? 'Sin artículos'
                : `${lines.length} producto${lines.length === 1 ? '' : 's'} en el carrito`}
            </p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar">
            <CloseIcon />
          </button>
        </header>

        <div className="drawer-body">
          {lines.length === 0 ? (
            <div className="cart-empty">
              <CartIcon className="cart-empty-icon" />
              <p>Tu pedido está vacío.</p>
              <p className="cart-empty-hint">
                Añade productos desde el catálogo con el botón «Añadir al pedido».
              </p>
            </div>
          ) : (
            <>
              <ul className="cart-lines">
                {lines.map((line) => (
                  <li key={line.asin} className="cart-line">
                    <div className="cart-line-image">
                      {line.imageUrl ? (
                        <img src={line.imageUrl} alt={line.title} loading="lazy" />
                      ) : (
                        <div className="media-fallback" aria-hidden="true">
                          {line.asin.slice(0, 2)}
                        </div>
                      )}
                    </div>

                    <div className="cart-line-info">
                      <h4>{line.title}</h4>
                      <span className="cart-unit">
                        {formatPrice(line.priceCents)} c/u
                      </span>
                      <div className="qty-control">
                        <button
                          type="button"
                          onClick={() => onSetQuantity(line.asin, line.quantity - 1)}
                          aria-label={`Quitar una unidad de ${line.title}`}
                        >
                          −
                        </button>
                        <span>{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onSetQuantity(line.asin, line.quantity + 1)}
                          disabled={line.quantity >= 99}
                          aria-label={`Añadir una unidad de ${line.title}`}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="cart-line-side">
                      <span className="cart-line-total">
                        {formatPrice(line.priceCents * line.quantity)}
                      </span>
                      <button
                        type="button"
                        className="cart-remove"
                        onClick={() => onRemove(line.asin)}
                        aria-label={`Eliminar ${line.title} del pedido`}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <form id="cart-form" className="checkout-form" onSubmit={handleSubmit}>
                <h4>Datos de contacto</h4>

                <label className="field">
                  Nombre
                  <input
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Tu nombre"
                    maxLength={120}
                    required
                  />
                </label>

                <label className="field">
                  Correo electrónico
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="tu@correo.com"
                    maxLength={200}
                    required
                  />
                </label>

                <label className="field">
                  Nota (opcional)
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Dirección, preferencias o comentarios para el pedido"
                    maxLength={500}
                    rows={3}
                  />
                </label>
              </form>
            </>
          )}
        </div>

        <footer className="drawer-footer checkout-footer">
          <div className="cart-summary">
            <span>Total</span>
            <strong>{formatPrice(totalCents)}</strong>
          </div>
          <button
            type="submit"
            form="cart-form"
            className="btn btn-primary"
            disabled={!canSubmit || submitting}
          >
            <CartIcon />
            {submitting ? 'Enviando…' : 'Solicitar pedido'}
          </button>
        </footer>
      </aside>
    </div>
  )
}
