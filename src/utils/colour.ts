/** Cream on dark colours, chocolate on light ones. */
export function inkOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return (r * 299 + g * 587 + b * 114) / 1000 > 140 ? '#301914' : '#fff5e6'
}
