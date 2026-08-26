import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { IncidentPlan } from '../engine/corridor'
import type { LatLng } from '../engine/geo'

type Props = {
  origin: LatLng | null
  plan: IncidentPlan | null
  progress: number
  onPick: (p: LatLng) => void
  showMesh: boolean
}

const CLS_STYLE: Record<number, { w: number; c: string; o: number }> = {
  0: { w: 2.4, c: '#3b4654', o: 0.95 },
  1: { w: 2.1, c: '#374252', o: 0.9 },
  2: { w: 1.7, c: '#2f3a48', o: 0.85 },
  3: { w: 1.3, c: '#28313d', o: 0.78 },
  4: { w: 1.0, c: '#222a34', o: 0.7 }
}

export default function CorridorMap({ origin, plan, progress, onPick, showMesh }: Props) {
  const host = useRef<HTMLDivElement | null>(null)
  const map = useRef<L.Map | null>(null)
  const layers = useRef<Record<string, L.LayerGroup>>({})
  const vehicle = useRef<L.Marker | null>(null)

  useEffect(() => {
    if (!host.current || map.current) return
    const m = L.map(host.current, {
      center: [26.9124, 75.7873],
      zoom: 12,
      zoomControl: true,
      attributionControl: true,
      preferCanvas: true
    })
    // The pilot ships an offline raster pack for the Jaipur ring so the
    // console still draws a basemap on a node with no backhaul. The public
    // endpoint is only consulted for zooms outside the packed range.
    const live = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
      className: 'osm-fallback'
    })

    const blank =
      'data:image/svg+xml;base64,' +
      btoa('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#05070a"/></svg>')

    const packed = L.tileLayer(`${import.meta.env.BASE_URL}tiles/{z}/{x}/{y}.png`, {
      minZoom: 11,
      maxZoom: 19,
      maxNativeZoom: 16,
      attribution: '© OpenStreetMap contributors · rendered offline pack',
      className: 'sanjaya-tiles',
      errorTileUrl: blank
    })

    // Any gap in the packed ring silently falls through to the live endpoint
    // rather than leaving the operator with a hole in the map.
    let fellBack = false
    packed.on('tileerror', () => {
      if (fellBack) return
      fellBack = true
      live.addTo(m)
    })
    packed.addTo(m)

    // Dark treatment applied to the raster rather than shipping a styled
    // vector basemap, which keeps the offline pack small.
    // The packed pack is rendered dark at source. Only the public fallback
    // needs the inversion treatment.
    const css = document.createElement('style')
    css.textContent = '.osm-fallback{filter:invert(1) hue-rotate(185deg) brightness(.78) contrast(1.2) saturate(.5);}'
    document.head.appendChild(css)

    layers.current = {
      corridor: L.layerGroup().addTo(m),
      signals: L.layerGroup().addTo(m),
      mesh: L.layerGroup().addTo(m),
      pins: L.layerGroup().addTo(m)
    }
    m.on('click', e => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }))
    map.current = m
    return () => { m.remove(); map.current = null }
  }, [onPick])

  /* origin marker */
  useEffect(() => {
    const m = map.current
    if (!m || !layers.current.pins) return
    layers.current.pins.clearLayers()
    if (!origin) return
    const icon = L.divIcon({
      className: '',
      html:
        '<div style="position:relative;width:22px;height:22px">' +
        '<div style="position:absolute;inset:0;border-radius:9999px;background:#fff;opacity:.28;animation:ping2 1.8s cubic-bezier(0,0,.2,1) infinite"></div>' +
        '<div style="position:absolute;inset:6px;border-radius:9999px;background:#fff;box-shadow:0 0 12px rgba(255,255,255,.9)"></div></div>',
      iconSize: [22, 22],
      iconAnchor: [11, 11]
    })
    L.marker([origin.lat, origin.lng], { icon, interactive: false }).addTo(layers.current.pins)
  }, [origin])

  /* corridor, signals, mesh */
  useEffect(() => {
    const m = map.current
    if (!m) return
    const { corridor, signals, mesh } = layers.current
    corridor.clearLayers(); signals.clearLayers(); mesh.clearLayers()
    if (!plan) return

    const pts = plan.destination.route.points.map(p => [p.lat, p.lng]) as [number, number][]

    L.polyline(pts, { color: '#000', weight: 13, opacity: 0.55 }).addTo(corridor)
    L.polyline(pts, { color: plan.spec.colour, weight: 7, opacity: 0.32 }).addTo(corridor)
    L.polyline(pts, {
      color: plan.spec.colour,
      weight: 3.4,
      opacity: 1,
      className: 'corridor-flow'
    }).addTo(corridor)

    for (const alt of plan.alternates.slice(0, 2)) {
      L.polyline(alt.route.points.map(p => [p.lat, p.lng]) as [number, number][], {
        color: '#8b95a1', weight: 1.6, opacity: 0.34, dashArray: '5 8'
      }).addTo(corridor)
    }

    plan.cascade.forEach(s => {
      const armed = progress * plan.corridorSeconds >= s.armAtSec
      L.circleMarker([s.lat, s.lng], {
        radius: armed ? 7 : 5,
        color: armed ? '#00e08a' : '#6b7480',
        weight: 2,
        fillColor: armed ? '#00e08a' : '#12161b',
        fillOpacity: armed ? 0.9 : 0.5
      })
        .bindTooltip(
          `Signal ${s.order} · ${armed ? 'LOCKED GREEN' : 'holding'}<br/>arm at T+${s.armAtSec.toFixed(0)}s`,
          { direction: 'top' }
        )
        .addTo(signals)
    })

    if (showMesh) {
      plan.mesh.forEach(n => {
        L.circleMarker([n.lat, n.lng], {
          radius: n.role === 'anchor' ? 6 : 4,
          color: n.healthy ? '#38bdf8' : '#ff3b30',
          weight: 1.6,
          fillColor: n.healthy ? '#0b2c3d' : '#3d0b0b',
          fillOpacity: 0.85
        })
          .bindTooltip(
            `${n.id} · ${n.role}<br/>RSSI ${n.rssi} dBm · batt ${n.battery}%<br/>${n.healthy ? 'healthy' : 'promoting neighbour'}`,
            { direction: 'top' }
          )
          .addTo(mesh)
        if (n.role !== 'leaf') {
          L.circle([n.lat, n.lng], {
            radius: 420, color: '#38bdf8', weight: 0.8, opacity: 0.28, fill: false
          }).addTo(mesh)
        }
      })
    }

    const d = plan.destination.facility
    L.marker([d.la, d.lo], {
      icon: L.divIcon({
        className: '',
        html:
          `<div style="display:flex;align-items:center;gap:6px;transform:translate(-9px,-9px)">
             <div style="width:18px;height:18px;border-radius:5px;background:${plan.spec.colour};
                         display:grid;place-items:center;color:#000;font:700 12px Inter;
                         box-shadow:0 0 16px ${plan.spec.colour}">+</div></div>`,
        iconSize: [18, 18]
      })
    })
      .bindTooltip(d.n ?? 'receiving facility', { direction: 'top', permanent: false })
      .addTo(corridor)

    m.fitBounds(L.latLngBounds(pts).pad(0.18), { animate: true, duration: 0.9 })
  }, [plan, showMesh, progress])

  /* moving responder */
  useEffect(() => {
    const m = map.current
    if (!m || !plan) return
    const pts = plan.destination.route.points
    if (pts.length < 2) return
    const total = plan.destination.route.metres
    let want = total * Math.min(1, Math.max(0, progress))
    let acc = 0
    let pos = pts[0]
    for (let i = 1; i < pts.length; i += 1) {
      const dLat = pts[i].lat - pts[i - 1].lat
      const dLng = pts[i].lng - pts[i - 1].lng
      const seg = Math.hypot(dLat * 110540, dLng * 100000)
      if (acc + seg >= want) {
        const t = seg === 0 ? 0 : (want - acc) / seg
        pos = { lat: pts[i - 1].lat + dLat * t, lng: pts[i - 1].lng + dLng * t }
        break
      }
      acc += seg
      pos = pts[i]
    }
    if (!vehicle.current) {
      vehicle.current = L.marker([pos.lat, pos.lng], {
        interactive: false,
        icon: L.divIcon({
          className: '',
          html:
            '<div style="width:16px;height:16px;border-radius:9999px;background:#fff;border:3px solid #ff3b30;box-shadow:0 0 18px rgba(255,59,48,.95)"></div>',
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        })
      }).addTo(m)
    } else {
      vehicle.current.setLatLng([pos.lat, pos.lng])
    }
  }, [plan, progress])

  useEffect(() => {
    if (!plan && vehicle.current && map.current) {
      map.current.removeLayer(vehicle.current)
      vehicle.current = null
    }
  }, [plan])

  return <div ref={host} className="h-full w-full" />
}
