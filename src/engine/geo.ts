/* Geodesy helpers. Everything here is plain arithmetic so it runs
 * identically on the CM4 node firmware simulator and in the browser. */

export type LatLng = { lat: number; lng: number }

const R_EARTH_M = 6371008.8
const rad = (d: number) => (d * Math.PI) / 180

export function haversine(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R_EARTH_M * Math.asin(Math.min(1, Math.sqrt(s)))
}

export function bearing(a: LatLng, b: LatLng): number {
  const y = Math.sin(rad(b.lng - a.lng)) * Math.cos(rad(b.lat))
  const x =
    Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) -
    Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lng - a.lng))
  return (Math.atan2(y, x) * 180) / Math.PI
}

export function pathLength(pts: LatLng[]): number {
  let m = 0
  for (let i = 1; i < pts.length; i += 1) m += haversine(pts[i - 1], pts[i])
  return m
}

/* Perpendicular distance from p to segment ab, in metres. Used to snap a
 * caller's GPS fix onto the nearest carriageway rather than trusting the
 * raw fix, which in the walled city is routinely 30 m off. */
export function distanceToSegment(p: LatLng, a: LatLng, b: LatLng): number {
  const kx = Math.cos(rad(p.lat)) * 111320
  const ky = 110540
  const px = (p.lng - a.lng) * kx
  const py = (p.lat - a.lat) * ky
  const bx = (b.lng - a.lng) * kx
  const by = (b.lat - a.lat) * ky
  const len2 = bx * bx + by * by
  if (len2 === 0) return Math.hypot(px, py)
  let t = (px * bx + py * by) / len2
  t = Math.max(0, Math.min(1, t))
  return Math.hypot(px - t * bx, py - t * by)
}

export function projectOnSegment(p: LatLng, a: LatLng, b: LatLng): LatLng {
  const kx = Math.cos(rad(p.lat)) * 111320
  const ky = 110540
  const bx = (b.lng - a.lng) * kx
  const by = (b.lat - a.lat) * ky
  const len2 = bx * bx + by * by
  if (len2 === 0) return a
  let t = (((p.lng - a.lng) * kx) * bx + ((p.lat - a.lat) * ky) * by) / len2
  t = Math.max(0, Math.min(1, t))
  return { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t }
}

export function formatDistance(m: number): string {
  return m < 950 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(2)} km`
}

export function formatClock(sec: number): string {
  const s = Math.max(0, Math.round(sec))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function bboxOf(pts: LatLng[]): [[number, number], [number, number]] {
  const lats = pts.map(p => p.lat)
  const lngs = pts.map(p => p.lng)
  return [[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]]
}
