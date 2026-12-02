import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { api, ApiError } from '../api/client'
import type { AuthSession } from '../types'
import { CheckCircleIcon, CloseIcon, KeyIcon, UserIcon } from './icons'

type AuthView = 'login' | 'register' | 'forgot' | 'reset'

interface AuthModalProps {
  initialView?: AuthView
  resetToken?: string
  onClose: () => void
  onAuthenticated: (session: AuthSession) => void
}

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,24}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function AuthModal({
  initialView = 'login',
  resetToken,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [view, setView] = useState<AuthView>(resetToken ? 'reset' : initialView)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const [identifier, setIdentifier] = useState('')
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [recoveryToken, setRecoveryToken] = useState(resetToken ?? '')
  const [recoverySent, setRecoverySent] = useState(false)
  const [resetDone, setResetDone] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  function switchView(next: AuthView) {
    setView(next)
    setError('')
    setShowPassword(false)
    if (next !== 'forgot') setRecoverySent(false)
    if (next !== 'reset') setResetDone(false)
    if (next !== 'login') {
      setPassword('')
      setConfirm('')
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setError('')

    if (view === 'register' && !USERNAME_PATTERN.test(username.trim())) {
      setError('El usuario debe tener 3-24 caracteres: letras, números, punto, guion o guion bajo')
      return
    }
    if ((view === 'register' || view === 'reset') && email && !EMAIL_PATTERN.test(email.trim())) {
      setError('Ingresa un correo válido')
      return
    }
    if ((view === 'register' || view === 'reset') && password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres')
      return
    }
    if ((view === 'register' || view === 'reset') && password !== confirm) {
      setError('Las contraseñas no coinciden')
      return
    }

    setBusy(true)
    try {
      if (view === 'login') {
        const session = await api.login({ identifier, password })
        onAuthenticated(session)
      } else if (view === 'register') {
        const session = await api.register({
          name,
          username: username.trim(),
          email: email.trim(),
          password,
        })
        onAuthenticated(session)
      } else if (view === 'forgot') {
        const result = await api.forgotPassword(identifier)
        setRecoveryToken(result.resetToken ?? '')
        setRecoverySent(true)
      } else {
        await api.resetPassword({ token: recoveryToken, password })
        setResetDone(true)
      }
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Algo salió mal, intenta de nuevo')
    } finally {
      setBusy(false)
    }
  }

  const passwordType = showPassword ? 'text' : 'password'

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <section
        className="modal auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-header">
          <div className="auth-heading">
            <span className="auth-mark">
              {view === 'forgot' || view === 'reset' ? <KeyIcon /> : <UserIcon />}
            </span>
            <div>
              <h2 id="auth-title">
                {view === 'login' && 'Iniciar sesión'}
                {view === 'register' && 'Crear cuenta'}
                {view === 'forgot' && 'Recuperar contraseña'}
                {view === 'reset' && 'Nueva contraseña'}
              </h2>
              <p className="modal-sub">
                {view === 'login' && 'Accede con tu usuario o correo'}
                {view === 'register' && 'Usuario, correo y contraseña seguro'}
                {view === 'forgot' && 'Te ayudamos a volver a entrar'}
                {view === 'reset' && 'Define una contraseña nueva'}
              </p>
            </div>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar">
            <CloseIcon />
          </button>
        </header>

        {view !== 'reset' || !resetDone ? (
          <div className="auth-tabs" role="tablist" aria-label="Cuenta">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'login'}
              className={view === 'login' ? 'active' : undefined}
              onClick={() => switchView('login')}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'register'}
              className={view === 'register' ? 'active' : undefined}
              onClick={() => switchView('register')}
            >
              Crear cuenta
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'forgot' || view === 'reset'}
              className={view === 'forgot' || view === 'reset' ? 'active' : undefined}
              onClick={() => switchView('forgot')}
            >
              Olvidé mi clave
            </button>
          </div>
        ) : null}

        {resetDone ? (
          <div className="auth-success">
            <CheckCircleIcon className="auth-success-icon" />
            <h3>Contraseña actualizada</h3>
            <p>Ya puedes iniciar sesión con tu nueva contraseña.</p>
            <button type="button" className="btn btn-primary" onClick={() => switchView('login')}>
              Ir a iniciar sesión
            </button>
          </div>
        ) : recoverySent ? (
          <div className="auth-success">
            <CheckCircleIcon className="auth-success-icon" />
            <h3>Revisa tu correo</h3>
            <p>
              Si <strong>{identifier.trim()}</strong> corresponde a una cuenta, enviamos un enlace
              para restablecer la contraseña (válido 30 minutos).
            </p>
            {recoveryToken ? (
              <>
                <p className="auth-note">
                  Sin SMTP configurado en este entorno, el enlace se generó directamente: puedes
                  continuar ahora.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setRecoverySent(false)
                    setRecoveryToken(recoveryToken)
                    setView('reset')
                  }}
                >
                  Continuar al restablecimiento
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-ghost" onClick={() => switchView('login')}>
                Volver a iniciar sesión
              </button>
            )}
          </div>
        ) : (
          <form className="auth-form" onSubmit={(event) => void submit(event)}>
            {view === 'login' && (
              <>
                <label className="field">
                  <span>Usuario o correo</span>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    placeholder="tu.usuario o tu@correo.com"
                    autoComplete="username"
                    autoFocus
                    required
                  />
                </label>
                <label className="field">
                  <span>Contraseña</span>
                  <div className="password-field">
                    <input
                      type={passwordType}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Tu contraseña"
                      autoComplete="current-password"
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
                <div className="auth-row">
                  <button
                    type="button"
                    className="link-button"
                    onClick={() => switchView('forgot')}
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
              </>
            )}

            {view === 'register' && (
              <>
                <div className="auth-grid">
                  <label className="field">
                    <span>Nombre</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Tu nombre"
                      autoComplete="name"
                      required
                    />
                  </label>
                  <label className="field">
                    <span>Usuario</span>
                    <input
                      type="text"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      placeholder="ej. will.hardware"
                      autoComplete="username"
                      minLength={3}
                      maxLength={24}
                      required
                    />
                  </label>
                </div>
                <label className="field">
                  <span>Correo electrónico</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="tu@correo.com"
                    autoComplete="email"
                    required
                  />
                </label>
                <div className="auth-grid">
                  <label className="field">
                    <span>Contraseña</span>
                    <div className="password-field">
                      <input
                        type={passwordType}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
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
                      value={confirm}
                      onChange={(event) => setConfirm(event.target.value)}
                      placeholder="Repite la contraseña"
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />
                  </label>
                </div>
                <p className="auth-hint">
                  Usaremos tu correo solo para la cuenta y el contacto de tus pedidos.
                </p>
              </>
            )}

            {view === 'forgot' && (
              <>
                <label className="field">
                  <span>Usuario o correo</span>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    placeholder="tu.usuario o tu@correo.com"
                    autoComplete="username"
                    autoFocus
                    required
                  />
                </label>
                <p className="auth-hint">
                  Te enviaremos un enlace de restablecimiento. Si no tienes correo configurado en
                  este entorno, podrás continuar directamente.
                </p>
              </>
            )}

            {view === 'reset' && (
              <>
                <label className="field">
                  <span>Token de recuperación</span>
                  <input
                    type="text"
                    value={recoveryToken}
                    onChange={(event) => setRecoveryToken(event.target.value)}
                    placeholder="Pega el token del enlace"
                    required
                  />
                </label>
                <div className="auth-grid">
                  <label className="field">
                    <span>Nueva contraseña</span>
                    <div className="password-field">
                      <input
                        type={passwordType}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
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
                    <span>Confirmar</span>
                    <input
                      type={passwordType}
                      value={confirm}
                      onChange={(event) => setConfirm(event.target.value)}
                      placeholder="Repite la contraseña"
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />
                  </label>
                </div>
              </>
            )}

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <div className="auth-actions">
              {view !== 'login' && (
                <button type="button" className="btn btn-ghost" onClick={() => switchView('login')}>
                  Volver
                </button>
              )}
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy
                  ? 'Procesando…'
                  : view === 'login'
                    ? 'Entrar'
                    : view === 'register'
                      ? 'Crear cuenta'
                      : view === 'forgot'
                        ? 'Enviar enlace'
                        : 'Guardar contraseña'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}