import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ApiError } from './api/client'
import { AccountModal } from './components/AccountModal'
import { AuthModal } from './components/AuthModal'
import { CartDrawer } from './components/CartDrawer'
import { Header } from './components/Header'
import { OrdersView } from './components/OrdersView'
import { ProductDrawer } from './components/ProductDrawer'
import { ProductGrid } from './components/ProductGrid'
import { StatsBar } from './components/StatsBar'
import { Toasts } from './components/Toasts'
import { Toolbar } from './components/Toolbar'
import { useAuth } from './hooks/useAuth'
import { useCart } from './hooks/useCart'
import { useDebouncedValue } from './hooks/useDebouncedValue'
import type {
  AuthSession,
  AuthUser,
  DashboardStats,
  Order,
  PricePoint,
  Product,
  ProductsResponse,
  StockFilter,
  Toast,
  ToastKind,
} from './types'

const PAGE_SIZE = 24
const REFRESH_MS = 45_000

type View = 'catalog' | 'orders'
type AuthView = 'login' | 'register' | 'forgot'
type AccountTab = 'profile' | 'security'

export default function App() {
  const [view, setView] = useState<View>('catalog')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StockFilter>('all')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [identifier, setIdentifier] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [authView, setAuthView] = useState<AuthView | null>(null)
  const [accountTab, setAccountTab] = useState<AccountTab | null>(null)
  const debouncedSearch = useDebouncedValue(search)
  const cart = useCart()
  const auth = useAuth()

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

  const handleAuthenticated = useCallback(
    (session: AuthSession) => {
      const current = auth.setSession(session)
      setAuthView(null)
      setAccountTab(null)
      pushToast('success', `Hola, ${current.name.split(' ')[0]}. Sesión iniciada.`)
    },
    [auth.setSession, pushToast],
  )

  const handleUpdatedUser = useCallback(
    (user: AuthUser) => {
      auth.setUser(user)
    },
    [auth.setUser],
  )

  const handleLogout = useCallback(() => {
    auth.logout()
    setAccountTab(null)
    pushToast('info', 'Sesión cerrada')
  }, [auth.logout, pushToast])

  useEffect(() => {
    const handleExpired = () => {
      auth.logout()
      setAccountTab(null)
      setAuthView('login')
      pushToast('error', 'Tu sesión expiró. Vuelve a iniciar sesión.')
    }
    window.addEventListener('hardwarepc:auth-expired', handleExpired)
    return () => window.removeEventListener('hardwarepc:auth-expired', handleExpired)
  }, [auth.logout, pushToast])

  const loadData = useCallback(
    async (options: { silent?: boolean } = {}) => {
      if (!options.silent) setLoading(true)

      try {
        const [products, dashboard] = await Promise.all([
          api.products({
            search: debouncedSearch,
            status,
            category,
            page,
            pageSize: PAGE_SIZE,
          }),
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
    [debouncedSearch, status, category, page, pushToast],
  )

  useEffect(() => {
    void loadData()
  }, [loadData])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, status, category])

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

  const handleAddToCart = useCallback(
    (product: Product) => {
      cart.add(product)
      pushToast('success', `"${product.title}" añadido al pedido`)
    },
    [cart.add, pushToast],
  )

  const handleOrdered = useCallback(
    (order: Order) => {
      cart.clear()
      setCartOpen(false)
      setView('orders')
      pushToast(
        'success',
        `Pedido #${order.orderNumber} registrado. Te contactaremos por correo.`,
      )
      void loadData({ silent: true })
    },
    [cart.clear, pushToast, loadData],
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
        cartCount={cart.count}
        user={auth.user}
        onSync={() => void handleSync()}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => setAuthView('login')}
        onOpenAccount={(tab) => setAccountTab(tab)}
        onLogout={handleLogout}
      />

      <nav className="view-tabs" aria-label="Secciones">
        <button
          type="button"
          className={view === 'catalog' ? 'active' : undefined}
          onClick={() => setView('catalog')}
        >
          Catálogo
        </button>
        <button
          type="button"
          className={view === 'orders' ? 'active' : undefined}
          onClick={() => setView('orders')}
        >
          Pedidos
          {stats && stats.ordersPending > 0 && (
            <span className="tab-count">{stats.ordersPending}</span>
          )}
        </button>
      </nav>

      {view === 'catalog' ? (
        <>
          <StatsBar stats={stats} />

          <Toolbar
            search={search}
            onSearchChange={setSearch}
            status={status}
            onStatusChange={setStatus}
            category={category}
            onCategoryChange={setCategory}
            categories={stats?.categories ?? []}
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
              onAddToCart={handleAddToCart}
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
        </>
      ) : (
        <main className="content">
          <OrdersView
            pushToast={pushToast}
            onOrdersChanged={() => void loadData({ silent: true })}
          />
        </main>
      )}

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
          onAddToCart={handleAddToCart}
        />
      )}

      {cartOpen && (
        <CartDrawer
          lines={cart.lines}
          totalCents={cart.totalCents}
          onClose={() => setCartOpen(false)}
          onSetQuantity={cart.setQuantity}
          onRemove={cart.remove}
          onOrdered={handleOrdered}
          pushToast={pushToast}
          defaultName={auth.user?.name}
          defaultEmail={auth.user?.email}
        />
      )}

      {authView && (
        <AuthModal
          initialView={authView}
          onClose={() => setAuthView(null)}
          onAuthenticated={handleAuthenticated}
        />
      )}

      {accountTab && auth.user && (
        <AccountModal
          user={auth.user}
          initialTab={accountTab}
          onClose={() => setAccountTab(null)}
          onUpdated={handleUpdatedUser}
        />
      )}

      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
