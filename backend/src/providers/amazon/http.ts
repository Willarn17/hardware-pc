import { AppError } from '../../lib/errors'

export async function fetchJson<T>(url: string, timeoutMs = 20000): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { accept: 'application/json' },
    })

    if (!response.ok) {
      throw new AppError(
        502,
        'PROVIDER_HTTP_ERROR',
        `El proveedor de datos respondió con estado ${response.status}`,
      )
    }

    return (await response.json()) as T
  } catch (error) {
    if (error instanceof AppError) throw error
    throw new AppError(
      502,
      'PROVIDER_UNREACHABLE',
      'No se pudo contactar al proveedor de datos de Amazon',
    )
  } finally {
    clearTimeout(timer)
  }
}
