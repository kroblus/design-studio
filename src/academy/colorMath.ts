// Opaque 8-bit sRGB only. Compare thresholds before rounding.
// https://www.w3.org/TR/WCAG22/#dfn-relative-luminance
export type RGB = [number, number, number]
export function hex(color: RGB) {
  return (
    '#' +
    color
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  )
}
export function luminance(rgb: RGB) {
  const [r, g, b] = rgb.map((channel) => {
    const v = channel / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(fg: RGB, bg: RGB) {
  const a = luminance(fg),
    b = luminance(bg)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}
