import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'
import type { Order, OrderStatus, OrdersResponse, ToastKind } from '../types'
import { formatDateTime, formatPrice } from '../utils/format'
import { RefreshIcon } from './icons'

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmado',
  SHIPPED: 'Enviado',
  CANCELLED: 'Cancelado',
}

const STATUS_ORDER = Object.keys(STATUS_LABELS) as OrderStatus[]

interface OrdersViewProps {
  pushToast: (kind: ToastKind, message: string) => void
  onOrdersChanged: () => void
}

export function OrdersView({ pushToast, onOrdersChanged }: OrdersViewProps) {
  const [data, setData] = useState<OrdersResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setData(await api.orders())
    } catch (error) {
      pushToast(
        'error',
        error instanceof Error ? error.message : 'No se pudieron cargar los pedidos',
      )
    } finally {
      setLoading(false)
    }
  }, [pushToast])

  useEffect(() => {
    void load()
  }, [load])

  async function changeStatus(order: Order, status: OrderStatus) {
    if (order.status === status) return

    setUpdatingId(order.id)
    try {
      const updated = await api.updateOrderStatus(order.id, status)
      setData((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) =>
                item.id === updated.id ? updated : item,
              ),
            }
          : current,
      )
      pushToast('success', `Pedido #${order.orderNumber}: ${STATUS_LABELS[status]}`)
      onOrdersChanged()
    } catch (error) {
      pushToast(
        'error',
        error instanceof Error ? error.message : 'No se pudo actualizar el estado',
      )
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <section className="orders">
      <header className="orders-header">
        <div>
          <h2>Pedidos realizados</h2>
          <p>
            {data
              ? `${data.total} pedido${data.total === 1 ? '' : 's'} registrado${data.total === 1 ? '' : 's'}`
              : 'Cargando pedidos…'}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => void load()}
          disabled={loading}
        >
          <RefreshIcon className={loading ? 'spin' : undefined} /> Actualizar
        </button>
      </header>

      {loading && !data && <div className="orders-loading">Cargando pedidos…</div>}

      {data && data.items.length === 0 && (
        <div className="empty-state">
          <h2>Todavía no hay pedidos</h2>
          <p>
            Añade productos desde el catálogo con «Añadir al pedido» y confirma el
            checkout para que aparezcan aquí con su estado.
          </p>
        </div>
      )}

      <div className="orders-list">
        {data?.items.map((order) => (
          <article
            key={order.id}
            className={`order-card status-border-${order.status.toLowerCase()}`}
          >
            <header className="order-head">
              <div>
                <span className="order-number">Pedido #{order.orderNumber}</span>
                <span className="order-date">{formatDateTime(order.createdAt)}</span>
              </div>
              <select
                className={`status-select status-${order.status.toLowerCase()}`}
                value={order.status}
                disabled={updatingId === order.id}
                onChange={(event) =>
                  void changeStatus(order, event.target.value as OrderStatus)
                }
                aria-label={`Estado del pedido ${order.orderNumber}`}
              >
                {STATUS_ORDER.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </header>

            <ul className="order-items">
              {order.items.map((item) => (
                <li key={item.id}>
                  <span className="order-qty">{item.quantity}×</span>
                  <span className="order-item-title">{item.title}</span>
                  <span className="order-item-subtotal">
                    {formatPrice(item.subtotalCents)}
                  </span>
                </li>
              ))}
            </ul>

            {order.note && <p className="order-note">{order.note}</p>}

            <footer className="order-foot">
              <span className="order-customer">
                {order.customerName} · {order.customerEmail}
              </span>
              <strong className="order-total">{formatPrice(order.totalCents)}</strong>
            </footer>
          </article>
        ))}
      </div>
    </section>
  )
}
