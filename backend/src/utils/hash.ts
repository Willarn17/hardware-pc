export function hashString(value: string): number {
  let result = 0x811c9dc5
  for (let i = 0; i < value.length; i++) {
    result ^= value.charCodeAt(i)
    result = Math.imul(result, 0x01000193) >>> 0
  }
  return result >>> 0
}
