import type { DashboardStats } from '../types'
import { timeAgo } from '../utils/format'

interface StatItem {
  label: string
  value: string
  accent: 'neutral' | 'success' | 'danger'
  small?: boolean
}

export function StatsBar({ stats }: { stats: DashboardStats | null }) {
  const items: StatItem[] = [
    {
      label: 'Productos en catálogo',
      value: stats ? String(stats.total) : '—',
      accent: 'neutral',
    },
    {
      label: 'En stock',
      value: stats ? String(stats.inStock) : '—',
      accent: 'success',
    },
    {
      label: 'Agotados',
      value: stats ? String(stats.outOfStock) : '—',
      accent: 'danger',
    },
    {
      label: 'Última actualización',
      value: timeAgo(stats?.lastSyncAt ?? null),
      accent: 'neutral',
      small: true,
    },
  ]

  return (
    <section className="stats-bar">
      {items.map((item) => (
        <article key={item.label} className={`stat-card stat-${item.accent}`}>
          <span className="stat-label">{item.label}</span>
          <span className={`stat-value${item.small ? ' stat-value-small' : ''}`}>
            {item.value}
          </span>
        </article>
      ))}
    </section>
  )
}
