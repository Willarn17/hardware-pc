import { useEffect, useRef, useState } from 'react'
import type { AuthUser } from '../types'
import { ChevronDownIcon, KeyIcon, LogoutIcon, UserIcon } from './icons'

interface AccountMenuProps {
  user: AuthUser | null
  onOpenAuth: () => void
  onOpenAccount: (tab: 'profile' | 'security') => void
  onLogout: () => void
}

const initials = (user: AuthUser) =>
  user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

export function AccountMenu({ user, onOpenAuth, onOpenAccount, onLogout }: AccountMenuProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const handlePointer = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  if (!user) {
    return (
      <button type="button" className="btn btn-ghost account-trigger" onClick={onOpenAuth}>
        <UserIcon />
        Iniciar sesión
      </button>
    )
  }

  return (
    <div className="account" ref={containerRef}>
      <button
        type="button"
        className={`account-trigger logged-in${open ? ' open' : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="avatar">{initials(user)}</span>
        <span className="account-name">{user.name.split(' ')[0]}</span>
        <ChevronDownIcon className="account-caret" />
      </button>

      {open && (
        <div className="account-menu" role="menu">
          <div className="account-menu-header">
            <strong>{user.name}</strong>
            <span>@{user.username}</span>
            <span>{user.email}</span>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onOpenAccount('profile')
            }}
          >
            <UserIcon />
            Mi cuenta
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onOpenAccount('security')
            }}
          >
            <KeyIcon />
            Cambiar contraseña
          </button>
          <div className="account-menu-sep" />
          <button
            type="button"
            role="menuitem"
            className="danger"
            onClick={() => {
              setOpen(false)
              onLogout()
            }}
          >
            <LogoutIcon />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}