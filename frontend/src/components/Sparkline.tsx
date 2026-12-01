import type { PricePoint } from '../types'
import { formatPrice } from '../utils/format'

export function Sparkline({ points }: { points: PricePoint[] }) {
  const data = points.filter(
    (point): point is PricePoint & { priceCents: number } => point.priceCents !== null,
  )

  if (data.length < 2) {
    return (
      <p className="chart-empty">
        Aún no hay suficiente historial de precios. Las próximas sincronizaciones
        añadirán más puntos.
      </p>
    )
  }

  const width = 520
  const height = 200
  const padX = 14
  const padY = 26

  const prices = data.map((point) => point.priceCents)
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const span = max - min || 1
  const innerHeight = height - padY * 2

  const coords = data.map((point, index) => ({
    x: padX + (index / (data.length - 1)) * (width - padX * 2),
    y: height - padY - ((point.priceCents - min) / span) * innerHeight,
  }))

  const line = coords.map((coord) => `${coord.x.toFixed(1)},${coord.y.toFixed(1)}`).join(' ')
  const area = `${padX},${height - padY} ${line} ${width - padX},${height - padY}`
  const last = coords[coords.length - 1]

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Historial de precios">
        <defs>
          <linearGradient id="price-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff9900" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#ff9900" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((ratio) => (
          <line
            key={ratio}
            x1={padX}
            x2={width - padX}
            y1={padY + innerHeight * ratio}
            y2={padY + innerHeight * ratio}
            stroke="#22304a"
            strokeDasharray="4 6"
            strokeWidth="1"
          />
        ))}

        <polygon points={area} fill="url(#price-fill)" />
        <polyline
          points={line}
          fill="none"
          stroke="#ff9900"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx={last.x} cy={last.y} r="4.5" fill="#ffb43a" stroke="#0b1220" strokeWidth="2" />

        <text x={padX} y={padY - 10} className="chart-label">
          {formatPrice(max)}
        </text>
        <text x={padX} y={height - 6} className="chart-label">
          {formatPrice(min)}
        </text>
      </svg>
    </div>
  )
}
