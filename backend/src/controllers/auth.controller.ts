import { asyncHandler, parseOrThrow } from '../middleware/http'
import * as authService from '../services/auth.service'
import {
  changePasswordBody,
  forgotPasswordBody,
  loginBody,
  registerBody,
  resetPasswordBody,
  updateProfileBody,
} from '../validators/schemas'

export const register = asyncHandler(async (req, res) => {
  const payload = parseOrThrow(registerBody, req.body)
  res.status(201).json(await authService.register(payload))
})

export const login = asyncHandler(async (req, res) => {
  const payload = parseOrThrow(loginBody, req.body)
  res.json(await authService.login(payload))
})

export const me = asyncHandler(async (req, res) => {
  res.json(await authService.getById(req.userId!))
})

export const updateProfile = asyncHandler(async (req, res) => {
  const payload = parseOrThrow(updateProfileBody, req.body)
  res.json(await authService.updateProfile(req.userId!, payload))
})

export const changePassword = asyncHandler(async (req, res) => {
  const payload = parseOrThrow(changePasswordBody, req.body)
  res.json(await authService.changePassword(req.userId!, payload))
})

export const forgotPassword = asyncHandler(async (req, res) => {
  const payload = parseOrThrow(forgotPasswordBody, req.body)
  res.json(await authService.requestPasswordReset(payload.identifier))
})

export const resetPassword = asyncHandler(async (req, res) => {
  const payload = parseOrThrow(resetPasswordBody, req.body)
  res.json(await authService.resetPassword(payload))
})