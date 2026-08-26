Offline basemap pack for the Jaipur pilot ring.

3,144 raster tiles, zoom 11 through 17, covering 26.70 to 27.10 N and
75.58 to 76.02 E.

These tiles are RENDERED LOCALLY by this project from the same ODbL road
geometry that ships in public/atlas. They are not copies of the OpenStreetMap
standard tile layer. Bulk downloading that layer is against the OSM tile usage
policy, so the pack is derived rather than scraped. A useful side effect is
that the raster is already styled for the dark console and needs no filtering
in the browser.

Renderer: scripts/render_tiles.py, 2x supersampled, road class widths scaled
per zoom, hospitals marked from zoom 13 and signals from zoom 14.

The console reads this pack first and falls through to the public
OpenStreetMap endpoint only for zooms deeper than 16, where normal interactive
use stays well inside the usage policy.

Map data (c) OpenStreetMap contributors, licensed under the Open Database
Licence. Attribution is displayed on the map and in the footer.
