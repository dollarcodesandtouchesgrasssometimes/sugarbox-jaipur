export interface Spin { angle: number; speed: number; target: number | null }
const TURN = Math.PI * 2
/** One full turn takes this long while the pointer is on the cookie, in seconds */
export const TURN_SECONDS = 5.5

/**
 * Moves the cookie on by `dt` seconds. Held: picks up speed within about 250 ms and keeps turning. Let go: slows down and
 * settles on the nearest angle that looks like `rest`, never unwinding whole turns. Returns true while it is still moving.
 */
export function spinStep(s: Spin, held: boolean, rest: number, dt: number): boolean {
  if (held) { s.target = null; s.speed += (TURN / TURN_SECONDS - s.speed) * (1 - Math.exp(-12 * dt)); s.angle += s.speed * dt; return true }
  // where it would coast to by itself decides which way round is nearest
  s.target ??= rest + TURN * Math.round((s.angle + s.speed * 0.3 - rest) / TURN)
  const w = 4.2, gap = s.angle - s.target
  if (Math.abs(gap) < 0.0015 && Math.abs(s.speed) < 0.01) { const moved = s.angle !== rest; s.angle = rest; s.speed = 0; s.target = null; return moved }
  // critically damped, solved exactly, so the refresh rate makes no difference
  const c = s.speed + w * gap, e = Math.exp(-w * dt)
  s.angle = s.target + (gap + c * dt) * e; s.speed = (s.speed - w * c * dt) * e
  return true
}
