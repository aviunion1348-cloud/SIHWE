/*
 * Sanjaya console audio bus.
 *
 * Every cue is synthesised at runtime through WebAudio. Nothing is fetched,
 * so the console keeps its acoustic feedback even on a node that has been
 * offline for a week. Levels are deliberately conservative: the loudest cue
 * peaks near -12 dBFS so a control room operator wearing a headset is not
 * assaulted when eight corridors settle at once.
 */

type Cue =
  | 'tick' | 'hover' | 'select' | 'confirm' | 'deny' | 'arm'
  | 'siren' | 'lock' | 'unlock' | 'sweep' | 'page' | 'heartbeat'
  | 'alarm' | 'chime' | 'whoosh' | 'clank' | 'radar' | 'boot'
  | 'keypress' | 'dispatch' | 'failover' | 'sign'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let muted = false
let unlocked = false

const listeners = new Set<(m: boolean) => void>()

function engine(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Impl = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!Impl) return null
    ctx = new Impl()
    master = ctx.createGain()
    master.gain.value = 0.5
    // A gentle shelf keeps the synthesised clicks from sounding brittle
    // on laptop speakers, which is what most demo rooms actually have.
    const shelf = ctx.createBiquadFilter()
    shelf.type = 'highshelf'
    shelf.frequency.value = 6200
    shelf.gain.value = -5
    master.connect(shelf)
    shelf.connect(ctx.destination)
  }
  return ctx
}

export function primeAudio(): void {
  const c = engine()
  if (!c) return
  if (c.state === 'suspended') void c.resume()
  unlocked = true
}

export function isMuted(): boolean { return muted }

export function setMuted(next: boolean): void {
  muted = next
  if (master) master.gain.value = next ? 0 : 0.5
  listeners.forEach(fn => fn(next))
}

export function onMuteChange(fn: (m: boolean) => void): () => void {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}

function envelope(dur: number, peak: number, attack = 0.006): GainNode | null {
  const c = engine()
  if (!c) return null
  const g = c.createGain()
  const t = c.currentTime
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  g.connect(master as GainNode)
  return g
}

function blip(freq: number, dur: number, peak: number, type: OscillatorType = 'sine', slideTo?: number): void {
  const c = engine()
  if (!c || muted || !unlocked) return
  const g = envelope(dur, peak)
  if (!g) return
  const o = c.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(freq, c.currentTime)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur)
  o.connect(g)
  o.start()
  o.stop(c.currentTime + dur + 0.02)
}

function noise(dur: number, peak: number, band: number, q = 1): void {
  const c = engine()
  if (!c || muted || !unlocked) return
  const frames = Math.floor(c.sampleRate * dur)
  const buf = c.createBuffer(1, frames, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < frames; i += 1) {
    // Slight decay baked into the buffer avoids a rectangular tail.
    d[i] = (Math.random() * 2 - 1) * (1 - i / frames)
  }
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = band
  f.Q.value = q
  const g = envelope(dur, peak, 0.004)
  if (!g) return
  src.connect(f)
  f.connect(g)
  src.start()
}

function chord(freqs: number[], dur: number, peak: number, type: OscillatorType = 'triangle'): void {
  freqs.forEach((f, i) => window.setTimeout(() => blip(f, dur, peak, type), i * 42))
}

export function cue(name: Cue): void {
  if (muted || !unlocked) return
  switch (name) {
    case 'tick': blip(2100, 0.028, 0.05, 'square'); break
    case 'hover': blip(1420, 0.038, 0.032, 'sine'); break
    case 'keypress': blip(1750, 0.022, 0.04, 'square'); break
    case 'select': blip(880, 0.07, 0.09, 'triangle', 1320); break
    case 'confirm': chord([784, 1046, 1568], 0.19, 0.075); break
    case 'deny': blip(300, 0.22, 0.11, 'sawtooth', 128); break
    case 'arm': blip(520, 0.13, 0.08, 'square', 900); noise(0.09, 0.03, 2400); break
    case 'lock': blip(1180, 0.1, 0.08, 'square'); window.setTimeout(() => blip(1560, 0.13, 0.07, 'square'), 78); break
    case 'unlock': blip(1560, 0.1, 0.06, 'square', 900); break
    case 'sweep': noise(0.5, 0.045, 1500, 0.7); break
    case 'whoosh': noise(0.62, 0.055, 780, 0.5); break
    case 'clank': noise(0.13, 0.07, 320, 2.4); break
    case 'radar': blip(1900, 0.16, 0.05, 'sine', 620); break
    case 'heartbeat': blip(148, 0.11, 0.06, 'sine'); window.setTimeout(() => blip(112, 0.14, 0.045, 'sine'), 155); break
    case 'page': chord([1046, 1318], 0.14, 0.07, 'sine'); break
    case 'chime': chord([1318, 1760, 2093], 0.3, 0.06, 'sine'); break
    case 'sign': blip(2400, 0.05, 0.04, 'sine'); window.setTimeout(() => blip(3100, 0.06, 0.032, 'sine'), 52); break
    case 'dispatch': chord([622, 831, 1108, 1479], 0.22, 0.08, 'triangle'); noise(0.3, 0.03, 1800); break
    case 'failover': blip(420, 0.18, 0.08, 'sawtooth', 880); window.setTimeout(() => chord([880, 1174], 0.18, 0.06), 190); break
    case 'boot': chord([392, 523, 659, 784, 1046], 0.42, 0.055, 'sine'); break
    case 'alarm':
      for (let i = 0; i < 3; i += 1) window.setTimeout(() => blip(1046, 0.13, 0.085, 'square', 740), i * 190)
      break
    case 'siren':
      for (let i = 0; i < 5; i += 1) {
        window.setTimeout(() => blip(i % 2 ? 700 : 1080, 0.24, 0.075, 'sawtooth', i % 2 ? 1080 : 700), i * 235)
      }
      break
  }
}

/* Convenience wrappers used by JSX props so components stay readable. */
export const onHover = () => cue('hover')
export const onPick = () => cue('select')
