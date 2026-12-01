import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ApiError } from './api/client'
import { Header } from './components/Header'
import { ProductDrawer } from './components/ProductDrawer'
import { ProductGrid } from './components/ProductGrid'
import { StatsBar } from './components/StatsBar'
import { Toasts } from './components/Toasts'
import { Toolbar } from './components/Toolbar'
import { useDebouncedValue } from './hooks/useDebouncedValue'
import type {
  DashboardStats,
  PricePoint,
  Product,
  ProductsResponse,
  StockFilter,
  Toast,
  ToastKind,
} from './types'

const PAGE_SIZE = 24
const REFRESH_MS = 45_000

export default function App() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StockFilter>('all')
  const [page, setPage] = useState(1)
  const [identifier, setIdentifier] = useState('')
  const debouncedSearch = useDebouncedValue(search)

  const [data, setData] = useState<ProductsResponse | null>(null)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [adding, setAdding] = useState(false)

  const [selected, setSelected] = useState<Product | null>(null)
  const [history, setHistory] = useState<PricePoint[] | null>(null)
  const [loadingHistory, setLoadingHistory] = useState(false)

  const [toasts, setToasts] = useState<Toast[]>([])
  const toastId = useRef(0)

  const pushToast = useCallback((kind: ToastKind, message: string) => {
    const id = ++toastId.current
    setToasts((current) => [...current, { id, kind, message }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 5000)
  }, [])

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const loadData = useCallback(
    async (options: { silent?: boolean } = {}) => {
      if (!options.silent) setLoading(true)

      try {
        const [products, dashboard] = await Promise.all([
          api.products({ search: debouncedSearch, status, page, pageSize: PAGE_SIZE }),
          api.stats(),
        ])

        setData(products)
        setStats(dashboard)
        setSelected((current) =>
          current
            ? products.items.find((item) => item.asin === current.asin) ?? current
            : current,
        )
        return products
      } catch (error) {
        if (!options.silent) {
          pushToast(
            'error',
            error instanceof Error ? error.message : 'No se pudieron cargar los datos',
          )
        }
        return null
      } finally {
        if (!options.silent) setLoading(false)
      }
    },
    [debouncedSearch, status, page, pushToast],
  )

  useEffect(() => {
    void loadData()
  }, [loadData])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, status])

  useEffect(() => {
    const timer = window.setInterval(() => {
      void loadData({ silent: true })
    }, REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [loadData])

  const openProduct = useCallback(
    async (product: Product) => {
      setSelected(product)
      setHistory(null)
      setLoadingHistory(true)

      try {
        const result = await api.history(product.asin)
        setHistory(result.items)
      } catch (error) {
        pushToast(
          'error',
          error instanceof Error
            ? error.message
            : 'No se pudo cargar el historial de precios',
        )
      } finally {
        setLoadingHistory(false)
      }
    },
    [pushToast],
  )

  const handleAdd = useCallback(async () => {
    const value = identifier.trim()
    if (!value || adding) return

    setAdding(true)
    try {
      const product = await api.addProduct(value)
      setIdentifier('')
      pushToast('success', `"${product.title}" añadido al seguimiento`)
      await loadData({ silent: true })
    } catch (error) {
      pushToast(
        'error',
        error instanceof ApiError ? error.message : 'No se pudo añadir el producto',
      )
    } finally {
      setAdding(false)
    }
  }, [identifier, adding, loadData, pushToast])

  const handleRemove = useCallback(
    async (product: Product) => {
      const confirmed = window.confirm(`¿Dejar de seguir "${product.title}"?`)
      if (!confirmed) return

      try {
        await api.removeProduct(product.asin)
        if (selected?.asin === product.asin) setSelected(null)
        pushToast('info', 'Producto eliminado del seguimiento')
        await loadData({ silent: true })
      } catch (error) {
        pushToast(
          'error',
          error instanceof Error ? error.message : 'No se pudo eliminar el producto',
        )
      }
    },
    [selected, loadData, pushToast],
  )

  const handleSync = useCallback(async () => {
    if (syncing) return

    setSyncing(true)
    try {
      const summary = await api.sync()
      pushToast(
        'success',
        `Sincronización completada: ${summary.productsUpdated} de ${summary.productsChecked} productos actualizados`,
      )
      await loadData({ silent: true })

      if (selected) {
        try {
          const result = await api.history(selected.asin)
          setHistory(result.items)
        } catch {
          setHistory(null)
        }
      }
    } catch (error) {
      pushToast(
        'error',
        error instanceof ApiError ? error.message : 'La sincronización falló',
      )
    } finally {
      setSyncing(false)
    }
  }, [syncing, selected, loadData, pushToast])

  const goToPage = (next: number) => {
    if (!data) return
    setPage(Math.min(Math.max(1, next), data.totalPages))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app">
      <Header
        lastSyncAt={stats?.lastSyncAt ?? null}
        syncing={syncing}
        onSync={() => void handleSync()}
      />

      <StatsBar stats={stats} />

      <Toolbar
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        identifier={identifier}
        onIdentifierChange={setIdentifier}
        onAdd={() => void handleAdd()}
        adding={adding}
      />

      <main className="content">
        <ProductGrid
          products={data?.items ?? []}
          loading={loading}
          onOpen={(product) => void openProduct(product)}
          onRemove={(product) => void handleRemove(product)}
        />

        {data && data.totalPages > 1 && (
          <nav className="pagination" aria-label="Paginación">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
            >
              Anterior
            </button>
            <span>
              Página {data.page} de {data.totalPages} · {data.total} productos
            </span>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => goToPage(page + 1)}
              disabled={page >= data.totalPages}
            >
              Siguiente
            </button>
          </nav>
        )}
      </main>

      <footer className="footer">
        <span>Sincronización automática activa ({stats?.syncCron ?? '—'})</span>
        <span>Stock y precios de Amazon USA</span>
      </footer>

      {selected && (
        <ProductDrawer
          product={selected}
          history={history}
          loadingHistory={loadingHistory}
          onClose={() => setSelected(null)}
          onRemove={(product) => void handleRemove(product)}
        />
      )}

      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
