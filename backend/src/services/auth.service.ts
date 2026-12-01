import { createHash, randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import type { User } from '@prisma/client'
import { env } from '../config/env'
import { AppError } from '../lib/errors'
import { prisma } from '../lib/prisma'
import { logger } from '../lib/logger'

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000
const BCRYPT_ROUNDS = 10

export interface PublicUser {
  id: string
  name: string
  username: string
  email: string
  role: User['role']
  createdAt: Date
  lastLoginAt: Date | null
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  }
}

function signToken(user: User) {
  return jwt.sign({ sub: user.id }, env.JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET)
    return typeof payload === 'object' && typeof payload.sub === 'string' ? payload.sub : null
  } catch {
    return null
  }
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

const normalizeUsername = (username: string) => username.trim().toLowerCase()
const normalizeEmail = (email: string) => email.trim().toLowerCase()

export async function register(input: {
  name: string
  username: string
  email: string
  password: string
}) {
  const username = normalizeUsername(input.username)
  const email = normalizeEmail(input.email)

  const existing = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
    select: { username: true, email: true },
  })
  if (existing) {
    throw new AppError(
      409,
      'ACCOUNT_EXISTS',
      existing.username === username
        ? 'Ese nombre de usuario ya está en uso'
        : 'Ya existe una cuenta con ese correo',
    )
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS)
  const user = await prisma.user.create({
    data: { name: input.name.trim(), username, email, passwordHash },
  })

  return { user: toPublicUser(user), token: signToken(user) }
}

export async function login(input: { identifier: string; password: string }) {
  const identifier = input.identifier.trim()
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ username: identifier.toLowerCase() }, { email: identifier.toLowerCase() }],
    },
  })

  const passwordOk = user ? await bcrypt.compare(input.password, user.passwordHash) : false
  if (!user || !passwordOk) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Usuario o contraseña incorrectos')
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  })

  return { user: toPublicUser(updated), token: signToken(updated) }
}

export async function getById(id: string) {
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) throw new AppError(401, 'UNAUTHORIZED', 'La sesión no es válida')
  return toPublicUser(user)
}

export async function updateProfile(id: string, input: { name?: string; email?: string }) {
  const data: { name?: string; email?: string } = {}
  if (input.name !== undefined) data.name = input.name.trim()

  if (input.email !== undefined) {
    const email = normalizeEmail(input.email)
    const taken = await prisma.user.findFirst({
      where: { email, NOT: { id } },
      select: { id: true },
    })
    if (taken) throw new AppError(409, 'EMAIL_TAKEN', 'Ese correo ya está registrado')
    data.email = email
  }

  const user = await prisma.user.update({ where: { id }, data })
  return toPublicUser(user)
}

export async function changePassword(
  id: string,
  input: { currentPassword: string; newPassword: string },
) {
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) throw new AppError(401, 'UNAUTHORIZED', 'La sesión no es válida')

  const ok = await bcrypt.compare(input.currentPassword, user.passwordHash)
  if (!ok) throw new AppError(400, 'INVALID_PASSWORD', 'La contraseña actual no es correcta')

  const passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS)
  await prisma.user.update({
    where: { id },
    data: { passwordHash, resetTokenHash: null, resetTokenExpiresAt: null },
  })
  return { ok: true }
}

export async function requestPasswordReset(identifier: string) {
  const value = identifier.trim().toLowerCase()
  const user = await prisma.user.findFirst({
    where: { OR: [{ username: value }, { email: value }] },
  })

  if (!user) return { ok: true as const }

  const token = randomBytes(32).toString('hex')
  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetTokenHash: hashToken(token),
      resetTokenExpiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    },
  })

  // Sin SMTP configurado, el token se registra en el servidor y (en desarrollo)
  // se devuelve para poder completar el flujo desde la interfaz.
  logger.info(`Recuperación de contraseña para ${user.email}: token ${token}`)
  return {
    ok: true as const,
    resetToken: env.AUTH_EXPOSE_RESET_TOKEN ? token : undefined,
    expiresInMinutes: RESET_TOKEN_TTL_MS / 60_000,
  }
}

export async function resetPassword(input: { token: string; password: string }) {
  const user = await prisma.user.findFirst({
    where: {
      resetTokenHash: hashToken(input.token.trim()),
      resetTokenExpiresAt: { gt: new Date() },
    },
  })
  if (!user) {
    throw new AppError(400, 'INVALID_RESET_TOKEN', 'El enlace no es válido o ya expiró')
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS)
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, resetTokenHash: null, resetTokenExpiresAt: null },
  })
  return { ok: true as const }
}