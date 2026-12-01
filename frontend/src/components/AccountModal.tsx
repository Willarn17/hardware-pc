import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { api, ApiError } from '../api/client'
import type { AuthUser } from '../types'
import { formatDateTime } from '../utils/format'
import { CheckCircleIcon, CloseIcon, KeyIcon, UserIcon } from './icons'

type AccountTab = 'profile' | 'security'

interface AccountModalProps {
  user: AuthUser
  initialTab: AccountTab
  onClose: () => void
  onUpdated: (user: AuthUser) => void
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function AccountModal({ user, initialTab, onClose, onUpdated }: AccountModalProps) {
  const [tab, setTab] = useState<AccountTab>(initialTab)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  useEffect(() => {
    setName(user.name)
    setEmail(user.email)
  }, [user])

  function switchTab(next: AccountTab) {
    setTab(next)
    setError('')
    setNotice('')
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savingProfile) return
    setError('')
    setNotice('')

    if (name.trim().length < 2) {
      setError('Ingresa tu nombre')
      return
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Ingresa un correo válido')
      return
    }

    setSavingProfile(true)
    try {
      const updated = await api.updateProfile({ name: name.trim(), email: email.trim() })
      onUpdated(updated)
      setNotice('Datos actualizados')
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'No se pudo guardar el perfil')
    } finally {
      setSavingProfile(false)
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savingPassword) return
    setError('')
    setNotice('')

    if (newPassword.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    setSavingPassword(true)
    try {
      await api.changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setNotice('Contraseña actualizada')
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'No se pudo cambiar la contraseña')
    } finally {
      setSavingPassword(false)
    }
  }

  const passwordType = showPassword ? 'text' : 'password'

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <section
        className="modal auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-header">
          <div className="auth-heading">
            <span className="auth-mark">
              {tab === 'profile' ? <UserIcon /> : <KeyIcon />}
            </span>
            <div>
              <h2 id="account-title">Mi cuenta</h2>
              <p className="modal-sub">@{user.username} · {user.role === 'ADMIN' ? 'Administrador' : 'Usuario'}</p>
            </div>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar">
            <CloseIcon />
          </button>
        </header>

        <div className="auth-tabs" role="tablist" aria-label="Mi cuenta">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'profile'}
            className={tab === 'profile' ? 'active' : undefined}
            onClick={() => switchTab('profile')}
          >
            Perfil
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'security'}
            className={tab === 'security' ? 'active' : undefined}
            onClick={() => switchTab('security')}
          >
            Seguridad
          </button>
        </div>

        {tab === 'profile' ? (
          <form className="auth-form" onSubmit={(event) => void saveProfile(event)}>
            <label className="field">
              <span>Nombre</span>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={120}
                required
              />
            </label>
            <label className="field">
              <span>Usuario</span>
              <input type="text" value={`@${user.username}`} disabled />
            </label>
            <label className="field">
              <span>Correo electrónico</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={200}
                required
              />
            </label>
            <p className="auth-hint">Miembro desde {formatDateTime(user.createdAt)}.</p>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="auth-success-inline">
                <CheckCircleIcon /> {notice}
              </p>
            )}

            <div className="auth-actions">
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                {savingProfile ? 'Guardando…' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        ) : (
          <form className="auth-form" onSubmit={(event) => void savePassword(event)}>
            <label className="field">
              <span>Contraseña actual</span>
              <input
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </label>
            <div className="auth-grid">
              <label className="field">
                <span>Nueva contraseña</span>
                <div className="password-field">
                  <input
                    type={passwordType}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((value) => !value)}
                  >
                    {showPassword ? 'Ocultar' : 'Ver'}
                  </button>
                </div>
              </label>
              <label className="field">
                <span>Confirmar contraseña</span>
                <input
                  type={passwordType}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </label>
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="auth-success-inline">
                <CheckCircleIcon /> {notice}
              </p>
            )}

            <div className="auth-actions">
              <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                {savingPassword ? 'Guardando…' : 'Cambiar contraseña'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}