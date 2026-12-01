import type { AuthUser } from '../types'
import { timeAgo } from '../utils/format'
import { AccountMenu } from './AccountMenu'
import { BoxIcon, CartIcon, RefreshIcon } from './icons'

interface HeaderProps {
  lastSyncAt: string | null
  syncing: boolean
  cartCount: number
  user: AuthUser | null
  onSync: () => void
  onOpenCart: () => void
  onOpenAuth: () => void
  onOpenAccount: (tab: 'profile' | 'security') => void
  onLogout: () => void
}

export function Header({
  lastSyncAt,
  syncing,
  cartCount,
  user,
  onSync,
  onOpenCart,
  onOpenAuth,
  onOpenAccount,
  onLogout,
}: HeaderProps) {
  return (
    <header className="header">
      <div className="brand">
        <span className="brand-mark">
          <BoxIcon />
        </span>
        <div>
          <h1>HARDWARE PC</h1>
          <p>Stock y precios de Amazon USA, siempre vigentes</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="sync-meta">
          <span className="sync-label">Última sincronización</span>
          <span className="sync-value">{timeAgo(lastSyncAt)}</span>
        </div>

        <AccountMenu
          user={user}
          onOpenAuth={onOpenAuth}
          onOpenAccount={onOpenAccount}
          onLogout={onLogout}
        />

        <button type="button" className="btn btn-secondary cart-btn" onClick={onOpenCart}>
          <CartIcon />
          Carrito
          {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onSync}
          disabled={syncing}
        >
          <RefreshIcon className={syncing ? 'spin' : undefined} />
          {syncing ? 'Sincronizando…' : 'Sincronizar ahora'}
        </button>
      </div>
    </header>
  )
}