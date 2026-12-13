export function normalizeMenuName(value: string): string {
  return value.replace(/[\r\n]+/g, ' ')
}
