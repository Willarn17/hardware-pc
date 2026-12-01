import type { StockFilter } from '../types'
import { PlusIcon, SearchIcon } from './icons'

interface ToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  status: StockFilter
  onStatusChange: (status: StockFilter) => void
  category: string
  onCategoryChange: (category: string) => void
  categories: Array<{ name: string; count: number }>
  identifier: string
  onIdentifierChange: (value: string) => void
  onAdd: () => void
  adding: boolean
}

const FILTERS: Array<{ value: StockFilter; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'in_stock', label: 'En stock' },
  { value: 'out_of_stock', label: 'Agotados' },
]

export function Toolbar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  category,
  onCategoryChange,
  categories,
  identifier,
  onIdentifierChange,
  onAdd,
  adding,
}: ToolbarProps) {
  return (
    <section className="toolbar">
      <div className="toolbar-row">
        <label className="search-field">
          <SearchIcon />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar por nombre, marca, categoría o ASIN"
            aria-label="Buscar productos"
          />
        </label>

        <div className="segmented" role="group" aria-label="Filtrar por stock">
          {FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={status === filter.value ? 'active' : ''}
              onClick={() => onStatusChange(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="category-chips" role="group" aria-label="Filtrar por categoría">
        <button
          type="button"
          className={category === '' ? 'active' : ''}
          onClick={() => onCategoryChange('')}
        >
          Todas
        </button>
        {categories.map((item) => (
          <button
            key={item.name}
            type="button"
            className={category === item.name ? 'active' : ''}
            onClick={() => onCategoryChange(category === item.name ? '' : item.name)}
          >
            {item.name}
            <span className="chip-count">{item.count}</span>
          </button>
        ))}
      </div>

      <form
        className="toolbar-row add-row"
        onSubmit={(event) => {
          event.preventDefault()
          onAdd()
        }}
      >
        <input
          value={identifier}
          onChange={(event) => onIdentifierChange(event.target.value)}
          placeholder="ASIN o URL de Amazon (ej. B08N5WRWNW)"
          aria-label="ASIN o URL de Amazon"
        />
        <button
          type="submit"
          className="btn btn-secondary"
          disabled={adding || !identifier.trim()}
        >
          <PlusIcon />
          {adding ? 'Añadiendo…' : 'Añadir ASIN'}
        </button>
      </form>
    </section>
  )
}
