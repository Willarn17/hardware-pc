import { timeAgo } from '../utils/format'
import { BoxIcon, RefreshIcon } from './icons'

interface HeaderProps {
  lastSyncAt: string | null
  syncing: boolean
  onSync: () => void
}

export function Header({ lastSyncAt, syncing, onSync }: HeaderProps) {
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
