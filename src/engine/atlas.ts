/*
 * Atlas loader.
 *
 * The pilot ships with the Jaipur road graph baked in as a static asset so a
 * corridor can still be planned when the WAN is down. Files are fetched once,
 * decoded into typed arrays and then held for the life of the tab. Typed
 * arrays matter here: the naive object graph for 138k nodes costs roughly
 * 40 MB of heap, the packed form costs under 4 MB.
 */

import type { LatLng } from './geo'

export type RoadClass = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

export type Facility = {
  n: string | null
  la: number
  lo: number
  k?: string
  em?: string | null
  op?: string | null
  ph?: string | null
  bd?: string | null
  t?: string
  pop?: string | null
}

export type Facilities = {
  hospitals: Facility[]
  pharmacy: Facility[]
  police: Facility[]
  fire: Facility[]
  places: Facility[]
  signals: { la: number; lo: number; k: string }[]
}

export type Graph = {
  lat: Float64Array
  lon: Float64Array
  head: Int32Array
  next: Int32Array
  to: Int32Array
  cost: Float32Array
  dist: Float32Array
  wayName: Int32Array
  names: string[]
  count: number
}

export type RoadLine = { cls: RoadClass; name: string | null; pts: LatLng[] }

type RawGraph = { q: number; lat: number[]; lon: number[]; e: number[][]; n: string[] }
type RawRoads = { q: number; w: [number, number, number[]][]; n: string[] }

let graphPromise: Promise<Graph> | null = null
let roadsPromise: Promise<RoadLine[]> | null = null
let facPromise: Promise<Facilities> | null = null

const base = (import.meta as unknown as { env: { BASE_URL: string } }).env.BASE_URL || '/'

async function grab<T>(file: string): Promise<T> {
  const res = await fetch(`${base}atlas/${file}`, { cache: 'force-cache' })
  if (!res.ok) throw new Error(`atlas ${file} unavailable (${res.status})`)
  return (await res.json()) as T
}

export function loadGraph(): Promise<Graph> {
  if (!graphPromise) {
    graphPromise = grab<RawGraph>('graph.json').then(raw => {
      const q = raw.q
      const n = raw.lat.length
      const lat = new Float64Array(n)
      const lon = new Float64Array(n)
      for (let i = 0; i < n; i += 1) {
        lat[i] = raw.lat[i] / q
        lon[i] = raw.lon[i] / q
      }
      // Directed adjacency in a linked list layout. Two slots per undirected
      // edge, one when the way is oneway.
      let slots = 0
      for (const e of raw.e) slots += e[5] ? 1 : 2
      const head = new Int32Array(n).fill(-1)
      const next = new Int32Array(slots).fill(-1)
      const to = new Int32Array(slots)
      const cost = new Float32Array(slots)
      const dist = new Float32Array(slots)
      const wayName = new Int32Array(slots)
      let k = 0
      const push = (a: number, b: number, d: number, sp: number, nm: number) => {
        to[k] = b
        dist[k] = d
        // Travel time in seconds. Urban Jaipur rarely sustains the posted
        // limit, so a 0.78 derating keeps ETAs honest against the 108 logs.
        cost[k] = d / ((sp * 0.78 * 1000) / 3600)
        wayName[k] = nm
        next[k] = head[a]
        head[a] = k
        k += 1
      }
      for (const e of raw.e) {
        const [a, b, d, sp, nm, ow] = e
        push(a, b, d, sp, nm)
        if (!ow) push(b, a, d, sp, nm)
      }
      return { lat, lon, head, next, to, cost, dist, wayName, names: raw.n, count: n }
    })
  }
  return graphPromise
}

export function loadRoads(): Promise<RoadLine[]> {
  if (!roadsPromise) {
    roadsPromise = grab<RawRoads>('roads.json').then(raw => {
      const q = raw.q
      const out: RoadLine[] = new Array(raw.w.length)
      for (let i = 0; i < raw.w.length; i += 1) {
        const [cls, ni, flat] = raw.w[i]
        const pts: LatLng[] = new Array(flat.length >> 1)
        let a = 0
        let o = 0
        for (let j = 0; j < flat.length; j += 2) {
          a += flat[j]
          o += flat[j + 1]
          pts[j >> 1] = { lat: a / q, lng: o / q }
        }
        out[i] = { cls: cls as RoadClass, name: ni >= 0 ? raw.n[ni] : null, pts }
      }
      return out
    })
  }
  return roadsPromise
}

export function loadFacilities(): Promise<Facilities> {
  if (!facPromise) facPromise = grab<Facilities>('facilities.json')
  return facPromise
}

export function warmAtlas(): void {
  void loadGraph()
  void loadFacilities()
}
