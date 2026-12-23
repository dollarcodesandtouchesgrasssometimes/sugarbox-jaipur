import { useSyncExternalStore } from 'react'
import { features } from '@/config/features'

/** Every sound is synthesised here, so there are no audio files to license. Off until the visitor turns it on. */
const KEY = 'sugarbox:sound'
let ctx: AudioContext | null = null
let on = false
try { on = features.enableSound && localStorage.getItem(KEY) === 'on' } catch { /* storage blocked: stay silent */ }
const listeners = new Set<() => void>()

function noise(c: AudioContext, at: number, length: number, type: BiquadFilterType, from: number, to: number, gain: number) {
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * length), c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const src = c.createBufferSource(), filter = c.createBiquadFilter(), g = c.createGain()
  src.buffer = buffer; filter.type = type; filter.frequency.setValueAtTime(from, at); filter.frequency.exponentialRampToValueAtTime(to, at + length)
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(gain, at + length * 0.18); g.gain.exponentialRampToValueAtTime(0.0001, at + length)
  src.connect(filter).connect(g).connect(c.destination); src.start(at)
}
function tone(c: AudioContext, at: number, f: number, length: number, gain: number) {
  const o = c.createOscillator(), g = c.createGain()
  o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(0.0001, at + length)
  o.connect(g).connect(c.destination); o.start(at); o.stop(at + length)
}
const recipes = {
  swap: (c: AudioContext, t: number) => noise(c, t, 0.55, 'bandpass', 260, 900, 0.05),
  snap: (c: AudioContext, t: number) => { noise(c, t, 0.05, 'highpass', 2600, 1400, 0.16); tone(c, t, 190, 0.07, 0.07) },
  crunch: (c: AudioContext, t: number) => { for (let i = 0; i < 9; i++) noise(c, t + i * 0.028 + Math.random() * 0.02, 0.04, 'bandpass', 1100 + Math.random() * 1500, 700, 0.09) },
  box: (c: AudioContext, t: number) => { noise(c, t, 0.32, 'lowpass', 900, 260, 0.08); noise(c, t + 0.05, 0.2, 'highpass', 3000, 5200, 0.018) },
  add: (c: AudioContext, t: number) => { tone(c, t, 523, 0.22, 0.045); tone(c, t + 0.08, 784, 0.34, 0.04) },
}
export function play(name: keyof typeof recipes) {
  if (!on) return
  ctx ??= new AudioContext()
  void ctx.resume()
  recipes[name](ctx, ctx.currentTime + 0.01)
}
export function toggleSound() {
  on = !on
  try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch { /* preference lasts for this visit */ }
  listeners.forEach((l) => l())
  if (on) play('add')
}
export const useSound = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => on)
