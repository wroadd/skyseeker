# Vendor

- `places.json` — adapted from the [GeoNames gazetteer](https://www.geonames.org/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The 2027-01-01 extract combines [cities5000.zip](https://download.geonames.org/export/dump/cities5000.zip), [HU.zip](https://download.geonames.org/export/dump/HU.zip) and [administrative divisions](https://download.geonames.org/export/dump/admin1CodesASCII.txt). It keeps selected populated-place classes, merges duplicate identifiers, rounds coordinates to four decimals and orders results by population. Each row contains the name, country code, latitude, longitude, terrain elevation in metres or null, and an index into the time zone list. For names that match multiple places in a country after accent removal, an optional seventh field gives the region. An eighth field stores the GeoNames population for places with at least 20,000 inhabitants (a missing region is then null). The [nearby city lookup](../nearby-cities.js) uses these figures to help distinguish names. Population figures are indicative and may refer to different years. Hungarian county labels use short names with the spelling of Békés and Csongrád-Csanád from the [Hungarian Central Statistical Office](https://www.ksh.hu/docs/osztalyozasok/teruleti_szamjel/tszj_explanatory_notes_2026.pdf). See the [original field definitions](https://download.geonames.org/export/dump/readme.txt). Run `python3 -B tools/build-places.py` from the repository root to regenerate the file. The site loads the extract only when needed.

- `ne-land.json` — [Natural Earth 1:110m land polygons](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson), [public domain](https://www.naturalearthdata.com/about/terms-of-use/). The polar map uses just the coordinate rings, rounded to two decimal places.

- `tz-lookup.js` — [@photostructure/tz-lookup](https://github.com/photostructure/tz-lookup) 11.8.0, local time zone lookup. [CC0 with OpenStreetMap boundary data under ODbL](tz-lookup-LICENSE.txt).
- `sky-stars.js` — adapted HYG v4.1 catalogue, David Nash / Astronexus, [CC BY-SA 4.0 and changes](sky-stars-LICENSE.txt).

- `astronomy.browser.min.js` — [Astronomy Engine](https://github.com/cosinekitty/astronomy) v2.1.19 (MIT), Don Cross.
- `astronomy-LICENSE.txt` — MIT license text.
- `satellite.min.js` — [satellite.js](https://github.com/shashwatak/satellite-js) v5.0.0 (MIT), SGP4/SDP4 propagator.
- `satellite-LICENSE.txt` — MIT license text.
- `leaflet.js` / `leaflet.css` / `images/` — [Leaflet](https://leafletjs.com/) v1.9.4 (BSD-2-Clause), Volodymyr Agafonkin.
- `leaflet-LICENSE.txt` — BSD-2-Clause license text.

No CDN runtime dependency; files load locally for GitHub Pages.
The location picker requests [OpenStreetMap tiles](https://operations.osmfoundation.org/policies/tiles/) only when opened. On failure it tries [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/) Blue Marble imagery, then draws a local map using the Natural Earth and GeoNames data above.
