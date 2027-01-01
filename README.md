# SkySeeker · ÉgboltKémlelő

[Open SkySeeker](https://wroadd.github.io/skyseeker/) · [Magyar leírás](README.hu.md) · [Seven-step roadmap](docs/roadmap.md)

**What can I see tonight, when should I go outside and which way should I look?** Choose a location and read the first sentence on each sky panel. Select an underlined term to learn what a measurement means, then follow the links to the original data or the calculation method.

The site speaks English, Hungarian and German. It starts with Budapest if no location is available. **All times are shown in Budapest time**, even for other observing sites.

[![SkySeeker showing a waning crescent, where to look for it and the eight lunar phases](docs/screenshot-en.png)](https://wroadd.github.io/skyseeker/)

## What could I see in the next 24 hours?

**[International Space Station](https://wroadd.github.io/skyseeker/#card-iss)** — Look for a steady, fast-moving point of light. Each opportunity has a start and end time, direction, highest point and cloud forecast when available. Open the ten-day table for more passes and the orbit data. If a current orbit is unavailable, the panel says so.

![Two example viewing windows for Tokyo on 1 January 2027, shown in Budapest time](docs/station-en.png)

**[Aurora](https://wroadd.github.io/skyseeker/#card-aurora)** — The first line tells you whether a sighting is plausible from your location. It uses only sufficiently dark parts of the coming day. The short-term overhead model shown below it describes one moment. A zero there can coexist with a possible sighting later or towards the horizon.

The two outlooks always follow the current time. You can compare other dates on the Moon calendar without changing them.

## Three things to try

1. **Will the bright part of the Moon grow tomorrow?** Open the [Moon lesson](docs/moon-lesson.png) and compare first and last quarter. Both look half lit. Follow the direction of sunlight and test your prediction.
2. **Where will a planet be two hours from now?** Pick one above the horizon on the [sky map](docs/sky-map.png), predict its direction and reveal the two-hour track. The rim is the horizon, the centre is directly overhead.
3. **Which star hardly moves?** Select Budapest, choose Polaris and start playback. Compare it with another bright star. Polaris is very close to the direction of Earth's rotation axis.

The chart plots 1,637 catalogue stars across the whole sky, six optional star patterns, the Sun, Moon and five planets. The calendar lists upcoming full moons and observing events. **Learn** opens a searchable glossary of 50 terms.

## How to read the estimates

| Question | How the estimate works | Further reading |
| --- | --- | --- |
| When is it dark? | Astronomical night starts when the Sun is 18° below the horizon. The night panel finds the longest interval of at least 20 minutes without the Moon above the horizon, then shows average cloud cover for the current night when available. | [US Naval Observatory](https://aa.usno.navy.mil/faq/RST_defs) · [Hourly weather variables](https://open-meteo.com/en/docs) |
| Could the station be visible? | The station must be sunlit and at least 10° above the horizon, with the Sun more than 6° below it, for at least 15 seconds. The app samples every five seconds near a pass and approximates Earth's shadow as a cylinder. The cloud figure is for the hour of peak elevation. | [NASA viewing guide](https://www.nasa.gov/spot-the-station/) · [Orbit data format](https://celestrak.org/NORAD/documentation/gp-data-formats.php) · [Code](station.js) |
| Could I see an aurora? | Compare forecast magnetic activity (Kp, 0 to 9) with an approximate magnetic latitude threshold. Each overlapping three-hour interval must be available. The app checks for darkness every ten minutes using a solar altitude of −6° or lower. Clouds and local light pollution are outside the model. | [NOAA viewing guide](https://www.swpc.noaa.gov/content/tips-viewing-aurora) · [Short-term OVATION model](https://www.swpc.noaa.gov/products/aurora-30-minute-forecast) · [Code](aurora.js) |

The aurora estimate uses a [centred magnetic dipole](https://www.ncei.noaa.gov/products/wandering-geomagnetic-poles) and an approximate equatorward boundary of 66° − 2° × Kp. SkySeeker allows an extra 5° for distant viewing. This allowance and the darkness cutoffs are rules of thumb. The station calculation accepts orbital elements dated at most 72 hours in the past or six hours in the future. Manoeuvres and data age can shift predictions. Check again before going out.

## What changes with the date

Calendar selection and day arrows use noon in Europe/Budapest. A phase button jumps to its sample instant. The four principal phases use the computed crossing times, with the corresponding name used within 6° of the phase. Intermediate phases sample the selected instant or the midpoint in angle between two crossings. **Now** restores the live view.

The sky chart opens at the time used by the planet table, 30 minutes after civil dusk or 21:00 Budapest time when there is no crossing. Its slider spans noon to noon, including daylight saving changes. Times use Europe/Budapest. The upcoming calendar and both live outlooks keep following the clock.

## Language behaviour

1. Saved choice in `localStorage` (`holdnaptar.lang.v1`)
2. Else suggestion from reverse-geocode `country_code` (HU→hu, DE/AT/LI→de, GB/US/…→en) or `navigator.language`
3. Else Hungarian (`hu`)

The app can suggest a different language based on the location. It remembers a dismissal. Dates use `Intl` for the selected locale and the document language follows the selector. Wikipedia links prefer the UI language when a verified article exists, otherwise English with a marker.

## Data sources & policies

| Source | Use | Notes |
|--------|-----|--------|
| [NASA CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/) | Surface albedo, `assets/lroc_color_2k.jpg` | NASA SVS, Ernie Wright, LRO/LROC, Arizona State University |
| [HYG v4.1](https://github.com/astronexus/HYG-Database/tree/main/hyg/CURRENT) | J2000 positions and apparent magnitudes | David Nash / Astronexus, separate [CC BY-SA 4.0 adaptation](vendor/sky-stars-LICENSE.txt) |
| [NOAA SWPC](https://www.swpc.noaa.gov/) | Kp, OVATION, solar wind, scales | [Space Weather Prediction Center](https://www.swpc.noaa.gov/products/planetary-k-index) |
| [Open-Meteo](https://open-meteo.com/) | Hourly cloud cover | [Open-Meteo terms and attribution](https://open-meteo.com/en/terms) |
| [CelesTrak](https://celestrak.org/) | Two-line orbital elements for the station (25544) | [Fallback data provider](https://tle.ivanstanojevic.me/api/tle/25544) |
| [OSM / Nominatim](https://operations.osmfoundation.org/policies/nominatim/) | Geocoding | At most one request per second, no bulk use |
| OSM tiles | Map background | [Tile usage policy](https://operations.osmfoundation.org/policies/tiles/), attribution on the map |
| [Astronomy Engine](https://github.com/cosinekitty/astronomy) | Ephemerides | MIT — vendored |
| [satellite.js](https://github.com/shashwatak/satellite-js) | SGP4 | MIT — vendored |
| [Leaflet](https://leafletjs.com/) | Map UI | BSD-2-Clause — vendored |

See `vendor/*-LICENSE.txt` for third-party licenses. Project license [MIT](./LICENSE) © Peter Zsak.

## Project structure

```
index.html      # page, location, daily tables and calendar
observing.js    # plain-language advice, reading links and shared weather
station.js      # orbital data, viewing windows and ten-day pass table
aurora.js       # 24-hour forecast, solar wind and short-term model
explorer.*      # observation date, lunar timeline, glossary and styles
moon.js         # lunar surface projection and lighting
moon-lesson.*   # interactive phase model and exercise
sky-map.*       # interactive horizon projection and motion
tests/          # numerical and browser regression checks
assets/         # lunar albedo, icon and illustrative landscape
i18n.js         # UI / glossary / moon names / events (hu, en, de)
vendor/         # astronomy, satellite.js, leaflet (+ licenses)
docs/           # screenshots, visual design notes and roadmaps
LICENSE         # MIT
README.md       # English
README.hu.md    # Hungarian
```

## Run locally

Run a static server from the repository root. No build step is required.

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

[Open the local site](http://127.0.0.1:4173/). Serving over HTTP enables canvas access to the lunar texture. Local calculations, the chart and the lesson can run without external services. Weather, place search, map tiles, orbit and space weather updates use external providers. Location selection is stored in this browser. Weather and geocoding requests can send coordinates to the corresponding providers.

## Checks

With the server running, use Node.js and Python with Playwright and Chrome installed. Set `SKY_BROWSER=chromium` to use Playwright Chromium.

```bash
node tests/astronomy.cjs
node tests/aurora.cjs
python3 tests/explorer.py
python3 tests/station.py
```

The tests cover reference positions, missing and stale forecasts, both hemispheres, a pass in progress, multiple viewing windows, language changes, daylight saving transitions and mobile layouts. Browser tests use fixed dates and simulated service responses.

The project keeps the vendored Astronomy Engine. [Stellarium Web’s Skyfield vectors](https://github.com/Stellarium/stellarium-web-engine/blob/68d8ce7f827c0761c958e664dd52bb000ead01ec/src/frames.c#L357-L399) provide a reference for geometric altitude and azimuth. The checks also cover the [illumination relation used by Celestia](https://github.com/CelestiaProject/Celestia/blob/6e17cd9e7e64f46e8fb3f15b143d653dcd6c8405/src/celengine/body.cpp#L901-L913) and angle wrapping as in [VirtualSky](https://github.com/slowe/VirtualSky/blob/gh-pages/tests.html#L115-L127).

## Fork & GitHub Pages

1. Fork https://github.com/wroadd/skyseeker
2. Settings → Pages → Source: **Deploy from a branch** → `main` / `/ (root)`
3. After the Pages build, the site appears at `https://<user>.github.io/skyseeker/`

## Add events / glossary / translations

### Events (monthly maintenance)

1. Open `i18n.js`, find `const EV_I18N = [`.
2. Append a row (UTC time, category, title, description):

```js
["YYYY-MM-DDTHH:MMZ", "m",
  {hu:"…", en:"…", de:"…"},
  {hu:"…", en:"…", de:"…"}],
```

Categories: `m` meteor shower · `e` eclipse · `p` planet · `s` season · `l` Moon.

3. Missing translations fall back **current → en → hu** (`tt` / `evStr`). Keep English filled in.
4. Reload locally and check the events pager.

### Glossary terms

Add an entry under `GLOSSARY_I18N` with `title`/`text` per language (optional `wiki: {hu|en|de: {url,lang,label}}`), and aliases in `GLOSSARY_ALIASES`.

### UI strings

Edit `UI.hu` / `UI.en` / `UI.de` in `i18n.js`. Mark static HTML with `data-i18n="key"` where needed.

### New language

Extend `LANG_META`, `UI`, `GLOSSARY_I18N`, `MOON_I18N`, `EV_I18N`, and `COUNTRY_LANG`. Also translate the observing, aurora, station, chart and Moon lesson modules. Check the first sentence of each panel with a beginner.

## Accuracy caveats

- The panorama is illustrative. The Moon uses a fixed orthographic view with enhanced shadows, rotated for southern observers. Physical libration, local field rotation, terrain and eclipses are omitted. See [NASA on phases](https://science.nasa.gov/moon/moon-phases/).
- The chart projects apparent positions above a level horizon. Symbol sizes are illustrative. J2000 star coordinates are rotated to the observing frame without individual proper motion. Daylight, extinction, obstructions and weather can prevent sightings.

- The full-moon list uses an approximation based on Jean Meeus’s lunar phase algorithms.
- Rise/set and twilight depend on refraction and the selected coordinates.
- Observing times are planning estimates. Obstacles and cloud patches can hide even a promising pass.

## Contributing

Issues and PRs welcome. Keep the site static (no build step required). Match existing code style and include Playwright coverage for interface changes when practical. Do not commit secrets. Respect third-party API rate limits and attribution.

## License

[MIT](./LICENSE) — Copyright (c) 2026 Peter Zsak. Third-party licenses remain under `vendor/`.
