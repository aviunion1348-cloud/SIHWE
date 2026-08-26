# Sanjaya

**Sees. Decides. Acts. Before seconds become tragedies.**

Smart India Hackathon 2026 · Problem statement PS 25 · AI based smart traffic management system for Indian cities · Theme: Smart Automation, Transportation and Road Safety · Category: Software and Hardware · Team Sanjaya

---

## What this repository is

A working console for an edge AI traffic and emergency corridor system scoped to Jaipur. It is not a slide deck with a screenshot of a map. Open it, drop a pin anywhere inside the pilot ring, pick an emergency category, and it solves a real corridor across the real Jaipur road network in single digit milliseconds, then cascades the signals it would actually control.

Five modules, each anchored to a Jaipur incident that is on the public record, each carrying its own costed bill of materials and the statutory provision under which it can be funded.

## Why it is credible

Every number on the screen comes from data in this repository rather than from a constant someone typed in.

| Asset | Figure | Origin |
| --- | --- | --- |
| Routable graph nodes | 138,032 | OpenStreetMap, harvested through the 0.6 map API |
| Directed graph edges | 242,595 | derived from 66,115 drivable ways |
| Rendered road geometries | 66,115 | same harvest, simplified for the canvas |
| Hospitals and clinics | 783 | OSM amenity tags inside the pilot bounding box |
| Localities, villages, suburbs | 291 | OSM place nodes, down to hamlet level |
| Mapped traffic signals | 186 | OSM highway equals traffic_signals |
| Pilot envelope | 26.72 to 27.08 N, 75.60 to 76.00 E | Jaipur ring plus margin |
| Offline basemap tiles | 3,144 | rendered locally from the same ODbL geometry, zoom 11 to 17 |

The routing was validated against OSRM on the anchor corridor. Gaurav Tower underpass to SMS Trauma Centre solves to 7.03 km against OSRM's 7.38 km, a 4.8 percent difference that is accounted for by our deliberate speed derating for Indian urban mixed traffic. The A star settles in roughly 16 ms with about 8,500 node expansions.

## The five modules

| ID | Module | Anchor incident | Pilot capex |
| --- | --- | --- | --- |
| M01 | Green Corridor Cascade | 14 Aug 2024, Gaurav Tower underpass, 2 fatalities | ₹25.56 lakh |
| M02 | Self Healing Edge Mesh | 19 Jul 2023, Sikar Road fibre cut, 4 injured | ₹6.96 lakh |
| M03 | India Specific Road Vision | 2 Jan 2025, Jagatpura cattle, rider paralysed | ₹11.22 lakh |
| M04 | Twenty Millisecond Priority Auction | 11 Nov 2024, JLN × Tonk, donor heart lost | nil marginal |
| M05 | Three Ring Triage and Agentic Dispatch | 5 Mar 2025, Jhotwara tanker, 16 admitted | ₹1.99 lakh |

Programme total: **₹45.72 lakh capex** across 142 nodes, **₹15.82 lakh annual** operating cost dominated by independent red teaming rather than by a leased command centre.

For comparison, Kerala's ITMS cost ₹27.44 crore for 21 locations, and Raipur's ₹157.7 crore system was switched off when the operating bill came due.

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # emits dist/
npm run audit:secrets
```

Node 20 or newer. No environment variables, no API keys, no database, no backend.

## Deploying to Vercel

Push the repository and import it. `vercel.json` already declares the framework, the build command, the output directory and the full response header set, so there is nothing to configure in the dashboard.

```
Framework preset   Vite
Build command      npm run build
Output directory   dist
Install command    npm install
```

## How it is put together

```
src/engine/atlas.ts      loads the packed graph into typed arrays
src/engine/router.ts     A star, binary heap, spatial hash snapping
src/engine/corridor.ts   the five module behaviours and the incident planner
src/engine/geo.ts        haversine, projection, formatting
src/engine/audio.ts      the synthesised console audio bus
src/components/          hero, console, map, module cards, sections
src/data/modules.ts      costing, funding, statute, incident record
public/atlas/            graph.json, roads.json, facilities.json
public/tiles/            offline basemap raster, rendered from the atlas
public/demo/             the five module films
tools/scan-secrets.mjs   pre build credential scanner
```

The graph ships as a static asset and is decoded into `Float64Array` and `Int32Array` on load. The naive object representation of 138k nodes costs roughly 40 MB of heap; the packed form costs under 4 MB, which is the difference between the console being usable on a control room desktop and not.

## Security posture

The strongest control available to this project is not holding the thing it would otherwise be asked to protect.

- No database tier exists, so there is no connection string to leak.
- No environment file is published. `.env.example` carries placeholder text and every real variant is ignored.
- `npm run audit:secrets` walks the tree for private key blocks, cloud access identifiers, bearer tokens, connection URIs and high entropy literals, and exits non zero on a hit.
- Every map service used is keyless. Routing is local, tiles are the public OSM endpoint under its attribution terms.
- There is no login, no admin route and no privileged view. Priority tiers are compile time constants in the node firmware, so an administrative panel would have nothing to change.
- Source maps are off in production and no health, metrics or debug path is exposed.
- The decision log records a class label, a confidence and a timestamp. Never a face, a plate, a phone number or a device identifier.
- CSP, HSTS, frame denial, referrer policy, permissions policy and the cross origin policies are set on every response in `vercel.json`.
- Dependency versions are exact rather than ranged, so an upstream publish cannot silently change what ships.
- No component, service or contributor is sourced from a jurisdiction under Indian or United Nations restriction. Every dependency is a public registry package under an OSI licence.

See `docs/SECURITY.md` for the control by control mapping.

## Privacy

Zero video frames leave the edge node. There is no facial recognition and no number plate recognition anywhere in the pipeline. Because no personal data is processed at all, the deployment sits outside the obligations of the Digital Personal Data Protection Act 2023 by design rather than by exemption, which is a materially stronger position than consent based collection.

## Attribution

Map data © OpenStreetMap contributors, licensed ODbL. Routing is computed locally against the derived graph; no request leaves the browser to plan a corridor.

## Documents

- `docs/ARCHITECTURE.md` · the sense, verify, decide, heal, audit loop
- `docs/FUNDING.md` · authority, instrument, article and binding mechanism per module
- `docs/SECURITY.md` · the control matrix
- `docs/DATA.md` · provenance and the derivation pipeline
- `docs/DEPLOY.md` · GitHub and Vercel walkthrough
