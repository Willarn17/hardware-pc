export function extractAsin(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  const plain = trimmed.toUpperCase()
  if (/^[A-Z0-9]{10}$/.test(plain)) return plain

  const match = trimmed.match(/\/(?:dp|gp\/product|gp\/aw\/d|d)\/([A-Z0-9]{10})(?:[/?#]|$)/i)
  return match ? match[1].toUpperCase() : null
}
