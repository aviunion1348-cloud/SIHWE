/*
 * A* over the packed Jaipur graph with a binary heap and a spatial hash for
 * snapping. Everything is allocation light: the open set reuses two typed
 * arrays across calls, which keeps a corridor replan under 20 ms on the
 * hardware we actually have in the control room.
 */

import type { Graph } from './atlas'
import { haversine, type LatLng } from './geo'

/* ---------- spatial hash for nearest node lookup ---------- */

const CELL = 0.004 // ~440 m
type Bucket = Map<number, number[]>
const hashes = new WeakMap<Graph, Bucket>()

function keyOf(lat: number, lng: number): number {
  const r = Math.floor(lat / CELL)
  const c = Math.floor(lng / CELL)
  return r * 100000 + c
}

function bucketOf(g: Graph): Bucket {
  let b = hashes.get(g)
  if (!b) {
    b = new Map()
    for (let i = 0; i < g.count; i += 1) {
      const k = keyOf(g.lat[i], g.lon[i])
      const arr = b.get(k)
      if (arr) arr.push(i)
      else b.set(k, [i])
    }
    hashes.set(g, b)
  }
  return b
}

export function nearestNode(g: Graph, p: LatLng, maxRings = 6): number {
  const b = bucketOf(g)
  const r0 = Math.floor(p.lat / CELL)
  const c0 = Math.floor(p.lng / CELL)
  let best = -1
  let bestD = Infinity
  for (let ring = 0; ring <= maxRings; ring += 1) {
    for (let dr = -ring; dr <= ring; dr += 1) {
      for (let dc = -ring; dc <= ring; dc += 1) {
        if (ring > 0 && Math.abs(dr) !== ring && Math.abs(dc) !== ring) continue
        const arr = b.get((r0 + dr) * 100000 + (c0 + dc))
        if (!arr) continue
        for (const i of arr) {
          const d = haversine(p, { lat: g.lat[i], lng: g.lon[i] })
          if (d < bestD) { bestD = d; best = i }
        }
      }
    }
    if (best >= 0 && ring >= 1) break
  }
  return best
}

/* ---------- binary heap keyed on f score ---------- */

class Heap {
  private id: Int32Array
  private f: Float64Array
  private n = 0
  constructor(cap: number) {
    this.id = new Int32Array(cap)
    this.f = new Float64Array(cap)
  }
  get size(): number { return this.n }
  clear(): void { this.n = 0 }
  push(v: number, f: number): void {
    if (this.n >= this.id.length) {
      const ni = new Int32Array(this.id.length * 2)
      const nf = new Float64Array(this.f.length * 2)
      ni.set(this.id); nf.set(this.f)
      this.id = ni; this.f = nf
    }
    let i = this.n
    this.id[i] = v; this.f[i] = f; this.n += 1
    while (i > 0) {
      const p = (i - 1) >> 1
      if (this.f[p] <= this.f[i]) break
      this.swap(p, i); i = p
    }
  }
  pop(): number {
    const top = this.id[0]
    this.n -= 1
    if (this.n > 0) {
      this.id[0] = this.id[this.n]; this.f[0] = this.f[this.n]
      let i = 0
      for (;;) {
        const l = i * 2 + 1
        const r = l + 1
        let s = i
        if (l < this.n && this.f[l] < this.f[s]) s = l
        if (r < this.n && this.f[r] < this.f[s]) s = r
        if (s === i) break
        this.swap(s, i); i = s
      }
    }
    return top
  }
  private swap(a: number, b: number): void {
    const ti = this.id[a]; this.id[a] = this.id[b]; this.id[b] = ti
    const tf = this.f[a]; this.f[a] = this.f[b]; this.f[b] = tf
  }
}

export type RouteStep = { name: string; metres: number; seconds: number }

export type Route = {
  points: LatLng[]
  nodes: number[]
  metres: number
  seconds: number
  steps: RouteStep[]
  expanded: number
}

type Scratch = {
  g: Float64Array
  came: Int32Array
  cameEdge: Int32Array
  stamp: Int32Array
  epoch: number
  heap: Heap
}

const scratches = new WeakMap<Graph, Scratch>()

function scratchOf(g: Graph): Scratch {
  let s = scratches.get(g)
  if (!s) {
    s = {
      g: new Float64Array(g.count),
      came: new Int32Array(g.count),
      cameEdge: new Int32Array(g.count),
      stamp: new Int32Array(g.count),
      epoch: 0,
      heap: new Heap(1 << 14)
    }
    scratches.set(g, s)
  }
  return s
}

export type RouteOptions = {
  /* multiplier < 1 makes an edge cheaper. Used to model a corridor where the
   * signals are already locked green for the responder. */
  edgeBias?: (edgeIndex: number, toNode: number) => number
  /* hard ceiling on expansions so a pathological request cannot wedge the UI */
  maxExpand?: number
}

/* Fastest realistic surface speed in the pilot area, used to keep the A*
 * heuristic admissible. 80 km/h on the ring road. */
const H_SPEED = 80 / 3.6

export function route(g: Graph, from: number, to: number, opt: RouteOptions = {}): Route | null {
  if (from < 0 || to < 0) return null
  const s = scratchOf(g)
  s.epoch += 1
  const ep = s.epoch
  const h = (i: number) =>
    haversine({ lat: g.lat[i], lng: g.lon[i] }, { lat: g.lat[to], lng: g.lon[to] }) / H_SPEED

  s.heap.clear()
  s.g[from] = 0
  s.came[from] = -1
  s.cameEdge[from] = -1
  s.stamp[from] = ep
  s.heap.push(from, h(from))

  const cap = opt.maxExpand ?? 400000
  let expanded = 0
  let found = false

  while (s.heap.size > 0) {
    const cur = s.heap.pop()
    if (cur === to) { found = true; break }
    expanded += 1
    if (expanded > cap) break
    const gc = s.g[cur]
    for (let e = g.head[cur]; e !== -1; e = g.next[e]) {
      const nb = g.to[e]
      const bias = opt.edgeBias ? opt.edgeBias(e, nb) : 1
      const cand = gc + g.cost[e] * bias
      if (s.stamp[nb] !== ep || cand < s.g[nb]) {
        s.stamp[nb] = ep
        s.g[nb] = cand
        s.came[nb] = cur
        s.cameEdge[nb] = e
        s.heap.push(nb, cand + h(nb))
      }
    }
  }

  if (!found && s.stamp[to] !== ep) return null

  const nodes: number[] = []
  const edgesUsed: number[] = []
  for (let v = to; v !== -1; v = s.came[v]) {
    nodes.push(v)
    if (s.cameEdge[v] >= 0) edgesUsed.push(s.cameEdge[v])
    if (v === from) break
  }
  nodes.reverse()
  edgesUsed.reverse()

  const points = nodes.map(i => ({ lat: g.lat[i], lng: g.lon[i] }))
  let metres = 0
  let seconds = 0
  const steps: RouteStep[] = []
  let runName = ''
  let runM = 0
  let runS = 0
  for (const e of edgesUsed) {
    metres += g.dist[e]
    seconds += g.cost[e]
    const nm = g.wayName[e] >= 0 ? g.names[g.wayName[e]] : 'unnamed link'
    if (nm === runName) { runM += g.dist[e]; runS += g.cost[e] }
    else {
      if (runName) steps.push({ name: runName, metres: runM, seconds: runS })
      runName = nm; runM = g.dist[e]; runS = g.cost[e]
    }
  }
  if (runName) steps.push({ name: runName, metres: runM, seconds: runS })

  return { points, nodes, metres, seconds, steps, expanded }
}

export function routeBetween(g: Graph, a: LatLng, b: LatLng, opt?: RouteOptions): Route | null {
  return route(g, nearestNode(g, a), nearestNode(g, b), opt)
}
