# SkySeeker · ÉgboltKémlelő

[Open SkySeeker](https://wroadd.github.io/skyseeker/) · [Magyar leírás](README.hu.md) · [Accuracy checks](docs/validation.md)

**What can I see tonight, when should I go outside and which way should I look?** Choose your location and open the [evening observing plan](https://wroadd.github.io/skyseeker/#plan). Budapest is the starting location if no other location is available.

[![SkySeeker showing a waning crescent, where to look for it and the eight lunar phases](docs/screenshot-en.png)](https://wroadd.github.io/skyseeker/)

## Plan your evening

1. **Pick a target.** Choose the Moon, a planet or a bright star, or let SkySeeker find a suitable object.
2. **Choose a time.** Try the whole evening, before 10 pm or after 10 pm. The browser remembers your preferences.
3. **Find your way.** Read the name, local date and time, direction and height above the horizon. Open the map to see the same object at that exact time.

[![An evening in Budapest with the best time to look for Capella, its height above the horizon and expected cloud cover](docs/plan-en.png)](https://wroadd.github.io/skyseeker/#plan)

The curve shows how high the object gets as the evening unfolds. The dot marks the recommended time. Open the explanation to see why it was chosen. Select an underlined term to learn what it means, then follow the links to the original data. Use the crescent button in the header to dim the screen and switch to red tones outdoors.

## What could I see in the next 24 hours?

**[International Space Station](https://wroadd.github.io/skyseeker/#card-iss)** — Look for a steady, fast-moving point of light. Each opportunity has a start and end time, direction, highest point and cloud forecast when available. Open the ten-day table for more passes and the orbit data. If a provider is unavailable or sends unusable data, SkySeeker automatically tries the next one. The bottom of the panel names the provider used and shows when the orbit was measured or calculated.

**If a refresh fails**, the panel tells you when it is using a saved orbit. Once that orbit expires, the panel reports that it cannot predict visibility. A visible pass may still occur.

![Two viewing windows in Tokyo early on 2 January 2027, in local time](docs/station-en.png)

**[Aurora](https://wroadd.github.io/skyseeker/#card-aurora)** — The first line tells you whether a sighting is plausible from your location. It uses only sufficiently dark parts of the coming day. The short-term overhead model shown below it describes one moment. A zero there can coexist with a possible sighting later or towards the horizon.

The two outlooks always follow the current time. You can compare other dates on the Moon calendar without changing them.

**[Cloud cover](https://wroadd.github.io/skyseeker/#card-night)** — The evening plan, night panel and station passes share one hourly forecast. A value of 70% means clouds may cover about seven tenths of the sky. You may still see a particular star.

**If a service goes down**, SkySeeker tries another source automatically. Cloud and aurora forecasts update independently. Each panel shows the source in use and how long its data remain valid. If no usable forecast is available, the app flags the gap. The sky map, Moon lesson and local position calculations still work.

## Things to try

1. **Will the bright part of the Moon grow tomorrow?** Open the [Moon lesson](docs/moon-lesson.png) and compare first and last quarter. Both look half lit. Follow the direction of sunlight and test your prediction.
2. **Where will a planet be two hours from now?** Pick one above the horizon on the [sky map](docs/sky-map.png), predict its direction and reveal the two-hour track. The rim is the horizon, the centre is directly overhead.
3. **Which star hardly moves?** Select Budapest, choose Polaris and start playback. Compare it with another bright star. Polaris is very close to the direction of Earth's rotation axis.
4. **Does the Moon look the same from Cape Town?** Open **Skies around the world** from the chart or Moon lesson. Predict the lunar phase at two sites, compare Polaris at the equator and in the Arctic, then follow the Southern Cross from Rio de Janeiro. These exercises leave your chosen location unchanged.

The chart plots 1,637 catalogue stars across the whole sky, six optional star patterns, the Sun, Moon and five planets. The calendar lists upcoming full moons and observing events. **Learn** opens a searchable glossary of 50 terms.

## How to read the estimates

| Question | How the estimate works | Further reading |
| --- | --- | --- |
| What makes a good target? | Every 15 minutes from 16:00 to just before 02:00 the next day, the planner looks for objects at least 15° high with the Sun at least 6° below the horizon. Higher, brighter targets under darker, clearer skies score better. | [Ranking code](plan.js) · [NASA skywatching](https://science.nasa.gov/skywatching/) |
| When is it dark? | Astronomical night starts when the Sun is 18° below the horizon. The night panel finds the longest interval of at least 20 minutes without the Moon above the horizon, then shows average cloud cover when forecasts span the whole remaining night. Partial hours are weighted by their overlap with that window. | [US Naval Observatory](https://aa.usno.navy.mil/faq/RST_defs) · [Hourly weather variables](https://open-meteo.com/en/docs) |
| Could the station be visible? | The station must be sunlit and at least 10° above the horizon, with the Sun more than 6° below it, for at least 15 seconds. The app samples every five seconds near a pass and approximates Earth's shadow as a cylinder. The cloud figure is for the hour of peak elevation. | [NASA viewing guide](https://www.nasa.gov/spot-the-station/) · [Orbit data format](https://celestrak.org/NORAD/documentation/gp-data-formats.php) · [Code](station.js) |
| Could I see an aurora? | Compare forecast magnetic activity (Kp, 0 to 9) with an approximate magnetic latitude threshold. Each overlapping three-hour interval must be available. The app checks for darkness every ten minutes using a solar altitude of −6° or lower. Clouds and local light pollution are outside the model. | [NOAA viewing guide](https://www.swpc.noaa.gov/content/tips-viewing-aurora) · [Short-term OVATION model](https://www.swpc.noaa.gov/products/aurora-30-minute-forecast) · [Code](aurora.js) |

The [International Cloud Atlas](https://cloudatlas.wmo.int/total-cloud-cover-and-cloud-amount.html) explains how to estimate cloud cover. The planner ranks options without assigning a probability of success. When the weather forecast is unavailable it still calculates where the objects are and how bright they appear.

The aurora estimate uses a [centred magnetic dipole](https://www.ncei.noaa.gov/products/wandering-geomagnetic-poles) and an approximate equatorward boundary of 66° − 2° × Kp. SkySeeker allows an extra 5° for distant viewing. This allowance and the darkness cutoffs are rules of thumb. The station calculation accepts orbital elements dated at most 72 hours in the past or six hours in the future. Manoeuvres and data age can shift predictions. Check again before going out.

### How forecast failover works

The [forecast loader](forecast.js) tries one source at a time in each column. Each request has a four-second timeout except for the final magnetic forecast source, which allows ten seconds for slower connections. It stops at the first valid response covering the entire next 24 hours. An open page checks again every ten minutes, starting with the primary source. A missing hour or three-hour interval triggers the next source. Missing data never imply a clear sky or low magnetic activity.

| Order | Hourly cloud cover | Three-hour planetary magnetic activity (Kp) |
| --- | --- | --- |
| 1 | [Open-Meteo best match](https://open-meteo.com/en/docs) | [NOAA Space Weather Prediction Center forecast](https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json) |
| 2 | [Deutscher Wetterdienst via Bright Sky](https://brightsky.dev/docs/) | [National Weather Service bulletin](https://api.weather.gov/products/types/DAY/locations/TDF/latest) |
| 3 | [European Centre for Medium-Range Weather Forecasts via Open-Meteo](https://open-meteo.com/en/docs/ecmwf-api) | [Iowa State University distribution of that bulletin](https://mesonet.agron.iastate.edu/wx/afos/p.php?pil=DAYTDF) |

**Clouds.** The app requests 73 hourly values starting at the current UTC hour. It checks hourly spacing, percentages and location. Bright Sky uses a forecast station within 50 km and the panel shows its name and distance. Local cloud cover can vary across that distance. The first and third routes share Open-Meteo. If it denies or rate-limits a request, the loader skips the third route for that attempt. Weather requests include coordinates rounded to four decimal places.

**Aurora.** All three routes use NOAA forecasts. The two backup hosts distribute the same [three-day bulletin](https://www.swpc.noaa.gov/products/3-day-forecast), issued every 12 hours. The [parser](aurora.js) checks the UTC issue date, consecutive day columns, all eight intervals and the range from 0 to 9. It accepts bulletins for up to 13 hours, allowing one hour for distribution. A prolonged interruption in NOAA forecast production can therefore still leave the outlook unavailable. Location stays in the browser for the aurora calculation. The short-term map, solar wind and measured activity are separate inputs. Missing measurements appear as dashes.

### How the station data stays available

The [orbit loader](iss-orbit.js) tries the providers in this order and stops at the first usable result. These are separate delivery services. Some share the same underlying observations.

1. [ARISS](https://live.ariss.org/tle/) publishes the [Space-Track elements](https://live.ariss.org/iss.txt) it uses to point radio antennas at the station.
2. [Where the ISS at?](https://wheretheiss.at/w/developer) offers a dedicated [station orbit endpoint](https://api.wheretheiss.at/v1/satellites/25544/tles).
3. [CelesTrak](https://celestrak.org/NORAD/documentation/gp-data-formats.php) provides the catalogue record for NORAD 25544.
4. [TLE API](https://tle.ivanstanojevic.me/api/tle/25544) provides the two lines in a separate JSON response.

Each attempt has a four-second timeout. The loader checks the station identifiers, both line checksums, orbit age and whether satellite.js can calculate plausible positions. It skips records older than a valid saved orbit. Orbit requests omit observer coordinates.

The browser reuses a validated orbit for up to two hours. Recalculating the passes or changing location or language does not require another download while the orbit is current. When a refresh fails, a still-valid saved orbit retains its original retrieval and expiry times. An open page retries after ten minutes, respecting per-provider cooldowns and [CelesTrak’s two-hour interval](https://celestrak.org/usage-policy.php).

## What changes with the date

**All times follow the observing location.** Search for a place, choose it on a map or enter coordinates. Time zone boundaries are approximate. You can override the automatic zone in the location picker without changing your language.

Calendar selection and day arrows use local noon. A phase button jumps to its sample instant. The four principal phases use the computed crossing times, with the corresponding name used within 6° of the phase. Intermediate phases sample the selected instant or the midpoint in angle between two crossings. **Now** restores the live view.

The sky chart opened from the header starts at the time used by the planet table, 30 minutes after civil dusk or 21:00 local time when there is no crossing. Its slider spans noon to noon, including daylight saving changes. The observing plan opens the chart at its own recommended time. The upcoming calendar and both live outlooks keep following the clock.

## Languages

**31 languages, 32 language options.** SkySeeker supports the [24 official languages of the European Union](https://european-union.europa.eu/principles-countries-history/languages_en) plus Arabic, Chinese, Hindi, Indonesian, Japanese, Korean and Turkish. Simplified and Traditional Chinese are separate options. Arabic uses a right-to-left layout.

Look for **日本語** (Japanese), **Bahasa Indonesia** (Indonesian), **한국어** (Korean) and **Türkçe** (Turkish) in the language selector in the header. Your saved choice takes priority over your browser language. The observing location can also suggest a language. The fallback is Hungarian.

In addition to the Hungarian, English and German interface, the 29 [language packs](locales/) were prepared with Google Translate and targeted corrections to observing advice and astronomical terms. Native-speaker review is pending. The site loads the selected language from its own files. It makes no translation service requests.

## Data sources & policies

| Source | Use | Notes |
|--------|-----|--------|
| [NASA CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/) | Surface albedo, `assets/lroc_color_2k.jpg` | NASA SVS, Ernie Wright, LRO/LROC, Arizona State University |
| [HYG v4.1](https://github.com/astronexus/HYG-Database/tree/main/hyg/CURRENT) | J2000 positions and apparent magnitudes | David Nash / Astronexus, separate [CC BY-SA 4.0 adaptation](vendor/sky-stars-LICENSE.txt) |
| [NOAA SWPC](https://www.swpc.noaa.gov/) | Kp, OVATION, solar wind, scales | [Space Weather Prediction Center](https://www.swpc.noaa.gov/products/planetary-k-index) |
| [National Weather Service](https://www.weather.gov/documentation/services-web-api) and [Iowa Environmental Mesonet](https://mesonet.agron.iastate.edu/cgi-bin/afos/retrieve.py?help) | Backup delivery of the NOAA DAYTDF bulletin | [Source order and limitations](#how-forecast-failover-works) |
| [Deutscher Wetterdienst](https://www.dwd.de/copyright) via [Bright Sky](https://brightsky.dev/docs/) | Hourly station forecast, aggregated by SkySeeker | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Privacy](https://brightsky.dev/privacy/) |
| [Open-Meteo](https://open-meteo.com/) | Hourly cloud cover, best match and ECMWF | [Open-Meteo terms and attribution](https://open-meteo.com/en/terms) |
| [ARISS](https://live.ariss.org/tle/), [Where the ISS at?](https://wheretheiss.at/w/developer), [CelesTrak](https://celestrak.org/), [TLE API](https://tle.ivanstanojevic.me/api/tle/25544) | Station orbital elements | [Source order, validation and cache](#how-the-station-data-stays-available) |
| [OSM / Nominatim](https://operations.osmfoundation.org/policies/nominatim/) | Geocoding | At most one request per second, no bulk use |
| [tz-lookup](https://github.com/photostructure/tz-lookup) | Coordinate to time zone | [CC0 library and OpenStreetMap boundary attribution](vendor/tz-lookup-LICENSE.txt) |
| OSM tiles | Map background | [Tile usage policy](https://operations.osmfoundation.org/policies/tiles/), attribution on the map |
| [Astronomy Engine](https://github.com/cosinekitty/astronomy) | Ephemerides | MIT — vendored |
| [satellite.js](https://github.com/shashwatak/satellite-js) | SGP4 | MIT — vendored |
| [Leaflet](https://leafletjs.com/) | Map UI | BSD-2-Clause — vendored |

See `vendor/*-LICENSE.txt` for third-party licenses. Project license [MIT](./LICENSE) © Peter Zsak.

## Project structure

```
index.html      # page, location, daily tables and calendar
plan.*          # evening preferences, recommendation, altitude chart
timezone.*      # local time zone selection and override
forecast.js     # automatic source selection and hourly weather checks
freshness.js    # independent status of live data feeds
hemispheres.*   # hands-on exercises with different viewpoints
languages.js    # on-demand language loading
locales/        # 29 additional language packs
observing.js    # plain-language advice, reading links and shared weather
iss-orbit.js    # ISS provider selection, TLE validation and cache
station.js      # viewing windows, live position and ten-day pass table
aurora.js       # 24-hour forecast, solar wind and short-term model
explorer.*      # observation date, lunar timeline, glossary and styles
moon.js         # lunar surface projection and lighting
moon-lesson.*   # interactive phase model and exercise
sky-map.*       # interactive horizon projection and motion
tests/          # numerical and browser regression checks
assets/         # lunar albedo, icon and illustrative landscape
i18n.js         # UI / glossary / moon names / events (hu, en, de)
vendor/         # astronomy, satellite.js, leaflet (+ licenses)
docs/           # screenshots, visual design notes and accuracy checks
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
node tests/forecast.cjs
node tests/iss-orbit.cjs
node tests/reference.cjs
node tests/languages.cjs
python3 -B tests/explorer.py
python3 -B tests/station.py
python3 -B tests/station_fallback.py
python3 -B tests/plan.py
python3 -B tests/timezone.py
python3 -B tests/hemispheres.py
python3 -B tests/freshness.py
python3 -B tests/forecast_fallback.py
python3 -B tests/languages.py
```

The [independent comparison](docs/validation.md) checks 432 positions against Skyfield and JPL DE421, including the endpoints of 216 two-hour paths. The browser tests cover evening preferences, local dates across midnight, all 32 language options, missing and stale forecasts, both hemispheres, a pass in progress, multiple viewing windows, language changes, daylight saving transitions and mobile layouts. The station tests simulate failures, corrupt records, reuse after a reload and recovery after an outage. Forecast tests cover timeouts, rate limits, year rollover, distant stations, incomplete data, source attribution and recovery. Browser tests use fixed dates and simulated service responses.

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

Generate the English template with `node tests/languages.cjs --template`. Update every file in `locales/` when adding events, glossary entries or interface strings. For a new locale, register its code, native name and regional format in `languages.js`, save a translated `locales/<code>.json` and update the expected language list in `tests/languages.py` and the pack count in `tests/languages.cjs`. Preserve placeholders such as `{0}` and `{time}`. Run both language checks and ask a native speaker to review the recommendations in context.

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
