const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/

export function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.trim()
  if (!HEX_COLOR_PATTERN.test(normalized)) {
    throw new Error(`Invalid hex color: ${hex}`)
  }
  return [
    Number.parseInt(normalized.slice(1, 3), 16),
    Number.parseInt(normalized.slice(3, 5), 16),
    Number.parseInt(normalized.slice(5, 7), 16),
  ]
}

function linearizeChannel(channel: number): number {
  const srgb = channel / 255
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance(hex: string): number {
  const [red, green, blue] = hexToRgb(hex)
  return (
    0.2126 * linearizeChannel(red) +
    0.7152 * linearizeChannel(green) +
    0.0722 * linearizeChannel(blue)
  )
}

export function contrastRatio(fgHex: string, bgHex: string): number {
  const foreground = relativeLuminance(fgHex)
  const background = relativeLuminance(bgHex)
  const lighter = Math.max(foreground, background)
  const darker = Math.min(foreground, background)
  return (lighter + 0.05) / (darker + 0.05)
}
