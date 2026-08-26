# Data provenance

## Source

All geographic data is OpenStreetMap, retrieved through the 0.6 map API in 144 tiles of 0.02 degrees each, covering 26.775 to 27.010 N and 75.665 to 75.905 E. Overpass mirrors were tried first and were saturated at the time of the harvest, so the primary API was used with a conservative request rate and a descriptive user agent.

Raw harvest: 530,991 nodes and 66,115 drivable ways across 144 tiles.

## Derivation

1. **Parse.** Each gzipped tile is parsed and node coordinates, drivable ways, amenities, places and signals are collected. Drivable excludes footway, path, steps, cycleway, track, corridor, construction, proposed and bridleway.

2. **Junction detection.** A node is retained as a graph vertex if it is an endpoint of a way or is shared by more than one way. Intermediate geometry is retained separately for rendering.

3. **Edge construction.** Consecutive retained vertices become an edge carrying summed great circle distance, the class default speed or the parsed `maxspeed`, the way name index and the oneway flag.

4. **Quantisation.** Coordinates are stored as integers at 1e-5 degrees, about 1.1 m, which is finer than consumer GPS and roughly a quarter the size of float JSON.

5. **Pruning.** Degree zero vertices are dropped, taking 272,515 raw nodes down to 138,032 routable ones. No edge is lost.

6. **Rendering simplification.** Minor classes are decimated by half between endpoints. Motorway, trunk, primary and secondary keep full detail. Geometry is delta encoded per way.

## Shipped assets

| File | Size | Contents |
| --- | --- | --- |
| `graph.json` | 8.4 MB | 138,032 nodes, 242,595 directed edges, 866 way names |
| `roads.json` | 3.3 MB | 66,115 delta encoded geometries in nine classes |
| `facilities.json` | 0.12 MB | 783 hospitals and clinics, 41 pharmacies, 17 police stations, 291 places, 186 signals |

## Speed model

Class defaults are derated by 0.78 to reflect Indian urban mixed traffic. A parsed `maxspeed` overrides the default and is clamped to 8 to 110 km/h.

| Class | Default | Effective |
| --- | --- | --- |
| motorway | 80 | 62 |
| trunk | 65 | 51 |
| primary | 50 | 39 |
| secondary | 42 | 33 |
| tertiary | 35 | 27 |
| residential | 25 | 20 |
| service | 18 | 14 |

## Validation

Gaurav Tower underpass to SMS Trauma Centre, the M01 anchor corridor.

| Engine | Distance | Duration |
| --- | --- | --- |
| Sanjaya, local A star | 7.03 km | 11.97 min |
| OSRM public demo | 7.38 km | 9.56 min |

The 4.8 percent distance difference reflects a slightly different arterial preference. The duration difference is the deliberate derating: OSRM's default car profile assumes free flow, which Jaipur's arterials do not deliver at any hour. The A star settles in about 16 ms with roughly 8,500 expansions.

## Baseline model

Unmanaged time is the solved corridor time multiplied by 1.34 plus 41 seconds per signalised node on the route. The multiplier reflects the observed ratio of managed to unmanaged arterial transit; the per signal penalty reflects mean queue discharge delay at a Jaipur arterial junction in the evening peak.

## Basemap pack

The offline raster in `public/tiles` is rendered by this project from the same road geometry in `public/atlas`, not copied from the OpenStreetMap standard tile layer. Bulk downloading that layer is against the OSM tile usage policy; deriving our own raster from the underlying ODbL data is not, and it produces a basemap already styled for the dark console.

3,144 tiles across zoom 11 to 17, 2x supersampled, with road class widths scaled per zoom, hospitals drawn from zoom 13 and signals from zoom 14. The console falls through to the public endpoint only past zoom 16, where interactive use stays inside the policy.

## Licence

Map data © OpenStreetMap contributors, licensed under the Open Database Licence. Derived works in `public/atlas` remain subject to ODbL and the attribution is displayed on the map and in the footer.

## Regenerating

The harvest and derivation scripts are external to this repository because the output is committed and reproducible from the same bounding box and OSM planet date. Re running against a newer planet snapshot changes node counts but not the pipeline.
