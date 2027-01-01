# SkySeeker · ÉgboltKémlelő

[Open SkySeeker](https://egboltkemlelo.zsaklak.hu/) · [Magyar leírás](README.hu.md) · [Accuracy checks](docs/validation.md)

**What can I see tonight, when should I go outside and which way should I look?** Choose your location and open the [evening observing plan](https://egboltkemlelo.zsaklak.hu/#plan). Budapest is the starting location if no other location is available.

[![SkySeeker showing a waning crescent, where to look for it and the eight lunar phases](docs/screenshot-en.png)](https://egboltkemlelo.zsaklak.hu/)

## Plan your evening

1. **Pick a target.** Choose the Moon, a planet or a bright star, or let SkySeeker find a suitable object.
2. **Choose a time.** Try the whole evening, before 10 pm or after 10 pm. The browser remembers your preferences.
3. **Find your way.** Read the name, local date and time, direction and height above the horizon. Open the map to see the same object at that exact time.

[![An evening in Budapest with the best time to look for Capella, its height above the horizon and expected cloud cover](docs/plan-en.png)](https://egboltkemlelo.zsaklak.hu/#plan)

The curve shows how high the object gets as the evening unfolds. The dot marks the recommended time. Open the explanation to see why it was chosen. Select an underlined term to learn what it means, then follow the links to the original data. Use the crescent button in the header to dim the screen and switch to red tones outdoors.

## Explore the sky

Open [Explore](https://egboltkemlelo.zsaklak.hu/#explore) in the header to find all ten tools. For a first visit try a ten-minute walk. Find the first star on the map, hide the labels, then tap the same point from memory.

| Question | What to try |
| --- | --- |
| Which light am I looking at? | [What is that bright dot?](https://egboltkemlelo.zsaklak.hu/#lab-identify) accepts a manual direction and height or your phone’s orientation. Check the nearby candidates against the surrounding stars. Compass readings can drift. |
| What can I find in a few minutes? | [Guided sky walk](https://egboltkemlelo.zsaklak.hu/#lab-tour) offers 10, 20 or 45 minutes with a chart, questions and alternative targets. Walks shorten if few targets qualify. Closing the full map returns you to the same stop, target and open question. Narration requires an installed voice in your language. |
| Does the roof block my view? | In [My horizon](https://egboltkemlelo.zsaklak.hu/#lab-horizon), draw the outline or use the sliders. Save it for the current coordinates. The chart, evening and weekly plans and station passes use the saved obstructions. |
| Where and when should I go? | In [Weekly planner](https://egboltkemlelo.zsaklak.hu/#lab-week), save up to four places using the location picker. Compare seven nights for a target, including predawn hours. Unknown cloud cover is marked separately. Download a 15-minute window as an [iCalendar file](https://www.rfc-editor.org/rfc/rfc5545). |
| Can I see the eclipse here? | [Local sky events](https://egboltkemlelo.zsaklak.hu/#lab-events) shows directions and local viewing windows. Compare Luxor, Budapest and Tokyo for [2 August 2027](https://eclipse.gsfc.nasa.gov/SEgoogle/SEgoogle2001/SE2027Aug02Tgoogle.html). You can also replay lunar eclipses and planetary conjunctions. |
| Why does the space station disappear? | [Track the space station](https://egboltkemlelo.zsaklak.hu/#lab-station) rehearses a pass and follows its predicted position after a countdown. Long countdowns show days, hours and minutes. Within a day the clock counts down in seconds. Earth’s shadow cuts off sunlight. Live tracking stops with expired orbit data. |
| Which crater should I look for? | The [Moon atlas](https://egboltkemlelo.zsaklak.hu/#lab-atlas) compares the same feature on two dates and suggests targets for your equipment. Explore five plains, five craters and six Apollo landing sites. Equipment on the Moon is too small to see from Earth. |
| When should I watch for meteors? | [Meteor showers](https://egboltkemlelo.zsaklak.hu/#lab-meteors) compares three nights hour by hour for nine showers from the [2027 calendar](https://www.imo.net/files/meteor-shower/cal2027.pdf). Bars rank conditions. Record actual sightings and observing duration with the counter. |
| Would two classrooms see the same sky? | [Classroom experiment](https://egboltkemlelo.zsaklak.hu/#lab-class) shares a question, a UTC minute and two of 18 cities. Students predict the result and compare the views. The link leaves the recipient’s saved location intact and needs no account. |
| How many stars disappear in city light? | In [Observing journal](https://egboltkemlelo.zsaklak.hu/#lab-journal), predict and record naked-eye sightings, including attempts with zero stars. Compare the same star pattern in town and in the countryside under similar cloud and Moon conditions. |

**Solar safety.** Use proper eclipse glasses for direct solar viewing. Ordinary sunglasses are unsafe. Cameras, binoculars and telescopes require suitable solar filters mounted on the front. Playback timings are estimates. [NASA viewing safety](https://science.nasa.gov/eclipses/safety/)

**Looking back at another week?** Only 15-minute windows whose start has not passed can be recommended or exported. This applies to manually selected dates and comparisons across time zones. You can still explore past nights on the local chart. If the entire week is in the past, choose **Now** to return to the present.

**Which year is this night in?** When a week spans New Year or you plan for another year, both the list and the recommendation show the year. Dates follow the observing site's local time. If you start observing on December 31, times after midnight fall on January 1.

**Using the keyboard?** Press Tab to move between controls. When the forecast refreshes, focus stays on the same action for the same site and night. If that time can no longer be saved, focus moves to the chart for that night or, if unavailable, the target selector.

**Why is the camera disabled?** The Sun must be at least 6° below the horizon. Open the page over a secure connection and turn on phone tracking. If the browser cannot report your direction, you can still point the chart manually. If access was denied, check motion and camera permissions. If the camera fails to start, close other apps using it and try again. Nearby magnetic interference can affect compass readings.

**Meteor observation failed to save?** Closing the counter ends the measurement. If storage fails, a notice on the page shows the count and duration with options to retry or download the unsaved observations. Where session storage is allowed, reloading the same tab restores pending measurements. If all storage is blocked, download them before reloading or leaving. The file contains just the shower code, start in Universal Time, count and duration in milliseconds.

**On your device.** The camera preview, journal, sketches, photos and meteor counts stay local. Sensors and camera may require a secure connection and permission. Clearing browser data can remove saved observations. The journal export omits coordinates, pictures and notes. Calendar files may include place names. Explicitly comparing locations also sends the additional coordinates to weather services.

**How it works.** The weekly planner prefers eligible intervals with fresh forecasts. If none are available it ranks sky positions alone. The [event calculator](lab-events.js) uses the bundled ephemeris. The [atlas tests](tests/lab-education.cjs) compare illumination and orientation with five reference dates. Explore [NASA’s daily Moon guide](https://science.nasa.gov/moon/daily-moon-guide/) and [Globe at Night](https://globeatnight.org/campaigns/) for related activities.

## What could I see in the next 24 hours?

**[International Space Station](https://egboltkemlelo.zsaklak.hu/#card-iss)** — Look for a steady, fast-moving point of light. Each opportunity has a start and end time, direction, highest point and cloud forecast when available. Open the ten-day table for more passes and the orbit data. If a provider is unavailable or sends unusable data, SkySeeker automatically tries the next one. The bottom of the panel names the provider used and shows when the orbit was measured or calculated.

**If a refresh fails**, the panel tells you when it is using a saved orbit. Once that orbit expires, the panel reports that it cannot predict visibility. A visible pass may still occur.

![Two viewing windows in Tokyo early on 2 January 2027, in local time](docs/station-en.png)

**[Aurora](https://egboltkemlelo.zsaklak.hu/#card-aurora)** — The first line tells you whether a sighting is plausible from your location. It uses only sufficiently dark parts of the coming day. Open the **Aurora map** to compare your location (the dot) with the expected auroral zone (the coloured band) at the displayed time. Even outside the band you might see an aurora on the horizon or later in the night.

**How strong is the storm?** The panel pairs each global rating with words such as “Minor storm (G1)”. Local visibility also depends on your latitude, darkness and clouds. “Completed interval” refers to the previous three-hour period. A preliminary estimate may change as more measurements arrive.

**Solar wind** is a stream of particles from the Sun. Along with its speed, the direction of the magnetic field it carries matters. A sustained southward field can favour auroral activity. Each reading has its own timestamp in the selected location’s time zone.

The two outlooks always follow the current time. You can compare other dates on the Moon calendar without changing them.

**[Cloud cover](https://egboltkemlelo.zsaklak.hu/#card-night)** — The evening plan, night panel and station passes share one cloud forecast. When the source provides three-hour values, the plan and pass list show the time range next to the percentage. A value of 70% means clouds may cover about seven tenths of the sky. You may still see a particular star.

**If a service goes down**, SkySeeker tries another source automatically. Cloud and aurora forecasts update independently. Each panel shows the source in use and how long its data remain valid. If no usable forecast is available, the app flags the gap. The sky map, Moon lesson and local position calculations still work.

## Things to try

1. **Will the bright part of the Moon grow tomorrow?** Open the [Moon lesson](docs/moon-lesson.png) and compare first and last quarter. Both look half lit. Follow the direction of sunlight and test your prediction.
2. **Where will a planet be two hours from now?** Pick one above the horizon on the [sky map](docs/sky-map.png), predict its direction and reveal the two-hour track. The rim is the horizon, the centre is directly overhead.
3. **Which star hardly moves?** Select Budapest, choose Polaris and start playback. Compare it with another bright star. Polaris is very close to the direction of Earth's rotation axis.
4. **Does the Moon look the same from Cape Town?** Open **Skies around the world** from the chart or Moon lesson. Predict the lunar phase at two sites, compare Polaris at the equator and in the Arctic, then follow the Southern Cross from Rio de Janeiro. These exercises leave your chosen location unchanged.

The chart plots 1,637 catalogue stars across the whole sky, six optional star patterns, the Sun, Moon and five planets. The calendar lists upcoming full moons and observing events. **Learn** opens a searchable glossary of 51 terms.

## How to read the estimates

| Question | How the estimate works | Further reading |
| --- | --- | --- |
| When can I see an eclipse? | Each phase is checked against the local horizon and the saved skyline. The Moon can set before the global maximum. | [NASA solar path](https://eclipse.gsfc.nasa.gov/SEpath/SEpath2001/SE2027Aug02Tpath.html) · [NASA lunar catalogue](https://eclipse.gsfc.nasa.gov/LEcat5/LE2001-2100.html) |
| Do the planets touch? | A conjunction here means equal apparent geocentric ecliptic longitude. Angular separation can still be substantial. The viewer checks 24 hours on either side for both planets above the skyline and the Sun at least 6° below the horizon. | [Conjunction calculation](lab-events.js) |
| How are meteor hours ranked? | With the Sun at least 12° below the horizon, the score combines radiant height, time from maximum, moonlight and available cloud cover. Missing cloud data remain unknown. | [Heuristic](lab-meteors.js) · [2027 shower calendar](https://www.imo.net/files/meteor-shower/cal2027.pdf) |
| What makes a good target? | Every 15 minutes from 16:00 to just before 02:00 the next day, the planner looks for objects at least 15° high with the Sun at least 6° below the horizon. Higher, brighter targets under darker, clearer skies score better. | [Ranking code](plan.js) · [NASA skywatching](https://science.nasa.gov/skywatching/) |
| When is it dark? | Astronomical night starts when the Sun is 18° below the horizon. The night panel finds the longest interval of at least 20 minutes without the Moon above the horizon, then shows average cloud cover when forecasts span the whole remaining night. Each forecast interval is weighted by its overlap with the remaining night. | [US Naval Observatory](https://aa.usno.navy.mil/faq/RST_defs) · [Hourly weather variables](https://open-meteo.com/en/docs) |
| Could the station be visible? | The station must be sunlit and at least 10° above the horizon, with the Sun more than 6° below it, for at least 15 seconds. The app samples every five seconds near a pass and approximates Earth's shadow as a cylinder. The cloud figure is for the hour of peak elevation. | [NASA viewing guide](https://www.nasa.gov/spot-the-station/) · [Orbit data format](https://celestrak.org/NORAD/documentation/gp-data-formats.php) · [Code](station.js) |
| Could I see an aurora? | Compare forecast magnetic activity (Kp, 0 to 9) with an approximate magnetic latitude threshold. Each overlapping three-hour interval must be available. The app checks for darkness every ten minutes using a solar altitude of −6° or lower. Clouds and local light pollution are outside the model. | [NOAA viewing guide](https://www.swpc.noaa.gov/content/tips-viewing-aurora) · [Short-term OVATION model](https://www.swpc.noaa.gov/products/aurora-30-minute-forecast) · [Code](aurora.js) |

The [International Cloud Atlas](https://cloudatlas.wmo.int/total-cloud-cover-and-cloud-amount.html) explains how to estimate cloud cover. The planner ranks options without assigning a probability of success. When the weather forecast is unavailable it still calculates where the objects are and how bright they appear.

The aurora estimate uses a [centred magnetic dipole](https://www.ncei.noaa.gov/products/wandering-geomagnetic-poles) and an approximate equatorward boundary of 66° − 2° × Kp. SkySeeker allows an extra 5° for distant viewing. This allowance and the darkness cutoffs are rules of thumb. The station calculation accepts orbital elements dated at most 72 hours in the past or six hours in the future. Manoeuvres and data age can shift predictions. Check again before going out.

### How forecast failover works

If the NOAA space weather feed goes offline, **the British Geological Survey provides its own magnetic forecast**. If Open-Meteo is unavailable, **the Norwegian Meteorological Institute is the first worldwide alternative** for cloud cover. The two panels choose their sources independently.

| Order | Cloud cover | Three-hour planetary magnetic activity (Kp) |
| --- | --- | --- |
| 1 | [Open-Meteo best match](https://open-meteo.com/en/docs) | [NOAA Space Weather Prediction Center forecast](https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json) |
| 2 | [MET Norway Locationforecast](https://api.met.no/weatherapi/locationforecast/2.0/documentation) | [British Geological Survey 72-hour forecast](https://swe.bgs.ac.uk/bgs/indices.shtml?index=apforecast72hr) |
| 3 | [Deutscher Wetterdienst via Bright Sky](https://brightsky.dev/docs/) | [NOAA bulletin via the National Weather Service](https://api.weather.gov/products/types/DAY/locations/TDF/latest) |
| 4 | [National Weather Service forecast grid, where available in US areas](https://weather-gov.github.io/api/gridpoints) | [Iowa State University distribution of that bulletin](https://mesonet.agron.iastate.edu/wx/afos/p.php?pil=DAYTDF) |
| 5 | [World Weather Online via wttr.in, three-hour intervals](https://github.com/chubin/wttr.in#json-output) | — |
| 6 | [European Centre for Medium-Range Weather Forecasts via Open-Meteo](https://open-meteo.com/en/docs/ecmwf-api) | — |

The [forecast loader](forecast.js) stops at the first valid series covering the entire next 24 hours. Stale data, gaps and invalid values trigger the next source. Each source gets four seconds, except the Iowa server which gets ten. An open page checks the primary sources again every ten minutes. If Open-Meteo denies or rate-limits a request, the loader skips the last cloud source for that attempt.

**Aurora estimates.** The [British model, G.138](https://swe.bgs.ac.uk/bgs/obsy_data.shtml?data_set=e) forecasts recurring patterns from past magnetic activity. Sudden changes in the solar wind may catch it by surprise. The [parser](aurora.js) reads the planetary Kp field of the [three-hour series](https://geomag.bgs.ac.uk/data_service/space_weather/current/3hrap_gesc.json) and checks that the file was updated within an hour. The last two routes distribute the same [NOAA three-day bulletin](https://www.swpc.noaa.gov/products/3-day-forecast), accepted for 13 hours after issue. A dash indicates missing or stale data.

**Cloud intervals.** SkySeeker uses the hourly portion of the Norwegian forecast and expands merged US grid intervals only across their stated duration. Bright Sky and wttr.in require a forecast location within 50 km. The app preserves three-hour wttr.in intervals in local time, including clock changes. The issue time is often unavailable, so the first forecast day must match the current date at that location. Nightly averages weight the intervals by time and require complete coverage.

**Location and storage.** The aurora calculation keeps your location in the browser. Each weather provider contacted receives your IP address and the selected coordinates, rounded to two decimal places for MET Norway and four for other services. The browser stores a compact Norwegian forecast or a failed attempt per rounded location. It waits [at least three hours](https://docs.api.met.no/doc/locationforecast/FAQ.html) between requests for that point and honours a later server expiry. It removes expired entries on the next page load or Norwegian forecast lookup.

### Current magnetic activity and storm strength

**The two readings switch independently.** SkySeeker first checks NOAA’s [planetary Kp](https://www.swpc.noaa.gov/products/planetary-k-index) and [current storm level](https://services.swpc.noaa.gov/products/noaa-scales.json). If only the storm report is missing, the last valid NOAA Kp stays visible. The estimated storm level shows the Kp and period used for that calculation. The times are local to the selected observing site.

Two institutions produce Kp independently of NOAA. Each has two delivery routes. The [loader](geomagnetic.js) looks for the ongoing three-hour UTC interval in this order.

| Order | Source | Data accepted |
| --- | --- | --- |
| 1 | [British Geological Survey, G.137b](https://swe.bgs.ac.uk/bgs/indices.shtml?index=kpindex&info=product) | A current estimate after at least 18 minutes of observations, or a separately labelled completed interval. |
| 2 | [British Geological Survey, Global Activity Now](https://geomag.bgs.ac.uk/data_service/space_weather/Global_activity_now.html) | The actual Kp field of the [global activity series](https://geomag.bgs.ac.uk/data_service/space_weather/current/3hrap.json), updated within 30 minutes. Forecast rows are excluded. |
| 3 | [GFZ Potsdam via NASA ISWA](https://iswa.ccmc.gsfc.nasa.gov/hapi/info?id=GFZ_Indices_P3H) | Observed Kp with matching start and end times. |
| 4 | [GFZ Potsdam via the Royal Netherlands Meteorological Institute](https://hapi.spaceweather.knmi.nl/hapi/info?id=kp_index) | The same GFZ series, timestamped at the start of the interval. Both distributors may lag together. |

The current NOAA storm report must be less than one hour old. Without it, SkySeeker estimates storm strength **only from measurements in the ongoing interval**. The previous interval remains useful for Kp while measurements accumulate, including an explicitly observed value in NOAA’s forecast file as a last resort. A forecast or a completed interval cannot establish the present storm level. A dash means no usable data.

The [British thresholds](https://geomag.bgs.ac.uk/education/activitylevels.html) start G1 at Kp 5− (about 4.67). G4 includes 9− and only 9 reaches G5. SkySeeker uses G0 for activity below the storm threshold. Estimates can change and do not constitute official [NOAA alerts](https://www.swpc.noaa.gov/products/alerts-watches-and-warnings). See the [NOAA scale](https://www.spaceweather.gov/noaa-scales-explanation) and [GFZ’s calculation method](https://doi.org/10.1029/2020SW002641).

### Solar wind and short-term aurora map

**Each reading and the map switch independently.** A delayed speed measurement can switch to NASA while the magnetic field and map stay with NOAA. Each source is identified below the panel.

| Data | Primary | Automatic alternative |
| --- | --- | --- |
| Solar wind speed | [NOAA solar wind](https://www.swpc.noaa.gov/products/real-time-solar-wind) | [NASA IMAP](https://science.nasa.gov/mission/imap/) Solar Wind and Pickup Ions instrument (SWAPI), proton speed in km/s |
| North–south magnetic field | [NOAA solar wind](https://www.swpc.noaa.gov/products/real-time-solar-wind) | IMAP magnetometer (MAG), Bz in nanoteslas in geocentric solar magnetospheric coordinates (GSM) |
| Short-term map | [NOAA OVATION](https://www.swpc.noaa.gov/products/aurora-30-minute-forecast) | [British Geological Survey G.138](https://swe.bgs.ac.uk/bgs/indices.shtml?index=apforecast72hr) with the [Starkov model](https://hdl.handle.net/11250/5122843) |

**Solar wind.** After a NOAA timeout or an unusable reading, [the loader](solar-wind.js) tries NASA’s [ISWA data service](https://iswa.gsfc.nasa.gov/hapi) and then the [IMAP I-ALiRT mission service](https://github.com/IMAP-Science-Operations-Center/ialirt-data-access#query-the-database). Both carry the same spacecraft’s independent [preliminary data](https://doi.org/10.1007/s11214-025-01244-9). The speed is a quick estimate from the proton measurements. SkySeeker checks instrument, field, units where provided, and timestamps. It accepts samples less than 30 minutes old, including a genuine zero for Bz. For the direct service, the displayed time is the spacecraft packet time.

**Map.** OVATION supplies a one-degree grid of 65,160 values. Its 0–100 scale represents estimated intensity. It is not a percentage chance of a sighting. If the grid is incomplete or stale, SkySeeker selects the British three-hour Kp interval containing the instant 30 minutes from now. The [local computation](aurora-oval.js) uses equations 1–3 and Appendix A of [Sigernes et al. (2011)](https://hdl.handle.net/11250/5122843) (DOI 10.1051/swsc/2011003) with a centred magnetic dipole. The single-colour band shows the approximate main oval. It cannot resolve intensity, diffuse aurora or individual arcs. A gap later in the day can invalidate the 24-hour outlook while leaving the short-term estimate usable.

The [map](aurora-map.js) looks down on the selected geographic pole, with the observer’s meridian pointing down. It draws on demand using local coastline data. If neither source can supply a map, the map stays hidden. A valid local OVATION value can still appear separately.

### How the station data stays available

The [orbit loader](iss-orbit.js) tries the providers in this order and stops at the first usable result. These are separate delivery services. Some share the same underlying observations.

1. [ARISS](https://live.ariss.org/tle/) publishes the [Space-Track elements](https://live.ariss.org/iss.txt) it uses to point radio antennas at the station.
2. [Where the ISS at?](https://wheretheiss.at/w/developer) offers a dedicated [station orbit endpoint](https://api.wheretheiss.at/v1/satellites/25544/tles).
3. [CelesTrak](https://celestrak.org/NORAD/documentation/gp-data-formats.php) provides the catalogue record for NORAD 25544.
4. [TLE API](https://tle.ivanstanojevic.me/api/tle/25544) provides the two lines in a separate JSON response.

Each attempt has a four-second timeout. The loader checks the station identifiers, both line checksums, orbit age and whether satellite.js can calculate plausible positions. It skips records older than a valid saved orbit. Orbit requests omit observer coordinates.

The browser reuses a validated orbit for up to two hours. Recalculating the passes or changing location or language does not require another download while the orbit is current. When a refresh fails, a still-valid saved orbit retains its original retrieval and expiry times. An open page retries after ten minutes, respecting per-provider cooldowns and [CelesTrak’s two-hour interval](https://celestrak.org/usage-policy.php).

## Choosing a location when a service is down

**Which Springfield?** Search for “Springfield, US”. When several places match, the list shows coordinates, the country and region when available, and a nearby city with its straight-line distance where possible. For example, Springfield in Oregon is about 5 km from Eugene. Choose a result and check the pin on the map. Press Escape to dismiss the list.

**Only the local list is available?** A notice explains when both online searches fail, even if the local search finds a match. The local list matches full names and ignores accents. If your town is missing, try again later, pick a point on the map or enter coordinates. A separate message explains when all search sources fail.

**Check the clock before saving.** If the time zone is unknown, the page warns you that it is showing Coordinated Universal Time (UTC). Pick a zone manually for local times. The browser [saves the location and time zone together](location-store.js). If it cannot save them, you see a warning. The new choice applies to the current tab and reloading restores the previous saved settings. Older, separately stored time zones are used only for matching coordinates. Switching back to automatic time is also saved.

**Already saved a location?** If the terrain elevation is missing, SkySeeker tries to fill it in when the page loads. Once saved, that value is reused on subsequent visits. If the lookup fails, open the location picker, choose **Get terrain elevation** to retry, then **Save** to keep the result.

| Data | First choice | Automatic alternative |
| --- | --- | --- |
| Place search | [OpenStreetMap Nominatim](https://nominatim.org/) | [GeoNames via Open-Meteo](https://open-meteo.com/en/docs/geocoding-api), then the [bundled GeoNames extract](vendor/README.md) |
| Name of a selected point | Nominatim reverse lookup | A “Near” label for the closest listed settlement within 10 km. Farther away, the coordinates stand on their own. |
| Map background | OpenStreetMap | [NASA Blue Marble via GIBS](https://nasa-gibs.github.io/gibs-api-docs/access-basics/), then local Natural Earth coastlines and a coordinate grid. Both alternatives use GeoNames labels when available. |
| Elevation above sea level | Terrain height from the chosen result or [Copernicus via Open-Meteo](https://open-meteo.com/en/docs/elevation-api) | The [NOAA NCEI global elevation mosaic](https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_global_mosaic/ImageServer), then a local GeoNames height within 1 km |
| Time zone | Local boundary lookup | An available GeoNames time zone, then UTC with a warning. A saved manual override for this point takes precedence. |

**Why are there two heights?** The device reports its own position relative to a mathematical model of Earth, the [WGS84 ellipsoid defined in the browser standard](https://www.w3.org/TR/geolocation/#altitude-and-altitudeaccuracy-attributes). SkySeeker displays this reading separately, including older values saved with the device label. Observing calculations use estimated terrain elevation above sea level.

**A nearby name never moves the pin.** The models can differ on steep terrain. The NOAA mosaic includes the ocean floor, so SkySeeker skips negative pixels from this source. Zero is valid. Missing heights display a dash and an explanation that calculations assume sea level.

The two GeoNames routes share a data source. The second runs entirely in the browser once the site serves its local file. The 2027-01-01 extract includes 74,224 populated places across 245 country and territory codes, including 9,963 places in Hungary. All 61 Hungarian matches for Újtelep have region and nearby city labels. Check the time zone near boundaries, since the nearest town can be across a border.

**How do we choose a nearby city?** The [nearby city lookup](nearby-cities.js) runs in the browser and uses the [GeoNames extract](vendor/README.md) to find the nearest differently named city in the same country, 1–50 km away with at least 20,000 inhabitants. If the population of the search result is known, the city must also be larger. If no city qualifies, the hint is omitted.

The [location loader](place-sources.js) gives external requests 3.5 seconds each and skips invalid results. It shows the first usable list and requests up to 20 results per online provider. The [map](location-map.js) changes layer on a tile error or after five seconds without a response. Reopening after 30 seconds retries a failed layer. The two backup maps lack street detail. NASA imagery has native zoom levels 0–8. Additional zoom magnifies the same image.

**Privacy.** Search text is sent only on submission. Nominatim receives coordinates rounded to five decimal places for reverse lookup. Terrain requests to Open-Meteo and, if needed, NOAA use three decimal places. This includes automatic requests for missing terrain elevation on page load. Restoring elevation skips reverse geocoding. Tile services see the requested map area only when the picker is open. Denying browser location access keeps the Budapest default. The fallback does not try to infer your position from your IP address.

**Other data dependencies.** Cloud forecasts, station orbits, solar wind, planetary activity and aurora forecasts already have alternatives as described above. Some routes distribute the same underlying observations or orbital elements. Only NOAA supplies the OVATION intensity score used here. On failure the independent model shows the auroral zone without inventing an equivalent score. Ephemerides, the star catalogue, calendar entries, lunar texture and translations ship with the site.

## What changes with the date

**Observing times follow each location.** Shared lesson inputs and journal history use Universal Time (UTC). Search for a place, choose it on a map or enter coordinates. Time zone boundaries are approximate. You can override the automatic zone in the location picker without changing your language.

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
| [NASA IMAP I-ALiRT](https://science.nasa.gov/mission/imap/) | Solar wind speed and GSM Bz | [SWAPI feed](https://iswa.ccmc.gsfc.nasa.gov/hapi/info?id=imap_swapi) · [MAG feed](https://iswa.ccmc.gsfc.nasa.gov/hapi/info?id=imap_mag) · [Instrument paper](https://doi.org/10.1007/s11214-025-01244-9) |
| [Natural Earth](https://www.naturalearthdata.com/downloads/110m-physical-vectors/) | Simplified land polygons on both polar maps | [Public domain](https://www.naturalearthdata.com/about/terms-of-use/) · [Local data](vendor/README.md) |
| [British Geological Survey © UKRI](https://geomag.bgs.ac.uk/data_service/home.html) | Kp estimates, derived storm levels, aurora forecast and short-term oval | [Data suppliers](https://geomag.bgs.ac.uk/data_service/datasuppliers.html) · Contact the relevant institute for commercial use |
| [GFZ Helmholtz Centre for Geosciences, Potsdam](https://doi.org/10.5880/Kp.0001) | Preliminary Kp via NASA ISWA and KNMI, converted to a storm estimate by SkySeeker | [Matzka et al. (2021)](https://doi.org/10.1029/2020SW002641) · [Kp data](https://kp.gfz.de/en/about-kp) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [MET Norway](https://api.met.no/) | Hourly cloud cover, rounded for display and averaged by SkySeeker | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Terms](https://api.met.no/doc/TermsOfService) |
| [National Weather Service](https://www.weather.gov/documentation/services-web-api) | US cloud cover, independent of Open-Meteo | [Forecast grid](https://weather-gov.github.io/api/gridpoints) |
| [World Weather Online](https://www.worldweatheronline.com/) via [wttr.in](https://wttr.in/:help) | Three-hour cloud cover, weighted by SkySeeker | [JSON format](https://github.com/chubin/wttr.in#json-output) |
| [National Weather Service](https://www.weather.gov/documentation/services-web-api) and [Iowa Environmental Mesonet](https://mesonet.agron.iastate.edu/cgi-bin/afos/retrieve.py?help) | Backup delivery of the NOAA DAYTDF bulletin | [Source order and limitations](#how-forecast-failover-works) |
| [Deutscher Wetterdienst](https://www.dwd.de/copyright) via [Bright Sky](https://brightsky.dev/docs/) | Hourly station forecast, aggregated by SkySeeker | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Privacy](https://brightsky.dev/privacy/) |
| [Open-Meteo](https://open-meteo.com/) | Hourly cloud cover, best match and ECMWF | [Open-Meteo terms and attribution](https://open-meteo.com/en/terms) |
| [ARISS](https://live.ariss.org/tle/), [Where the ISS at?](https://wheretheiss.at/w/developer), [CelesTrak](https://celestrak.org/), [TLE API](https://tle.ivanstanojevic.me/api/tle/25544) | Station orbital elements | [Source order, validation and cache](#how-the-station-data-stays-available) |
| [OSM / Nominatim](https://operations.osmfoundation.org/policies/nominatim/) | Geocoding | At most one request per second across the application. This low-volume client queues requests per tab. Use a dedicated service before scaling up. |
| [GeoNames](https://www.geonames.org/) | Settlement search, map labels, nearby names, fallback elevation and time zone | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Data and changes](vendor/README.md) · [Open-Meteo geocoding](https://open-meteo.com/en/docs/geocoding-api) |
| [Copernicus DEM GLO-90](https://doi.org/10.5270/ESA-c5d3d65) | Approximate terrain height | [Open-Meteo Elevation API](https://open-meteo.com/en/docs/elevation-api) |
| [NOAA National Centers for Environmental Information](https://www.ncei.noaa.gov/) | Independent terrain service, including remote and polar locations | [Global elevation mosaic](https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_global_mosaic/ImageServer) |
| [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/) | Blue Marble shaded relief and bathymetry | [Global Imagery Browse Services](https://nasa-gibs.github.io/gibs-api-docs/) · [NASA media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/) |
| [tz-lookup](https://github.com/photostructure/tz-lookup) | Coordinate to time zone | [CC0 library and OpenStreetMap boundary attribution](vendor/tz-lookup-LICENSE.txt) |
| OSM tiles | Map background | [Tile usage policy](https://operations.osmfoundation.org/policies/tiles/), attribution on the map |
| [Astronomy Engine](https://github.com/cosinekitty/astronomy) | Ephemerides | MIT — vendored |
| [satellite.js](https://github.com/shashwatak/satellite-js) | SGP4 | MIT — vendored |
| [Leaflet](https://leafletjs.com/) | Map UI | BSD-2-Clause — vendored |

See `vendor/*-LICENSE.txt` for third-party licenses. Project license [MIT](./LICENSE) © Peter Zsak.

## Project structure

```
index.html      # page, location, daily tables and calendar
lab.js, lab.css # observing tool menu, dialog lifecycle, calendar export
lab-*.js        # field, planning, event, meteor, atlas, class and journal tools
lab-*.css       # responsive observing tool layouts
plan.*          # evening preferences, recommendation, altitude chart
timezone.*      # local time zone selection and override
place-sources.js # geocoding, nearby places and elevation
nearby-cities.js # nearby city hints for place search
location-store.js # saved coordinates, time zone and terrain
location-map.js # map background, service switching and local overlay
tools/build-places.py # refresh the optional GeoNames extract
forecast.js     # automatic source selection and hourly weather checks
met-weather.js  # MET Norway hourly values and per-location cache
nws-weather.js  # US grid lookup and cloud cover intervals
wttr-weather.js # three-hour local forecasts and clock changes
freshness.js    # independent status of live data feeds
hemispheres.*   # hands-on exercises with different viewpoints
languages.js    # on-demand language loading
locales/        # 29 additional language packs
observing.js    # plain-language advice, reading links and shared weather
iss-orbit.js    # ISS provider selection, TLE validation and cache
station.js      # viewing windows, live position and ten-day pass table
aurora.js       # 24-hour outlook and source selection for space weather
geomagnetic.js  # independent planetary Kp sources and storm estimates
solar-wind.js   # NASA IMAP SWAPI and MAG readings
aurora-oval.js  # Kp-based boundaries of the main auroral oval
aurora-map.js   # polar view of OVATION or the estimated oval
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

[Open the local site](http://127.0.0.1:4173/). Serving over HTTP enables canvas access to the lunar texture. Local calculations, the chart, the lesson, basic place search and the simplified map can run without third-party services. Live weather, orbital updates and space weather require external data. Location selection is stored in this browser when storage is available.

## Checks

The [release suite](tests/release.py) starts its own local server. It runs every JavaScript test and ten browser test suites. In a Python environment with Node.js available, use the same commands as [GitHub Actions](.github/workflows/release-checks.yml) with Python 3.12 and Node.js 24.

```bash
python3 -m pip install playwright==1.60.0
python3 -m playwright install chromium
SKY_BROWSER=chromium python3 -B tests/release.py
```

The workflow runs on pushes to main, pull requests and manual dispatch. For main pushes to this repository it also compares selected public files with the checkout. The workflow has read-only access. GitHub Pages publishes independently, so run the suite locally before pushing.

The [location checks](tests/location_resilience.py) cover duplicate names, search outages, unknown time zones and failed saves. The [nearby city tests](tests/nearby-cities.cjs) cover population and distance limits. The [saved location tests](tests/saved_location.py) cover older records, zero elevation, delayed responses and changes in a second tab. The [terrain checks](tests/terrain.cjs) cover a remote mountain point, invalid responses and device readings. The [map test](tests/location_map.py) advances a virtual clock across the five-second timeout and separate 30-second retry windows.

The [planning checks](tests/lab-planning.py) cover local dates across New Year, keyboard focus after refresh, expired starts, calendar export and resuming a walk after closing the chart. The [meteor tests](tests/lab-events.py) simulate exhausted and blocked storage. The [phone tests](tests/lab-field.py) cover missing orientation data, insecure connections, permission errors, camera startup failures and retries with simulated sensor events and a camera stream. Field accuracy on physical phones still needs verification.

For individual checks, start the static server above. The browser scripts default to installed Chrome. Set `SKY_BROWSER=chromium` to use Playwright Chromium.

```bash
node tests/astronomy.cjs
node tests/aurora.cjs
node tests/geomagnetic.cjs
node tests/place-sources.cjs
node tests/nearby-cities.cjs
node tests/terrain.cjs
node tests/aurora-oval.cjs
node tests/solar-wind.cjs
node tests/forecast.cjs
node tests/met-weather.cjs
node tests/nws-weather.cjs
node tests/wttr-weather.cjs
node tests/iss-orbit.cjs
node tests/reference.cjs
node tests/languages.cjs
node tests/lab-calendar.cjs
node tests/lab-events.cjs
node tests/lab-field.cjs
node tests/lab-education.cjs
python3 -B tests/lab-events.py
python3 -B tests/lab-field.py
python3 -B tests/lab-education.py
python3 -B tests/lab-planning.py
python3 -B tests/lab-ui.py
python3 -B tests/explorer.py
python3 -B tests/station.py
python3 -B tests/station_fallback.py
python3 -B tests/plan.py
python3 -B tests/timezone.py
python3 -B tests/independent_location.py
python3 -B tests/location_resilience.py
python3 -B tests/saved_location.py
python3 -B tests/location_map.py
python3 -B tests/hemispheres.py
python3 -B tests/freshness.py
python3 -B tests/forecast_fallback.py
python3 -B tests/independent_forecast.py
python3 -B tests/independent_solar.py
python3 -B tests/independent_geomagnetic.py
python3 -B tests/languages.py
```

The [independent comparison](docs/validation.md) checks 432 positions against Skyfield and JPL DE421, including the endpoints of 216 two-hour paths. The browser tests cover evening preferences, local dates across midnight, all 32 language options, missing and stale forecasts, both hemispheres, a pass in progress, multiple viewing windows, language changes, daylight saving transitions and mobile layouts. The station tests simulate failures, corrupt records, reuse after a reload and recovery after an outage. Forecast tests cover timeouts, rate limits, year rollover, distant stations, incomplete data, source attribution, the Norwegian cache, US grids, three-hour cloud intervals and recovery. Space weather checks cover all 28 Kp values, storm thresholds, three-hour UTC boundaries, independent sensor outages, zero readings, both polar projections, model boundaries and the rendered map. Browser tests use fixed dates and simulated service responses.

The project keeps the vendored Astronomy Engine. [Stellarium Web’s Skyfield vectors](https://github.com/Stellarium/stellarium-web-engine/blob/68d8ce7f827c0761c958e664dd52bb000ead01ec/src/frames.c#L357-L399) provide a reference for geometric altitude and azimuth. The checks also cover the [illumination relation used by Celestia](https://github.com/CelestiaProject/Celestia/blob/6e17cd9e7e64f46e8fb3f15b143d653dcd6c8405/src/celengine/body.cpp#L901-L913) and angle wrapping as in [VirtualSky](https://github.com/slowe/VirtualSky/blob/gh-pages/tests.html#L115-L127).

## Fork & GitHub Pages

Before deploying a fork, review the [MET Norway terms](https://api.met.no/doc/TermsOfService). The operator must read and accept them before using the service. This low-volume site uses simple browser requests with automatic origin identification. High traffic requires a caching proxy, and more than 20 requests per second across the application requires a separate agreement.

1. Fork [SkySeeker](https://github.com/wroadd/skyseeker)
2. Settings → Pages → Source: **Deploy from a branch** → `main` / `/ (root)`
3. After the Pages build, the site appears at `https://<user>.github.io/skyseeker/`

**Rollback.** Use `git revert` on the faulty commit, rerun the release suite, push the revert to main and verify the live site. A version that stored time zones separately may require the user to select their manual time zone again.

## Add events / glossary / translations

### Events (monthly maintenance)

For the annual meteor update, also refresh the peak times and radiant coordinates in [lab-meteors.js](lab-meteors.js) from the matching International Meteor Organization calendar, along with the year labels and tests. The event viewer calculates eclipses and planetary conjunctions independently of the editorial list. Connect new curated conjunctions through the matching logic in [lab-events.js](lab-events.js).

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

- The panorama is illustrative. The home page Moon uses a fixed orthographic view with enhanced shadows, rotated for southern observers. Physical libration, local field rotation, terrain and eclipses are omitted. The separate north-up atlas includes geocentric libration. See [NASA on phases](https://science.nasa.gov/moon/moon-phases/).
- The chart projects apparent positions above a level horizon and applies the saved skyline when available. Symbol sizes are illustrative. J2000 star coordinates are rotated to the observing frame without individual proper motion. Daylight, extinction, obstructions and weather can prevent sightings.

- The full-moon list uses an approximation based on Jean Meeus’s lunar phase algorithms.
- Rise/set and twilight depend on refraction and the selected coordinates.
- Observing times are planning estimates. Obstacles and cloud patches can hide even a promising pass.

## Contributing

Issues and PRs welcome. Keep the site static (no build step required). Match existing code style and include Playwright coverage for interface changes when practical. Do not commit secrets. Respect third-party API rate limits and attribution.

## License

[MIT](./LICENSE) — Copyright (c) 2026 Peter Zsak. Third-party licenses remain under `vendor/`.
