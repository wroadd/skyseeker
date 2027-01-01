/* ÉgboltKémlelő / SkySeeker i18n — hu / en / de
 * UI strings, glossary, moon names, and helpers.
 * Register additional language packs in languages.js and locales/.
 */
const LANG_META = {
  "hu": {
    "label": "Magyar",
    "locale": "hu-HU",
    "htmlLang": "hu"
  },
  "en": {
    "label": "English",
    "locale": "en-GB",
    "htmlLang": "en"
  },
  "de": {
    "label": "Deutsch",
    "locale": "de-DE",
    "htmlLang": "de"
  }
};
const COUNTRY_LANG = {"HU": "hu", "DE": "de", "AT": "de", "LI": "de", "GB": "en", "US": "en", "AU": "en", "NZ": "en", "IE": "en", "CA": "en"};
const UI = {
  "hu": {
    "title": "ÉgboltKémlelő — következő holdtölte és égi események",
    "meta_desc": "ÉgboltKémlelő – Holdfázisok, helyi égbolttérkép, sarki fény és a Nemzetközi Űrállomás áthaladásai.",
    "brand_a": "Égbolt",
    "brand_b": "Kémlelő",
    "brand_sub": "Holdfázisok, égbolttérkép, sarki fény és a Nemzetközi Űrállomás áthaladásai",
    "loc_prefix": "Hely:",
    "loc_edit_aria": "Hely módosítása térképen",
    "loc_note_saved": "mentett hely (térkép)",
    "loc_note_geo": "böngésző geolokációja",
    "loc_note_denied": "helymeghatározás megtagadva — Budapest alapértelmezés",
    "loc_note_error": "helymeghatározás sikertelen — Budapest alapértelmezés",
    "loc_note_default": "Budapest alapértelmezés",
    "lbl_next_fm": "Következő holdtölte",
    "lbl_moon_now": "A Hold most",
    "lbl_sun": "Nap",
    "lbl_moon_local": "Hold",
    "lbl_aurora": "Sarki fény és űridőjárás",
    "lbl_planets": "Bolygók",
    "lbl_night": "Éjszakai megfigyelés",
    "lbl_iss": "Nemzetközi Űrállomás",
    "lbl_fm12": "Következő 12 holdtölte",
    "lbl_events": "Csillagászati érdekességek",
    "src_astronomy": "Astronomy Engine",
    "src_noaa": "NOAA SWPC",
    "src_celestrak": "Celestrak · satellite.js",
    "ev_window_hint": "Két hónap egyszerre, egy évre előre",
    "ev_prev": "‹ Előző",
    "ev_next": "Következő ›",
    "ev_empty": "Nincs esemény ebben az időszakban",
    "ev_cat_m": "meteorraj",
    "ev_cat_e": "fogyatkozás",
    "ev_cat_p": "bolygó",
    "ev_cat_s": "napforduló / napéjegyenlőség",
    "ev_cat_l": "Hold",
    "cd_day": "nap",
    "cd_hour": "óra",
    "cd_min": "perc",
    "cd_sec": "mp",
    "age_prefix": "kor:",
    "age_suffix": "nap",
    "next_new": "következő újhold:",
    "illum": "megvilágítottság",
    "display_zone": "Időzóna",
    "loc_modal_title": "Hely kiválasztása",
    "loc_search_ph": "Település keresése…",
    "loc_search": "Keresés",
    "loc_coords": "Koordináták:",
    "loc_name": "Név:",
    "loc_geo": "Saját helyem",
    "loc_auto": "Vissza az automatikus helyhez",
    "loc_cancel": "Mégse",
    "loc_save": "Mentés",
    "loc_close": "Bezárás",
    "loc_map_aria": "Térkép a hely kiválasztásához",
    "loc_elevation": "Tengerszint feletti magasság",
    "loc_choose": "Több találat van. Válaszd ki a megfelelő helyet.",
    "loc_near_city": "Közeli város · {city} · {distance}",
    "loc_local_only": "Az online keresők most nem érhetők el. Csak az oldal saját településjegyzékében kerestünk.",
    "loc_local_empty": "A helyi jegyzékben nincs találat. Próbáld újra később, vagy add meg a koordinátákat.",
    "loc_fetch_height": "Terepmagasság lekérése",
    "loc_unavailable": "A helykereső nem érhető el. Próbáld újra később, vagy add meg a koordinátákat.",
    "loc_device_alt": "Az eszköz által jelzett magasság",
    "loc_device_help": "Az eszköz saját viszonyítási szintet használhat. A jelzett érték ezért eltérhet a tengerszint feletti magasságtól.",
    "loc_temp": "A böngésző nem tudta menteni a beállítást. Csak az oldal újratöltéséig érvényes.",
    "zone_unknown": "A helyi időzóna ismeretlen. Az időpontok világidőben (UTC) láthatók. Kézzel választhatsz időzónát.",
    "loc_no_elev": "Nincs magasságadat. A számításhoz tengerszintet feltételezünk.",
    "loc_near": "{name} közelében",
    "map_nasa": "A NASA műholdképén az utcák nem látszanak.",
    "map_local": "Egyszerűsített térkép. A pontos helyet koordinátákkal is megadhatod.",
    "lang_label": "Nyelv",
    "lang_offer": "Váltás {lang} nyelvre?",
    "lang_offer_yes": "Igen",
    "lang_offer_no": "Most nem",
    "wiki_en_mark": "(angol)",
    "footer_intro": "Holdfázisok (lista): Jean Meeus, Astronomical Algorithms (49. fejezet), böngészőben számolva (pontosság ~1 perc).",
    "loading": "betöltés…",
    "phase_new": "Újhold",
    "phase_wax_cres": "Növekvő sarló",
    "phase_first": "Első negyed",
    "phase_wax_gib": "Növekvő hold",
    "phase_full": "Telihold",
    "phase_wan_gib": "Fogyó hold",
    "phase_last": "Utolsó negyed",
    "phase_wan_cres": "Fogyó sarló",
    "sun_rise": "Napkelte",
    "sun_set": "Napnyugta",
    "day_len": "A nappal hossza",
    "civil_tw": "Polgári szürkület",
    "astro_tw_end": "Esti csillagászati szürkület vége",
    "golden": "Esti aranyóra",
    "moon_rise": "Holdkelte",
    "moon_set": "Holdnyugta",
    "altitude": "Magasság a látóhatárhoz képest",
    "azimuth": "Irány (azimut)",
    "distance": "Távolság",
    "illumination": "Megvilágítottság",
    "libration": "A Hold látszólagos billegése",
    "brightness": "Fényesség",
    "magnitude_unit": "magnitúdó",
    "below_horizon": "(a látóhatár alatt)",
    "hour_unit": "óra",
    "min_unit": "perc",
    "planet_vis": "horizont felett",
    "planet_faint": "halvány",
    "planet_below": "horizont alatt",
    "kp_now": "Jelenlegi Kp-index",
    "ovation_pct": "Helyi becslés (OVATION)",
    "need_kp": "Tájékoztató Kp-érték itt",
    "geomag_lat": "Geomágneses szélesség",
    "solar_wind": "A napszél sebessége",
    "imf_bz": "A mágneses tér iránya (Bz)",
    "kp_forecast": "Várható legmagasabb Kp-érték",
    "g_scale": "A mágneses vihar erőssége",
    "night_astro": "Csillagászati éjszaka",
    "darkest": "Leghosszabb holdmentes időszak",
    "moon_ill_night": "A Hold megvilágítottsága az éjszaka kezdetén",
    "clouds": "Éjszakai felhőzet",
    "clouds_avg": "Átlagos éjszakai felhőzet",
    "clouds_na": "nem elérhető",
    "iss_col_date": "Dátum",
    "iss_col_start": "Kezdet",
    "iss_col_max": "Legmagasabb pont",
    "iss_col_end": "Vége",
    "iss_col_mag": "Magassági szög",
    "default_city": "Budapest",
    "months": [
      "január",
      "február",
      "március",
      "április",
      "május",
      "június",
      "július",
      "augusztus",
      "szeptember",
      "október",
      "november",
      "december"
    ],
    "err_astro_missing": "Az Astronomy Engine nem töltődött be.",
    "err_sun": "Napadatok számolása sikertelen.",
    "err_moon": "Holdadatok számolása sikertelen.",
    "err_planets": "Bolygóadatok számolása sikertelen.",
    "err_night": "Nem sikerült kiszámítani az éjszakai megfigyelés időszakát.",
    "err_night_undef": "Erre a helyre és napra nem adható meg a csillagászati éjszaka kezdete és vége. A sarkvidék közelében a szürkület akár egész éjjel tarthat.",
    "err_clouds": "Felhőzet-előrejelzés betöltése sikertelen.",
    "err_aurora": "Az űridőjárási adatok most nem érhetők el. Próbáld újra később.",
    "err_iss": "Az űrállomás pályaadatai most nem érhetők el.",
    "err_iss_retry": "Próbáld újra később.",
    "err_leaflet": "Leaflet betöltése sikertelen",
    "err_noaa": "NOAA válasz hiba",
    "sun_note": "Az időzónát a helyszín kiválasztásakor módosíthatod.",
    "blue_hour_eve": "Kék óra este: {start}–{end}.",
    "moon_rise_note": "Holdkeltekor és holdnyugtakor a korong felső pereme érinti a látóhatárt.",
    "planets_note": "A bolygók helyzete fél órával a polgári szürkület vége után ({time}). A magnitúdó a fényességet jelzi. A kisebb szám fényesebb bolygót jelent.",
    "planet_mercury": "Merkúr",
    "planet_venus": "Vénusz",
    "planet_mars": "Mars",
    "planet_jupiter": "Jupiter",
    "planet_saturn": "Szaturnusz",
    "dark_hrs": "Ebben az időszakban a Hold körülbelül {hrs} órán át a látóhatár alatt marad.",
    "dark_none": "Nincs hosszabb holdmentes időszak",
    "dark_moonlit": "A Hold a csillagászati éjszaka egészében vagy nagy részében a látóhatár felett van.",
    "clouds_src": "Az éjszakai átlagot az óránként jelzett felhőzetből számítjuk.",
    "clouds_3h": "Az átlag háromórás felhőzeti előrejelzésen alapul.",
    "clouds_updated": "Az előrejelzést ekkor kértük le: {time}.",
    "near_max": "(a környéken legfeljebb {n}%)",
    "need_kp_rare": "Itt még Kp 9-nél is ritka",
    "bz_south": "délies",
    "bz_north": "északias",
    "g_now": "most G{g}",
    "g_later": "holnapután G{g}",
    "aurora_note_base": "A NOAA adatai. A Kp-index időpontja világidő szerint {kp} UTC. Az OVATION előrejelzése erre az időpontra szól: {ov}.",
    "bgs_note": "A brit előrejelzés az eddigi mágneses aktivitásból indul ki. Ezért nem mindig jelzi előre, milyen hatással lesz a napszél hirtelen változása.",
    "oval_in": "Az övezetben",
    "oval_out": "Az övezeten kívül",
    "oval_note": "A brit mágneses előrejelzés alapján számított sáv a sarki fény várható helyét mutatja. A fény erősségét ebből nem lehet megállapítani.",
    "oval_key": "A pont a kiválasztott helyet jelöli, a színes sáv a sarki fény becsült övezete.",
    "imap_note": "Az IMAP űrszonda előzetes mérései még pontosodhatnak.",
    "storm_levels": [
      "Gyenge vihar",
      "Mérsékelt vihar",
      "Erős vihar",
      "Nagyon erős vihar",
      "Rendkívül erős vihar"
    ],
    "kp_estimate": "Előzetes becslés",
    "kp_closed": "Lezárt időszak",
    "storm_estimate": "Becsült fokozat",
    "storm_note": "A vihar erősségét az éppen tartó háromórás időszak eddigi méréseiből becsüljük. Az érték még változhat. Ez nem hivatalos riasztás.",
    "aurora_chance": "A hely geomágneses szélessége körülbelül {lat}°. A Kp {need} itt csak támpont, az észlelés helyi körülményei is számítanak.",
    "aurora_rare": "Erről a helyről még erős mágneses viharban is ritkán látni sarki fényt.",
    "aurora_ovation_caveat": "A helyi OVATION-modellérték {pct}%. A tényleges látványt a sötétség, a felhőzet és a környező fények is befolyásolják.",
    "iss_none": "A következő 10 napban innen nem várható olyan áthaladás, amely megfelel a megfigyelési feltételeknek.",
    "iss_loading": "Az űrállomás pályája alapján kiszámítjuk az áthaladásokat…",
    "iss_saved_orbit": "A frissítés nem sikerült. A legutóbb mentett, még érvényes pályaadattal számolunk.",
    "iss_note": "A táblázat legalább 15 másodperces szakaszokat mutat. Ilyenkor az űrállomás napfényt kap, legalább 10°-kal a látóhatár fölött jár, a Nap pedig több mint 6°-kal alatta van. Az időpontokat az SGP4 modell becsüli. A pályaadatok (TLE) időpontja {epoch} ({zone}). A pályaadatokat a {src} szolgáltatja ({name}).",
    "iss_alt": "A felszín felett:",
    "iss_spd": "Sebesség:",
    "loc_saving": "Mentés…",
    "loc_getting": "Hely lekérése…",
    "loc_denied": "A böngésző nem adta meg a helyet.",
    "loc_geo_fail": "Helymeghatározás sikertelen.",
    "loc_geo_ok": "Saját hely beállítva — mentsd el a Mentés gombbal.",
    "loc_searching": "Keresés…",
    "loc_search_cors": "Keresés nem elérhető.",
    "loc_search_empty": "Nincs találat.",
    "loc_search_hit": "Találat: {name}",
    "loc_search_err": "Keresési hiba.",
    "ev_pager_aria": "Események lapozása",
    "ev_prev_aria": "Előző időszak",
    "ev_next_aria": "Következő időszak",
    "gbub_aria": "Fogalom magyarázata",
    "fmt_hm": "{h} óra {m} perc",
    "below_paren": "(a látóhatár alatt)",
    "iss_now": "Földrajzi helyzet:",
    "iss_overhead": "A látóhatár felett:",
    "iss_below_now": "Jelenleg a látóhatár alatt",
    "err_satjs": "satellite.js hiányzik",
    "err_ae": "Astronomy Engine hiányzik",
    "moon_age": "Holdkor",
    "next_full_short": "Következő telihold",
    "next_new_short": "Következő újhold",
    "lunation_progress": "Ciklus állása",
    "lunation_of": "A holdhónap {pct}%-a telt el",
    "in_countdown": "még {d} nap {h} óra",
    "phase_hemisphere_n": "északi félteke nézet",
    "phase_hemisphere_s": "déli félteke nézet",
    "age_line": "kor: {age} nap · következő újhold: {date}"
  },
  "en": {
    "title": "SkySeeker — next full moon and sky events",
    "meta_desc": "SkySeeker – Moon phases, a local sky map, auroras and International Space Station passes.",
    "brand_a": "Sky",
    "brand_b": "Seeker",
    "brand_sub": "Moon phases, sky map, auroras and International Space Station passes",
    "loc_prefix": "Location:",
    "loc_edit_aria": "Change location on the map",
    "loc_note_saved": "saved location (map)",
    "loc_note_geo": "browser geolocation",
    "loc_note_denied": "location denied — Budapest default",
    "loc_note_error": "location failed — Budapest default",
    "loc_note_default": "Budapest default",
    "lbl_next_fm": "Next full moon",
    "lbl_moon_now": "Moon now",
    "lbl_sun": "Sun",
    "lbl_moon_local": "Moon",
    "lbl_aurora": "Aurora and space weather",
    "lbl_planets": "Planets",
    "lbl_night": "Night sky observation",
    "lbl_iss": "International Space Station",
    "lbl_fm12": "Next 12 full moons",
    "lbl_events": "Astronomical highlights",
    "src_astronomy": "Astronomy Engine",
    "src_noaa": "NOAA SWPC",
    "src_celestrak": "Celestrak · satellite.js",
    "ev_window_hint": "Two months at a time, up to a year ahead",
    "ev_prev": "‹ Previous",
    "ev_next": "Next ›",
    "ev_empty": "No events in this period",
    "ev_cat_m": "meteor shower",
    "ev_cat_e": "eclipse",
    "ev_cat_p": "planet",
    "ev_cat_s": "solstice / equinox",
    "ev_cat_l": "Moon",
    "cd_day": "days",
    "cd_hour": "hrs",
    "cd_min": "min",
    "cd_sec": "sec",
    "age_prefix": "age:",
    "age_suffix": "days",
    "next_new": "next new moon:",
    "illum": "illumination",
    "display_zone": "Time zone",
    "loc_modal_title": "Choose location",
    "loc_search_ph": "Search for a place…",
    "loc_search": "Search",
    "loc_coords": "Coordinates:",
    "loc_name": "Name:",
    "loc_geo": "My location",
    "loc_auto": "Back to automatic location",
    "loc_cancel": "Cancel",
    "loc_save": "Save",
    "loc_close": "Close",
    "loc_map_aria": "Map to pick a location",
    "loc_elevation": "Elevation above sea level",
    "loc_choose": "Several places match. Choose the one you want.",
    "loc_near_city": "Nearby city · {city} · {distance}",
    "loc_local_only": "Online search services are unavailable. We searched only this site’s own list of places.",
    "loc_local_empty": "No match in the local list. Try again later or enter the coordinates.",
    "loc_fetch_height": "Get terrain elevation",
    "loc_unavailable": "Place search is unavailable. Try again later or enter the coordinates.",
    "loc_device_alt": "Height reported by your device",
    "loc_device_help": "Your device may measure height from a different reference level, so the reading can differ from the height above sea level.",
    "loc_temp": "Your browser could not save this setting. It will only apply until you reload the page.",
    "zone_unknown": "The local time zone is unknown. Times are shown in Coordinated Universal Time (UTC). You can select a time zone manually.",
    "loc_no_elev": "No elevation data is available. Calculations assume sea level.",
    "loc_near": "Near {name}",
    "map_nasa": "The NASA satellite view does not show streets.",
    "map_local": "Simplified map. Enter coordinates to select a precise point.",
    "lang_label": "Language",
    "lang_offer": "Switch to {lang}?",
    "lang_offer_yes": "Yes",
    "lang_offer_no": "Not now",
    "wiki_en_mark": "(English)",
    "footer_intro": "Moon phases (list): Jean Meeus, Astronomical Algorithms (ch. 49), computed in-browser (~1 min accuracy).",
    "loading": "loading…",
    "phase_new": "New Moon",
    "phase_wax_cres": "Waxing crescent",
    "phase_first": "First quarter",
    "phase_wax_gib": "Waxing gibbous",
    "phase_full": "Full Moon",
    "phase_wan_gib": "Waning gibbous",
    "phase_last": "Last quarter",
    "phase_wan_cres": "Waning crescent",
    "sun_rise": "Sunrise",
    "sun_set": "Sunset",
    "day_len": "Day length",
    "civil_tw": "Civil twilight",
    "astro_tw_end": "End of astronomical twilight",
    "golden": "Evening golden hour",
    "moon_rise": "Moonrise",
    "moon_set": "Moonset",
    "altitude": "Angle above the horizon",
    "azimuth": "Direction (azimuth)",
    "distance": "Distance",
    "illumination": "Illumination",
    "libration": "Apparent wobble of the Moon",
    "brightness": "Brightness",
    "magnitude_unit": "magnitude",
    "below_horizon": "(below the horizon)",
    "hour_unit": "h",
    "min_unit": "min",
    "planet_vis": "above horizon",
    "planet_faint": "faint",
    "planet_below": "below horizon",
    "kp_now": "Current Kp index",
    "ovation_pct": "Local estimate (OVATION)",
    "need_kp": "Rough Kp guide for this location",
    "geomag_lat": "Geomagnetic latitude",
    "solar_wind": "Solar wind speed",
    "imf_bz": "Magnetic field direction (Bz)",
    "kp_forecast": "Highest forecast Kp",
    "g_scale": "Magnetic storm level",
    "night_astro": "Astronomical night",
    "darkest": "Longest moonless period",
    "moon_ill_night": "Moon illumination at nightfall",
    "clouds": "Cloud cover at night",
    "clouds_avg": "Average cloud cover at night",
    "clouds_na": "unavailable",
    "iss_col_date": "Date",
    "iss_col_start": "Start",
    "iss_col_max": "At highest point",
    "iss_col_end": "End",
    "iss_col_mag": "Peak altitude",
    "default_city": "Budapest",
    "months": [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December"
    ],
    "err_astro_missing": "Astronomy Engine failed to load.",
    "err_sun": "Could not compute Sun data.",
    "err_moon": "Could not compute Moon data.",
    "err_planets": "Could not compute planet data.",
    "err_night": "Could not calculate the observing period.",
    "err_night_undef": "The start and end of astronomical night could not be determined here on this date. Near the poles, twilight can last all night.",
    "err_clouds": "Cloud forecast failed to load.",
    "err_aurora": "Space weather data is unavailable. Try again later.",
    "err_iss": "The space station’s orbital data is unavailable.",
    "err_iss_retry": "Try again later.",
    "err_leaflet": "Failed to load Leaflet",
    "err_noaa": "NOAA response error",
    "sun_note": "You can change the time zone in the location picker.",
    "blue_hour_eve": "Evening blue hour: {start}–{end}.",
    "moon_rise_note": "At moonrise and moonset, the upper edge of the Moon touches the horizon.",
    "planets_note": "Planet positions 30 minutes after civil twilight ends ({time}). The lower the magnitude, the brighter the planet.",
    "planet_mercury": "Mercury",
    "planet_venus": "Venus",
    "planet_mars": "Mars",
    "planet_jupiter": "Jupiter",
    "planet_saturn": "Saturn",
    "dark_hrs": "During this period the Moon stays below the horizon for about {hrs} hours.",
    "dark_none": "No long moonless period",
    "dark_moonlit": "The Moon is above the horizon for all or most of the astronomical night.",
    "clouds_src": "We calculate the nightly average from the hourly cloud cover forecasts.",
    "clouds_3h": "We calculate the average from cloud cover forecasts at three-hour intervals.",
    "clouds_updated": "Forecast retrieved at {time}.",
    "near_max": "(up to {n}% nearby)",
    "need_kp_rare": "Rare here even at Kp 9",
    "bz_south": "southward",
    "bz_north": "northward",
    "g_now": "now G{g}",
    "g_later": "in 2 days G{g}",
    "aurora_note_base": "NOAA data. Kp reading at {kp} UTC. OVATION forecast for {ov}.",
    "bgs_note": "The British forecast uses recent geomagnetic activity. It may therefore miss the effects of sudden changes in the solar wind.",
    "oval_in": "Inside the zone",
    "oval_out": "Outside the zone",
    "oval_note": "The band shows where auroras are expected based on the UK geomagnetic forecast. It gives no indication of how bright they will be.",
    "oval_key": "The dot marks the selected location. The coloured band shows the estimated auroral zone.",
    "imap_note": "These preliminary measurements from the IMAP spacecraft may be revised.",
    "storm_levels": [
      "Minor storm",
      "Moderate storm",
      "Strong storm",
      "Severe storm",
      "Extreme storm"
    ],
    "kp_estimate": "Preliminary estimate",
    "kp_closed": "Completed interval",
    "storm_estimate": "Estimated level",
    "storm_note": "We estimate storm strength from measurements collected so far in the current three-hour interval. The estimate can change. It is not an official alert.",
    "aurora_chance": "The geomagnetic latitude is about {lat}°. Kp {need} is a rough guide here. Local viewing conditions also matter.",
    "aurora_rare": "Auroras are rare here even during strong magnetic storms.",
    "aurora_ovation_caveat": "The local OVATION model value is {pct}%. Visibility also depends on darkness, clouds and nearby lights.",
    "iss_none": "No passes here meet the viewing conditions in the next 10 days.",
    "iss_loading": "Calculating passes from the space station’s orbit…",
    "iss_saved_orbit": "The update failed. We’re using the last saved orbit, which is still valid.",
    "iss_note": "The table shows intervals of at least 15 seconds when the station is sunlit and at least 10° above the horizon while the Sun is more than 6° below it. The SGP4 model estimates the times using orbital data (TLE) for {epoch} ({zone}). Data from {src} (catalogue number {name}).",
    "iss_alt": "Height above Earth:",
    "iss_spd": "Speed:",
    "loc_saving": "Saving…",
    "loc_getting": "Getting location…",
    "loc_denied": "The browser did not share your location.",
    "loc_geo_fail": "Geolocation failed.",
    "loc_geo_ok": "Own location set — save it with Save.",
    "loc_searching": "Searching…",
    "loc_search_cors": "Search unavailable.",
    "loc_search_empty": "No results.",
    "loc_search_hit": "Found: {name}",
    "loc_search_err": "Search error.",
    "ev_pager_aria": "Event pager",
    "ev_prev_aria": "Previous period",
    "ev_next_aria": "Next period",
    "gbub_aria": "Glossary explanation",
    "fmt_hm": "{h} hours {m} minutes",
    "below_paren": "(below the horizon)",
    "iss_now": "Position over Earth:",
    "iss_overhead": "Above the horizon:",
    "iss_below_now": "Currently below the horizon",
    "err_satjs": "satellite.js missing",
    "err_ae": "Astronomy Engine missing",
    "moon_age": "Moon age",
    "next_full_short": "Next full moon",
    "next_new_short": "Next new moon",
    "lunation_progress": "Cycle progress",
    "lunation_of": "{pct}% through the lunar month",
    "in_countdown": "{d}d {h}h left",
    "phase_hemisphere_n": "northern-hemisphere view",
    "phase_hemisphere_s": "southern-hemisphere view",
    "age_line": "age: {age} days · next new moon: {date}"
  },
  "de": {
    "title": "SkySeeker — nächster Vollmond und Himmelsereignisse",
    "meta_desc": "SkySeeker – Mondphasen, Sternkarte für deinen Standort, Polarlichter und Überflüge der Internationalen Raumstation.",
    "brand_a": "Sky",
    "brand_b": "Seeker",
    "brand_sub": "Mondphasen, Sternkarte, Polarlichter und Überflüge der Internationalen Raumstation",
    "loc_prefix": "Ort:",
    "loc_edit_aria": "Ort auf der Karte ändern",
    "loc_note_saved": "gespeicherter Ort (Karte)",
    "loc_note_geo": "Browser-Geolokalisierung",
    "loc_note_denied": "Standort verweigert — Standard Budapest",
    "loc_note_error": "Standort fehlgeschlagen — Standard Budapest",
    "loc_note_default": "Standard Budapest",
    "lbl_next_fm": "Nächster Vollmond",
    "lbl_moon_now": "Mond jetzt",
    "lbl_sun": "Sonne",
    "lbl_moon_local": "Mond",
    "lbl_aurora": "Polarlicht und Weltraumwetter",
    "lbl_planets": "Planeten",
    "lbl_night": "Beobachtung bei Nacht",
    "lbl_iss": "Internationale Raumstation",
    "lbl_fm12": "Nächste 12 Vollmonde",
    "lbl_events": "Astronomische Highlights",
    "src_astronomy": "Astronomy Engine",
    "src_noaa": "NOAA SWPC",
    "src_celestrak": "Celestrak · satellite.js",
    "ev_window_hint": "Zwei Monate auf einmal, bis zu einem Jahr im Voraus",
    "ev_prev": "‹ Zurück",
    "ev_next": "Weiter ›",
    "ev_empty": "Keine Ereignisse in diesem Zeitraum",
    "ev_cat_m": "Meteorstrom",
    "ev_cat_e": "Finsternis",
    "ev_cat_p": "Planet",
    "ev_cat_s": "Sonnenwende / Tagundnachtgleiche",
    "ev_cat_l": "Mond",
    "cd_day": "Tage",
    "cd_hour": "Std",
    "cd_min": "Min",
    "cd_sec": "Sek",
    "age_prefix": "Alter:",
    "age_suffix": "Tage",
    "next_new": "nächster Neumond:",
    "illum": "Beleuchtung",
    "display_zone": "Zeitzone",
    "loc_modal_title": "Ort wählen",
    "loc_search_ph": "Ort suchen…",
    "loc_search": "Suchen",
    "loc_coords": "Koordinaten:",
    "loc_name": "Name:",
    "loc_geo": "Mein Standort",
    "loc_auto": "Zurück zum automatischen Ort",
    "loc_cancel": "Abbrechen",
    "loc_save": "Speichern",
    "loc_close": "Schließen",
    "loc_map_aria": "Karte zur Ortswahl",
    "loc_elevation": "Höhe über dem Meeresspiegel",
    "loc_choose": "Es gibt mehrere Treffer. Wähle den passenden Ort aus.",
    "loc_near_city": "Stadt in der Nähe · {city} · {distance}",
    "loc_local_only": "Die Online-Suchdienste sind derzeit nicht erreichbar. Wir haben nur das Ortsverzeichnis dieser Seite durchsucht.",
    "loc_local_empty": "Kein Treffer im lokalen Verzeichnis. Versuche es später erneut oder gib die Koordinaten ein.",
    "loc_fetch_height": "Geländehöhe abrufen",
    "loc_unavailable": "Die Ortssuche ist nicht verfügbar. Versuche es später erneut oder gib die Koordinaten ein.",
    "loc_device_alt": "Vom Gerät gemeldete Höhe",
    "loc_device_help": "Dein Gerät kann die Höhe von einem anderen Bezugspunkt aus messen. Der Wert kann daher von der Höhe über dem Meeresspiegel abweichen.",
    "loc_temp": "Dein Browser konnte die Einstellung nicht speichern. Sie gilt nur, bis du die Seite neu lädst.",
    "zone_unknown": "Die örtliche Zeitzone ist unbekannt. Die Zeiten werden in koordinierter Weltzeit (UTC) angezeigt. Du kannst die Zeitzone manuell auswählen.",
    "loc_no_elev": "Es liegen keine Höhendaten vor. Für die Berechnungen nehmen wir Meereshöhe an.",
    "loc_near": "In der Nähe von {name}",
    "map_nasa": "Auf dem NASA-Satellitenbild sind keine Straßen zu sehen.",
    "map_local": "Vereinfachte Karte. Für eine genaue Position kannst du Koordinaten eingeben.",
    "lang_label": "Sprache",
    "lang_offer": "Auf {lang} umschalten?",
    "lang_offer_yes": "Ja",
    "lang_offer_no": "Nicht jetzt",
    "wiki_en_mark": "(Englisch)",
    "footer_intro": "Mondphasen (Liste): Jean Meeus, Astronomical Algorithms (Kap. 49), im Browser berechnet (~1 Min. Genauigkeit).",
    "loading": "laden…",
    "phase_new": "Neumond",
    "phase_wax_cres": "Zunehmende Sichel",
    "phase_first": "Erstes Viertel",
    "phase_wax_gib": "Zunehmender Mond",
    "phase_full": "Vollmond",
    "phase_wan_gib": "Abnehmender Mond",
    "phase_last": "Letztes Viertel",
    "phase_wan_cres": "Abnehmende Sichel",
    "sun_rise": "Sonnenaufgang",
    "sun_set": "Sonnenuntergang",
    "day_len": "Tageslänge",
    "civil_tw": "Bürgerliche Dämmerung",
    "astro_tw_end": "Ende der astronomischen Abenddämmerung",
    "golden": "Goldene Stunde am Abend",
    "moon_rise": "Mondaufgang",
    "moon_set": "Monduntergang",
    "altitude": "Höhenwinkel",
    "azimuth": "Richtung (Azimut)",
    "distance": "Entfernung",
    "illumination": "Beleuchtung",
    "libration": "Scheinbares Schwanken des Mondes",
    "brightness": "Helligkeit",
    "magnitude_unit": "Magnitude",
    "below_horizon": "(unter dem Horizont)",
    "hour_unit": "Std",
    "min_unit": "Min",
    "planet_vis": "über dem Horizont",
    "planet_faint": "schwach",
    "planet_below": "unter dem Horizont",
    "kp_now": "Aktueller Kp-Index",
    "ovation_pct": "Örtliche Schätzung (OVATION)",
    "need_kp": "Kp-Richtwert für diesen Ort",
    "geomag_lat": "Geomagnetische Breite",
    "solar_wind": "Geschwindigkeit des Sonnenwinds",
    "imf_bz": "Richtung des Magnetfelds (Bz)",
    "kp_forecast": "Höchster vorhergesagter Kp-Wert",
    "g_scale": "Stärke des Magnetsturms",
    "night_astro": "Astronomische Nacht",
    "darkest": "Längste Zeit ohne Mond",
    "moon_ill_night": "Mondbeleuchtung bei Nachtbeginn",
    "clouds": "Bewölkung in der Nacht",
    "clouds_avg": "Mittlere Bewölkung in der Nacht",
    "clouds_na": "nicht verfügbar",
    "iss_col_date": "Datum",
    "iss_col_start": "Beginn",
    "iss_col_max": "Am höchsten Punkt",
    "iss_col_end": "Ende",
    "iss_col_mag": "Höhenwinkel",
    "default_city": "Budapest",
    "months": [
      "Januar",
      "Februar",
      "März",
      "April",
      "Mai",
      "Juni",
      "Juli",
      "August",
      "September",
      "Oktober",
      "November",
      "Dezember"
    ],
    "err_astro_missing": "Astronomy Engine konnte nicht geladen werden.",
    "err_sun": "Sonnendaten konnten nicht berechnet werden.",
    "err_moon": "Monddaten konnten nicht berechnet werden.",
    "err_planets": "Planetendaten konnten nicht berechnet werden.",
    "err_night": "Der Beobachtungszeitraum konnte nicht berechnet werden.",
    "err_night_undef": "Für diesen Ort und Tag lassen sich Beginn und Ende der astronomischen Nacht nicht bestimmen. In Polnähe kann die Dämmerung die ganze Nacht dauern.",
    "err_clouds": "Wolkenvorhersage konnte nicht geladen werden.",
    "err_aurora": "Die Daten zum Weltraumwetter sind derzeit nicht verfügbar. Versuche es später erneut.",
    "err_iss": "Die Bahndaten der Raumstation sind derzeit nicht verfügbar.",
    "err_iss_retry": "Versuche es später erneut.",
    "err_leaflet": "Leaflet konnte nicht geladen werden",
    "err_noaa": "NOAA-Antwortfehler",
    "sun_note": "Du kannst die Zeitzone in der Standortauswahl ändern.",
    "blue_hour_eve": "Blaue Stunde abends: {start}–{end}.",
    "moon_rise_note": "Bei Mondaufgang und Monduntergang berührt der obere Rand des Mondes den Horizont.",
    "planets_note": "Positionen 30 Minuten nach Ende der bürgerlichen Abenddämmerung ({time} Uhr). Je kleiner die Helligkeitszahl (Magnitude), desto heller der Planet.",
    "planet_mercury": "Merkur",
    "planet_venus": "Venus",
    "planet_mars": "Mars",
    "planet_jupiter": "Jupiter",
    "planet_saturn": "Saturn",
    "dark_hrs": "Der Mond bleibt in diesem Zeitraum etwa {hrs} Stunden unter dem Horizont.",
    "dark_none": "Kein längerer Abschnitt ohne Mond",
    "dark_moonlit": "Der Mond steht fast die ganze oder die gesamte astronomische Nacht über dem Horizont.",
    "clouds_src": "Wir berechnen den Durchschnitt für die Nacht aus der für jede Stunde vorhergesagten Bewölkung.",
    "clouds_3h": "Der Durchschnitt beruht auf Bewölkungsprognosen im Abstand von drei Stunden.",
    "clouds_updated": "Vorhersage um {time} Uhr abgerufen.",
    "near_max": "(in der Umgebung bis zu {n} %)",
    "need_kp_rare": "Hier selbst bei Kp 9 selten",
    "bz_south": "südlich",
    "bz_north": "nördlich",
    "g_now": "jetzt G{g}",
    "g_later": "übermorgen G{g}",
    "aurora_note_base": "Daten der NOAA. Kp-Wert von {kp} UTC. OVATION-Vorhersage für {ov}.",
    "bgs_note": "Die britische Vorhersage geht von der bisherigen Aktivität des Erdmagnetfelds aus. Deshalb erfasst sie die Folgen plötzlicher Änderungen des Sonnenwinds nicht immer im Voraus.",
    "oval_in": "Innerhalb der Zone",
    "oval_out": "Außerhalb der Zone",
    "oval_note": "Das Band zeigt, wo nach der britischen Prognose zur geomagnetischen Aktivität Polarlichter zu erwarten sind. Wie hell sie sein werden, lässt sich daraus nicht ablesen.",
    "oval_key": "Der Punkt markiert den gewählten Ort. Das farbige Band zeigt die geschätzte Polarlichtzone.",
    "imap_note": "Die vorläufigen Messwerte der Raumsonde IMAP können noch korrigiert werden.",
    "storm_levels": [
      "Schwacher Sturm",
      "Mäßiger Sturm",
      "Starker Sturm",
      "Sehr starker Sturm",
      "Extremer Sturm"
    ],
    "kp_estimate": "Vorläufige Schätzung",
    "kp_closed": "Abgeschlossener Zeitraum",
    "storm_estimate": "Geschätzte Stufe",
    "storm_note": "Wir schätzen die Stärke des Sturms anhand der bisherigen Messungen im laufenden Dreistundenzeitraum. Die Schätzung kann sich noch ändern. Dies ist keine amtliche Warnung.",
    "aurora_chance": "Die geomagnetische Breite beträgt etwa {lat}°. Kp {need} ist hier ein Richtwert. Auch die Sichtbedingungen vor Ort spielen eine Rolle.",
    "aurora_rare": "Hier sind Polarlichter selbst bei starken Magnetstürmen selten.",
    "aurora_ovation_caveat": "Der örtliche OVATION-Modellwert beträgt {pct} %. Die Sicht hängt auch von Dunkelheit, Wolken und künstlichem Licht ab.",
    "iss_none": "In den nächsten 10 Tagen erfüllt hier kein Überflug die Beobachtungsbedingungen.",
    "iss_loading": "Die Überflüge werden anhand der Bahndaten berechnet…",
    "iss_saved_orbit": "Die Aktualisierung ist fehlgeschlagen. Wir rechnen mit den zuletzt gespeicherten Bahndaten, die noch gültig sind.",
    "iss_note": "Die Tabelle zeigt Abschnitte von mindestens 15 Sekunden. Die Station ist dann von der Sonne beleuchtet und steht mindestens 10° über dem Horizont, die Sonne mehr als 6° darunter. Das Modell SGP4 schätzt die Zeiten anhand der Bahndaten (TLE) für {epoch} ({zone}). Bahndaten von {src} (Katalognummer {name}).",
    "iss_alt": "Höhe über der Erde:",
    "iss_spd": "Geschwindigkeit:",
    "loc_saving": "Speichern…",
    "loc_getting": "Standort wird ermittelt…",
    "loc_denied": "Der Browser hat den Standort nicht freigegeben.",
    "loc_geo_fail": "Standortbestimmung fehlgeschlagen.",
    "loc_geo_ok": "Eigener Standort gesetzt — mit Speichern sichern.",
    "loc_searching": "Suche…",
    "loc_search_cors": "Suche nicht verfügbar.",
    "loc_search_empty": "Keine Treffer.",
    "loc_search_hit": "Treffer: {name}",
    "loc_search_err": "Suchfehler.",
    "ev_pager_aria": "Ereignis-Pager",
    "ev_prev_aria": "Vorheriger Zeitraum",
    "ev_next_aria": "Nächster Zeitraum",
    "gbub_aria": "Begriffserklärung",
    "fmt_hm": "{h} Stunden {m} Minuten",
    "below_paren": "(unter dem Horizont)",
    "iss_now": "Position über der Erde:",
    "iss_overhead": "Über dem Horizont:",
    "iss_below_now": "Derzeit unter dem Horizont",
    "err_satjs": "satellite.js fehlt",
    "err_ae": "Astronomy Engine fehlt",
    "moon_age": "Mondalter",
    "next_full_short": "Nächster Vollmond",
    "next_new_short": "Nächster Neumond",
    "lunation_progress": "Zyklusfortschritt",
    "lunation_of": "{pct} % des Mondmonats sind vergangen",
    "in_countdown": "noch {d} T {h} Std",
    "phase_hemisphere_n": "Ansicht Nordhalbkugel",
    "phase_hemisphere_s": "Ansicht Südhalbkugel",
    "age_line": "Alter: {age} Tage · nächster Neumond: {date}"
  }
};
const MOON_I18N = {
  "farkashold": {
    "name": {
      "hu": "Farkashold",
      "en": "Wolf Moon",
      "de": "Wolfsmond"
    },
    "title": {
      "hu": "Farkashold",
      "en": "Wolf Moon",
      "de": "Wolfsmond"
    },
    "text": {
      "hu": "Januári telihold. Az elnevezés észak-amerikai folklórból / az Old Farmer’s Almanac hagyományából származik: a farkasok hangos januári üvöltéséhez kötötték. Nem magyar néphagyomány.",
      "en": "January full moon. The name comes from North American folklore / the Old Farmer’s Almanac tradition, linked to wolves howling in midwinter. Not a Hungarian folk name.",
      "de": "Januar-Vollmond. Der Name stammt aus nordamerikanischer Folklore / dem Old Farmer’s Almanac und bezieht sich auf heulende Wölfe im Hochwinter. Kein ungarischer Volksname."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "hohold": {
    "name": {
      "hu": "Hóhold",
      "en": "Snow Moon",
      "de": "Schneemond"
    },
    "title": {
      "hu": "Hóhold",
      "en": "Snow Moon",
      "de": "Schneemond"
    },
    "text": {
      "hu": "Februári telihold. Az erős havazásról kapta a nevét az észak-amerikai hagyományban (Snow Moon, Old Farmer’s Almanac).",
      "en": "February full moon, named for heavy snowfall in the North American / Old Farmer’s Almanac tradition.",
      "de": "Februar-Vollmond; nach starkem Schneefall in der nordamerikanischen / Old-Farmer’s-Almanac-Tradition (Snow Moon)."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "fereghold": {
    "name": {
      "hu": "Féreghold",
      "en": "Worm Moon",
      "de": "Wurm-Mond"
    },
    "title": {
      "hu": "Féreghold",
      "en": "Worm Moon",
      "de": "Wurm-Mond"
    },
    "text": {
      "hu": "Márciusi telihold (Worm Moon). A talajolvadáskor megjelenő földigiliszta-aktivitáshoz kötötték; észak-amerikai / Farmer’s Almanac hagyomány.",
      "en": "March full moon (Worm Moon), tied to earthworm activity as the ground thaws — North American / Farmer’s Almanac tradition.",
      "de": "März-Vollmond (Worm Moon); mit Regenwurm-Aktivität beim Bodentauen verbunden — nordamerikanische Tradition."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "rozsaszin": {
    "name": {
      "hu": "Rózsaszín Hold",
      "en": "Pink Moon",
      "de": "Rosa Mond"
    },
    "title": {
      "hu": "Rózsaszín Hold",
      "en": "Pink Moon",
      "de": "Rosa Mond"
    },
    "text": {
      "hu": "Áprilisi telihold (Pink Moon). Nem a Hold színe: a korai vad flox (pink moss phlox) virágzásáról nevezték el az észak-amerikai hagyományban.",
      "en": "April full moon (Pink Moon). Not the Moon’s color — named for early wild ground phlox in North American tradition.",
      "de": "April-Vollmond (Pink Moon). Nicht die Mondfarbe — nach früh blühendem Phlox in nordamerikanischer Tradition."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "viraghold": {
    "name": {
      "hu": "Virághold",
      "en": "Flower Moon",
      "de": "Blumenmond"
    },
    "title": {
      "hu": "Virághold",
      "en": "Flower Moon",
      "de": "Blumenmond"
    },
    "text": {
      "hu": "Májusi telihold (Flower Moon): a tavaszi virágözönről az észak-amerikai holdnév-hagyomány szerint.",
      "en": "May full moon (Flower Moon): spring blossoms in the North American naming tradition.",
      "de": "Mai-Vollmond (Flower Moon): Frühlingsblüte in der nordamerikanischen Namensgebung."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "eperhold": {
    "name": {
      "hu": "Eperhold",
      "en": "Strawberry Moon",
      "de": "Erdbeermond"
    },
    "title": {
      "hu": "Eperhold",
      "en": "Strawberry Moon",
      "de": "Erdbeermond"
    },
    "text": {
      "hu": "Júniusi telihold (Strawberry Moon): az erdei szamóca érésének idejéhez kötött észak-amerikai elnevezés.",
      "en": "June full moon (Strawberry Moon): ripening of wild strawberries in North American tradition.",
      "de": "Juni-Vollmond (Strawberry Moon): Reife der Walderdbeeren in nordamerikanischer Tradition."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "bakhold": {
    "name": {
      "hu": "Bakhold",
      "en": "Buck Moon",
      "de": "Bockmond"
    },
    "title": {
      "hu": "Bakhold",
      "en": "Buck Moon",
      "de": "Bockmond"
    },
    "text": {
      "hu": "Júliusi telihold (Buck Moon): a hím szarvasok új agancsnövekedéséhez kapcsolt észak-amerikai név.",
      "en": "July full moon (Buck Moon): new antler growth on male deer in North American tradition.",
      "de": "Juli-Vollmond (Buck Moon): neues Geweihwachstum männlicher Hirsche."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "tokhalhold": {
    "name": {
      "hu": "Tokhalhold",
      "en": "Sturgeon Moon",
      "de": "Störmond"
    },
    "title": {
      "hu": "Tokhalhold",
      "en": "Sturgeon Moon",
      "de": "Störmond"
    },
    "text": {
      "hu": "Augusztusi telihold (Sturgeon Moon): a Nagy-tavak környékén ilyenkor könnyebben fogható tokhalról; Farmer’s Almanac / észak-amerikai hagyomány.",
      "en": "August full moon (Sturgeon Moon): easier sturgeon catches around the Great Lakes — Farmer’s Almanac / North American tradition.",
      "de": "August-Vollmond (Sturgeon Moon): leichterer Störfang an den Großen Seen."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "kukoricahold": {
    "name": {
      "hu": "Kukoricahold",
      "en": "Corn Moon",
      "de": "Maismond"
    },
    "title": {
      "hu": "Kukoricahold",
      "en": "Corn Moon",
      "de": "Maismond"
    },
    "text": {
      "hu": "Szeptemberi telihold, ha nem esik az őszi napéjegyenlőség közelébe (akkor Aratáshold). A kukoricaaratáshoz kötött észak-amerikai név (Corn Moon).",
      "en": "September full moon when it is not near the autumn equinox (then Harvest Moon). Named for corn harvest in North American tradition.",
      "de": "September-Vollmond, wenn nicht nahe der Herbst-Tagundnachtgleiche (dann Erntemond). Nach der Maisernte benannt."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "aratashold": {
    "name": {
      "hu": "Aratáshold",
      "en": "Harvest Moon",
      "de": "Erntemond"
    },
    "title": {
      "hu": "Aratáshold",
      "en": "Harvest Moon",
      "de": "Erntemond"
    },
    "text": {
      "hu": "Az őszi napéjegyenlőséghez legközelebbi telihold (Harvest Moon). Híres arról, hogy napnyugta után hamar felkel, így hosszabb esti fényt ad az aratáshoz — európai és észak-amerikai hagyomány is ismeri.",
      "en": "Full moon nearest the autumn equinox (Harvest Moon). Rises soon after sunset, giving longer evening light for harvest — known in European and North American tradition.",
      "de": "Vollmond nahe der Herbst-Tagundnachtgleiche (Erntemond). Geht bald nach Sonnenuntergang auf und verlängert das Abendlicht."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Harvest_moon",
        "lang": "en",
        "label": "Harvest moon"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Harvest_moon",
        "lang": "en",
        "label": "Harvest moon"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Erntemond"
      }
    }
  },
  "vadaszhold": {
    "name": {
      "hu": "Vadászhold",
      "en": "Hunter's Moon",
      "de": "Jägermond"
    },
    "title": {
      "hu": "Vadászhold",
      "en": "Hunter's Moon",
      "de": "Jägermond"
    },
    "text": {
      "hu": "Az Aratáshold utáni telihold (Hunter’s Moon), tipikusan októberben. A vadászati szezonhoz kötött elnevezés; észak-amerikai / európai folklór.",
      "en": "The full moon after Harvest Moon (Hunter’s Moon), typically in October. Linked to hunting season in North American / European folklore.",
      "de": "Vollmond nach dem Erntemond (Jägermond), typisch im Oktober. Mit der Jagdsaison verbunden."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Harvest_and_hunter%27s_moons",
        "lang": "en",
        "label": "Hunter’s moon"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Harvest_and_hunter%27s_moons",
        "lang": "en",
        "label": "Hunter’s moon"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Jägermond"
      }
    }
  },
  "hodhold": {
    "name": {
      "hu": "Hódhold",
      "en": "Beaver Moon",
      "de": "Biber-Mond"
    },
    "title": {
      "hu": "Hódhold",
      "en": "Beaver Moon",
      "de": "Biber-Mond"
    },
    "text": {
      "hu": "Novemberi telihold (Beaver Moon): a hódok téli gátépítésének / a hódszőrme-vadászat idejének észak-amerikai emlékneve.",
      "en": "November full moon (Beaver Moon): beavers’ winter dam-building / beaver-fur hunting season in North American tradition.",
      "de": "November-Vollmond (Beaver Moon): Winterdammbau der Biber / Biberpelz-Saison."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "hideghold": {
    "name": {
      "hu": "Hideghold",
      "en": "Cold Moon",
      "de": "Kältemond"
    },
    "title": {
      "hu": "Hideghold",
      "en": "Cold Moon",
      "de": "Kältemond"
    },
    "text": {
      "hu": "Decemberi telihold (Cold Moon): a hosszú, hideg téli éjszakákról az észak-amerikai holdnév-hagyományban.",
      "en": "December full moon (Cold Moon): long, cold winter nights in the North American naming tradition.",
      "de": "Dezember-Vollmond (Cold Moon): lange, kalte Winternächte."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "kekhold": {
    "name": {
      "hu": "Kékhold",
      "en": "Blue Moon",
      "de": "Blaumond"
    },
    "title": {
      "hu": "Kékhold",
      "en": "Blue Moon",
      "de": "Blaumond"
    },
    "text": {
      "hu": "Két gyakori jelentés: (1) modern naptári: a második telihold ugyanabban a naptári hónapban; (2) szezonális (Farmer’s Almanac): a négy teliholdas évszak harmadik teliholdja. Sem a Hold, sem az ég nem kék tőle.",
      "en": "Two common meanings: (1) modern calendar: the second full moon in a calendar month; (2) seasonal (Farmer’s Almanac): the third full moon in a season with four. The Moon is not blue.",
      "de": "Zwei Bedeutungen: (1) modern: zweiter Vollmond im Kalendermonat; (2) saisonal (Farmer’s Almanac): dritter von vier Vollmonden einer Jahreszeit. Der Mond ist nicht blau."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Blue_moon",
        "lang": "en",
        "label": "Blue moon"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Blue_moon",
        "lang": "en",
        "label": "Blue moon"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Blue_Moon_(Kalender)",
        "lang": "de",
        "label": "Blue Moon (Kalender)"
      }
    }
  }
};
const GLOSSARY_I18N = {
  "kp": {
    "title": {
      "hu": "Kp-index",
      "en": "Kp index",
      "de": "Kp-Index"
    },
    "text": {
      "hu": "A Kp-index 0-tól 9-ig mutatja, mennyire zavart a Föld mágneses tere egy háromórás időszakban. A mágneses vihar első fokozata az 5− jelű értéknél (Kp ≈ 4,67) kezdődik. Magasabb értéknél a sarki fény övezete mindkét féltekén az Egyenlítő felé terjedhet.",
      "en": "Kp measures how disturbed Earth’s magnetic field is over three hours on a scale from 0 to 9. Storm levels start at 5− (Kp ≈ 4.67). As Kp rises, the auroral zone can extend towards the equator in both hemispheres.",
      "de": "Der Kp-Index zeigt für jeweils drei Stunden auf einer Skala von 0 bis 9, wie stark das Erdmagnetfeld gestört ist. Die erste Sturmstufe beginnt bei 5− (Kp ≈ 4,67). Bei höheren Werten kann sich die Polarlichtzone auf beiden Halbkugeln zum Äquator hin ausdehnen."
    }
  },
  "ovation": {
    "title": {
      "hu": "A sarki fény előrejelzése (OVATION)",
      "en": "Aurora forecast (OVATION)",
      "de": "Polarlichtvorhersage (OVATION)"
    },
    "text": {
      "hu": "Az OVATION rövid távra becsüli, hol és milyen erős lehet a sarki fény. A helyi modellértékből nem olvasható ki a szabad szemes észlelés esélye. Tiszta, sötét ég alatt távolabbi sarki fényt is megláthatsz a látóhatár közelében.",
      "en": "OVATION estimates where auroras may form and how strong they could be in the near future. The local model value cannot tell you the odds of seeing one with the naked eye. Under clear, dark skies you may spot a distant aurora near the horizon.",
      "de": "OVATION schätzt kurzfristig, wo Polarlichter auftreten und wie stark sie sein könnten. Aus dem örtlichen Modellwert lässt sich die Chance einer Beobachtung mit bloßem Auge nicht ablesen. Bei klarem, dunklem Himmel kannst du am Horizont auch fernes Polarlicht sehen."
    }
  },
  "geomag": {
    "title": {
      "hu": "Geomágneses szélesség",
      "en": "Geomagnetic latitude",
      "de": "Geomagnetische Breite"
    },
    "text": {
      "hu": "A helyzetedet a Föld mágneses pólusaihoz viszonyítja. Minél közelebb vagy a sarki fény övezetéhez, annál gyakrabban láthatod a jelenséget. Ezért két, azonos földrajzi szélességű városban eltérhetnek az esélyek.",
      "en": "This latitude uses Earth’s magnetic poles as its reference. The closer you are to the auroral zone, the more often you may see auroras. Two cities at the same geographic latitude can have different chances.",
      "de": "Diese Breite richtet sich nach den magnetischen Polen der Erde. Je näher du der Polarlichtzone bist, desto häufiger kannst du Polarlichter sehen. Deshalb können die Chancen selbst bei Städten auf demselben geografischen Breitengrad unterschiedlich sein."
    }
  },
  "gskala": {
    "title": {
      "hu": "Mágneses viharok (NOAA G-skála)",
      "en": "Magnetic storms (NOAA G scale)",
      "de": "Magnetstürme (NOAA G-Skala)"
    },
    "text": {
      "hu": "A NOAA ötfokozatú skálája a mágneses vihar erősségét az egész Földre jelzi. A G1 gyenge, a G5 rendkívül erős vihar. A Kp 9− még G4, csak a Kp 9 jelent G5-öt. Az alkalmazásban a G0 azt jelzi, hogy az aktivitás a viharküszöb alatt marad.",
      "en": "NOAA rates geomagnetic storms worldwide from G1 (minor) to G5 (extreme). Kp 9− is still G4. Only Kp 9 reaches G5. In this app, G0 means activity is below the storm threshold.",
      "de": "Die NOAA stuft Magnetstürme weltweit von G1 (schwach) bis G5 (extrem) ein. Kp 9− zählt noch zu G4. Erst Kp 9 entspricht G5. In dieser App bedeutet G0, dass die Aktivität unter der Schwelle für einen Magnetsturm liegt."
    }
  },
  "napszel": {
    "title": {
      "hu": "Napszél",
      "en": "Solar wind",
      "de": "Sonnenwind"
    },
    "text": {
      "hu": "A Napból folyamatosan elektromosan töltött részecskék áramlanak ki. Ez a napszél. Sebessége és mágneses terének iránya is befolyásolja, mennyi energiát ad át a Föld mágneses környezetének.",
      "en": "The solar wind is a stream of electrically charged particles from the Sun. Its speed and the direction of its magnetic field affect how much energy it transfers to Earth’s magnetic environment.",
      "de": "Die Sonne gibt ständig elektrisch geladene Teilchen ab. Diesen Strom nennt man Sonnenwind. Seine Geschwindigkeit und die Richtung seines Magnetfelds bestimmen mit, wie viel Energie auf das Magnetfeld der Erde übertragen wird."
    }
  },
  "bz": {
    "title": {
      "hu": "A mágneses tér iránya (IMF Bz)",
      "en": "Magnetic field direction (IMF Bz)",
      "de": "Richtung des Magnetfelds (IMF Bz)"
    },
    "text": {
      "hu": "A Bz a napszéllel érkező mágneses tér észak–déli összetevője. A negatív érték déli irányt jelent. Ha ez tartós, a napszél könnyebben adhat át energiát a Föld mágneses környezetének, és felerősödhet a sarki fény.",
      "en": "Bz is the north–south part of the magnetic field carried by the solar wind. Negative values mean it points south. If it stays that way, energy can flow more easily into Earth’s magnetic environment and auroras may intensify.",
      "de": "Bz ist der Nord-Süd-Anteil des Magnetfelds im Sonnenwind. Negative Werte bedeuten eine südliche Richtung. Hält sie an, kann mehr Energie in das Magnetfeld der Erde gelangen und das Polarlicht stärker werden."
    }
  },
  "bt": {
    "title": {
      "hu": "A mágneses tér erőssége (IMF Bt)",
      "en": "Magnetic field strength (IMF Bt)",
      "de": "Stärke des Magnetfelds (IMF Bt)"
    },
    "text": {
      "hu": "A Bt a napszéllel érkező mágneses tér teljes erőssége. Mértékegysége a nanotesla (nT). A sarki fénynek kedvezhet, ha a tér egyszerre erős és tartósan déli irányú.",
      "en": "Bt is the total strength of the magnetic field carried by the solar wind, measured in nanoteslas (nT). A strong field that points south for a sustained period can favour auroras.",
      "de": "Bt gibt die gesamte Stärke des Magnetfelds im Sonnenwind in Nanotesla (nT) an. Ein starkes, anhaltend nach Süden gerichtetes Feld kann Polarlichter begünstigen."
    }
  },
  "libracio": {
    "title": {
      "hu": "A Hold látszólagos billegése (libráció)",
      "en": "The Moon’s apparent wobble (libration)",
      "de": "Scheinbares Schwanken des Mondes (Libration)"
    },
    "text": {
      "hu": "A Hold mindig nagyjából ugyanazt az oldalát mutatja felénk. A nézőszögünk mégis kicsit változik, ezért időnként a korong peremén túlra is beláthatunk. Az első szög a kelet–nyugati, a második az észak–déli eltérést mutatja.",
      "en": "The Moon keeps nearly the same face towards us. Small changes in our viewing angle let us see a little around its edges. The first angle measures the east–west shift and the second the north–south shift.",
      "de": "Der Mond zeigt uns fast immer dieselbe Seite. Weil sich unser Blickwinkel leicht ändert, sehen wir gelegentlich etwas über den Rand hinaus. Der erste Winkel zeigt die Ost-West-Abweichung, der zweite die Nord-Süd-Abweichung."
    }
  },
  "magnitudó": {
    "title": {
      "hu": "Fényesség (magnitúdó)",
      "en": "Brightness (magnitude)",
      "de": "Helligkeit (Magnitude)"
    },
    "text": {
      "hu": "A magnitúdó azt jelzi, milyen fényesnek látunk egy égitestet. Minél kisebb a szám, annál fényesebbnek látszik. Egy −2 magnitúdójú bolygó például fényesebb egy +1 magnitúdójú csillagnál. A rövidítés „mag”.",
      "en": "Magnitude, abbreviated “mag”, tells us how bright an object looks. Lower numbers mean brighter objects. A planet of magnitude −2 looks brighter than a star of magnitude +1.",
      "de": "Die Magnitude (mag) gibt an, wie hell uns ein Himmelskörper erscheint. Je kleiner die Zahl, desto heller das Objekt. Ein Planet mit −2 mag leuchtet zum Beispiel heller als ein Stern mit +1 mag."
    }
  },
  "azimut": {
    "title": {
      "hu": "Azimut",
      "en": "Azimuth",
      "de": "Azimut"
    },
    "text": {
      "hu": "Vízszintes irány a horizonton: 0° = észak, 90° = kelet, 180° = dél, 270° = nyugat. Megmondja, merre nézz, ha meg akarod találni az égitestet.",
      "en": "Horizontal direction: 0° north, 90° east, 180° south, 270° west.",
      "de": "Horizontale Richtung: 0° Nord, 90° Ost, 180° Süd, 270° West."
    }
  },
  "magassag": {
    "title": {
      "hu": "Magasság (eleváció)",
      "en": "Altitude (elevation)",
      "de": "Höhe (Elevation)"
    },
    "text": {
      "hu": "Szög a horizont felett: 0° a horizont, 90° a zenit (pontosan feletted). Negatív érték azt jelenti, hogy az objektum a horizont alatt van.",
      "en": "Angle above the horizon: 0° horizon, 90° zenith. Negative means below the horizon.",
      "de": "Winkel über dem Horizont: 0° Horizont, 90° Zenit. Negativ = unter dem Horizont."
    }
  },
  "polgari": {
    "title": {
      "hu": "Polgári szürkület",
      "en": "Civil twilight",
      "de": "Bürgerliche Dämmerung"
    },
    "text": {
      "hu": "Este napnyugtakor kezdődik, és akkor ér véget, amikor a Nap középpontja 6°-kal a látóhatár alá süllyed. Reggel fordított a sorrend. A két időpont a hajnali kezdetet és az esti véget mutatja.",
      "en": "In the evening it starts at sunset and ends when the Sun’s centre is 6° below the horizon. In the morning the sequence is reversed. The two times show the morning start and evening end.",
      "de": "Sie beginnt abends bei Sonnenuntergang und endet, wenn die Sonnenmitte 6° unter dem Horizont steht. Morgens ist die Abfolge umgekehrt. Die beiden Zeiten zeigen den Beginn am Morgen und das Ende am Abend."
    }
  },
  "tengeri": {
    "title": {
      "hu": "Tengerészeti szürkület",
      "en": "Nautical twilight",
      "de": "Nautische Dämmerung"
    },
    "text": {
      "hu": "A Nap −6° és −12° között van. A horizont még kivehető, a fényesebb csillagok már látszanak — hagyományosan a tengeri navigációhoz kötődik.",
      "en": "Sun between −6° and −12°. Horizon still visible; brighter stars appear.",
      "de": "Sonne zwischen −6° und −12°. Horizont noch sichtbar; hellere Sterne erscheinen."
    }
  },
  "csill_szurk": {
    "title": {
      "hu": "Csillagászati szürkület és éjszaka",
      "en": "Astronomical twilight and night",
      "de": "Astronomische Dämmerung und Nacht"
    },
    "text": {
      "hu": "A csillagászati szürkület idején a Nap középpontja 12–18°-kal van a látóhatár alatt. Amikor este 18° alá süllyed, elkezdődik a csillagászati éjszaka. A holdfény és a települések fényei ilyenkor is világosíthatják az eget.",
      "en": "During astronomical twilight, the Sun’s centre is 12–18° below the horizon. Astronomical night begins when it drops more than 18° below the horizon. Moonlight and city lights can still brighten the sky.",
      "de": "Während der astronomischen Dämmerung steht die Sonnenmitte 12–18° unter dem Horizont. Sinkt sie tiefer, beginnt die astronomische Nacht. Mondlicht und Stadtlichter können den Himmel weiterhin aufhellen."
    }
  },
  "aranyora": {
    "title": {
      "hu": "Aranyóra",
      "en": "Golden hour",
      "de": "Goldene Stunde"
    },
    "text": {
      "hu": "Alacsony napállásnál a fény meleg, aranyló lehet. Itt az esti aranyórát attól számítjuk, hogy a Nap 6° magasan jár, egészen napnyugtáig. A hossza évszakonként és helyszínenként változik.",
      "en": "Low sunlight can give the landscape a warm, golden glow. Here the evening golden hour runs from a solar altitude of 6° until sunset. Its length depends on the season and location.",
      "de": "Tief stehendes Sonnenlicht kann die Landschaft in warmes Licht tauchen. Hier beginnt die goldene Stunde am Abend bei einer Sonnenhöhe von 6° und endet mit Sonnenuntergang. Ihre Dauer hängt von Ort und Jahreszeit ab."
    }
  },
  "kekora": {
    "title": {
      "hu": "Kék óra",
      "en": "Blue hour",
      "de": "Blaue Stunde"
    },
    "text": {
      "hu": "Nem sokkal napnyugta után (vagy napkelte előtt), amikor a Nap kb. −4° és −8° között van: az ég mélykék, egyenletes fényű, mesterséges fények szépen kirajzolódnak.",
      "en": "Shortly after sunset (or before sunrise) when the Sun is about −4° to −8°: deep blue sky, even light.",
      "de": "Kurz nach Sonnenuntergang (oder vor Aufgang), Sonne etwa −4° bis −8°: tiefblauer Himmel."
    }
  },
  "szuperhold": {
    "title": {
      "hu": "Szuperhold",
      "en": "Supermoon",
      "de": "Supermond"
    },
    "text": {
      "hu": "Így nevezik azt a teliholdat, amely a Hold pályájának Földhöz legközelebbi pontja közelében következik be. A holdkorong ilyenkor kissé nagyobbnak és fényesebbnek látszik. A különbséget szabad szemmel nehéz megítélni.",
      "en": "A supermoon is a full Moon near the closest point of its orbit around Earth. It looks a little larger and brighter than usual. The difference is hard to judge with the naked eye.",
      "de": "Ein Supermond ist ein Vollmond in der Nähe des erdnächsten Punkts der Mondbahn. Er erscheint etwas größer und heller als sonst. Mit bloßem Auge ist der Unterschied schwer zu erkennen."
    },
    "wiki": {
      "hu": {
        "url": "https://hu.wikipedia.org/wiki/Szuperhold",
        "lang": "hu",
        "label": "Szuperhold — Wikipédia"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Supermoon",
        "lang": "en",
        "label": "Supermoon"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Supermond",
        "lang": "de",
        "label": "Supermond"
      }
    }
  },
  "perigee": {
    "title": {
      "hu": "Földközelpont (perigee)",
      "en": "Perigee",
      "de": "Perigäum"
    },
    "text": {
      "hu": "A Hold pályájának Földhöz legközelebbi pontja. Itt a Hold látszólagos átmérője a legnagyobb.",
      "en": "Closest point of the Moon’s orbit to Earth — largest apparent diameter.",
      "de": "Erdnahster Punkt der Mondbahn — größter scheinbarer Durchmesser."
    }
  },
  "apogee": {
    "title": {
      "hu": "Földtávolpont (apogee)",
      "en": "Apogee",
      "de": "Apogäum"
    },
    "text": {
      "hu": "A Hold pályájának Földtől legtávolabbi pontja. Ilyenkor a telihold kisebbnek tűnik („mikrohold”).",
      "en": "Farthest point of the Moon’s orbit — full moon looks smaller (“micromoon”).",
      "de": "Erdfernster Punkt der Mondbahn — Vollmond wirkt kleiner („Mikromond“)."
    }
  },
  "napegyen": {
    "title": {
      "hu": "Napéjegyenlőség",
      "en": "Equinox",
      "de": "Tagundnachtgleiche"
    },
    "text": {
      "hu": "Amikor a Nap az égbolton az égi egyenlítőt keresztezi (március és szeptember körül): a nappal és az éjszaka a Földön közel egyenlő hosszú. A csillagászati tavasz, illetve ősz kezdete.",
      "en": "When the Sun crosses the celestial equator (~March and September): day and night nearly equal. Start of astronomical spring/autumn.",
      "de": "Sonne kreuzt den Himmelsäquator (~März/September): Tag und Nacht nahezu gleich. Beginn von Frühling/Herbst."
    }
  },
  "napfordulo": {
    "title": {
      "hu": "Napforduló",
      "en": "Solstice",
      "de": "Sonnenwende"
    },
    "text": {
      "hu": "Az északi féltekén a júniusi napforduló környékén a leghosszabb a nappal, a decemberi környékén a legrövidebb. A déli féltekén ennek a fordítottja igaz.",
      "en": "In the Northern Hemisphere the longest days are around the June solstice and the shortest around the December solstice. In the Southern Hemisphere the seasons are reversed.",
      "de": "Auf der Nordhalbkugel sind die Tage um die Sonnenwende im Juni am längsten und im Dezember am kürzesten. Auf der Südhalbkugel ist es umgekehrt."
    }
  },
  "meteorraj": {
    "title": {
      "hu": "Meteorraj",
      "en": "Meteor shower",
      "de": "Meteorstrom"
    },
    "text": {
      "hu": "A Föld meteoroid-árammal találkozik (gyakran üstökös porával). A meteorek látszólag egy pontból, a radiánsból „sugároznak”. A maximum körül a legtöbb hullócsillag látható.",
      "en": "Earth meets a meteoroid stream (often comet dust). Meteors appear to radiate from a radiant.",
      "de": "Die Erde trifft einen Meteoroidenstrom (oft Kometenstaub). Meteore scheinen von einem Radianten zu kommen."
    }
  },
  "zhr": {
    "title": {
      "hu": "ZHR",
      "en": "ZHR",
      "de": "ZHR"
    },
    "text": {
      "hu": "Zenithal Hourly Rate: ideális körülmények között (radiáns a zeniten, tiszta, sötét ég) várható meteorszám óránként. A ténylegesen látható szám ennél általában kisebb.",
      "en": "Zenithal Hourly Rate: expected meteors per hour under ideal conditions (radiant at zenith, dark clear sky). Real counts are usually lower.",
      "de": "Zenithal Hourly Rate: erwartete Meteore/Stunde unter Idealbedingungen. Reale Zahlen meist niedriger."
    }
  },
  "radians": {
    "title": {
      "hu": "Radiáns",
      "en": "Radiant",
      "de": "Radiant"
    },
    "text": {
      "hu": "Az az égboltpont (csillagképben), ahonnan egy meteorraj tagjai látszólag kiindulnak. Maga a radiáns nem „lő ki” meteort — a párhuzamos pályák perspektívahatása.",
      "en": "Sky point (in a constellation) from which shower meteors appear to originate — a perspective effect.",
      "de": "Himmelspunkt, von dem die Meteore eines Stroms zu kommen scheinen — Perspektiveffekt."
    }
  },
  "szembenallas": {
    "title": {
      "hu": "Szembenállás",
      "en": "Opposition",
      "de": "Opposition"
    },
    "text": {
      "hu": "A Földről nézve a külső bolygó a Nappal szemközt látszik az égen. A Föld ilyenkor nagyjából a Nap és a bolygó között jár. A bolygó napnyugta táján kel, így szinte egész éjjel megfigyelhető.",
      "en": "As seen from Earth, an outer planet is opposite the Sun in the sky. Earth is roughly between them. The planet rises around sunset, so you can follow it for most of the night.",
      "de": "Von der Erde aus steht ein äußerer Planet der Sonne am Himmel gegenüber. Die Erde befindet sich ungefähr zwischen beiden. Der Planet geht etwa bei Sonnenuntergang auf und lässt sich fast die ganze Nacht beobachten."
    }
  },
  "egyuttallas": {
    "title": {
      "hu": "Együttállás",
      "en": "Conjunction",
      "de": "Konjunktion"
    },
    "text": {
      "hu": "Két égitest (pl. bolygó–Hold vagy két bolygó) közel jelenik meg az égen, kis szögtávolságra. Nem jelenti, hogy fizikailag közel vannak egymáshoz.",
      "en": "Two bodies appear close in the sky (small angular separation). Not physical proximity.",
      "de": "Zwei Gestirne erscheinen am Himmel nahe beieinander (kleiner Winkelabstand)."
    }
  },
  "kiteres": {
    "title": {
      "hu": "Kitérés (elongáció)",
      "en": "Elongation",
      "de": "Elongation"
    },
    "text": {
      "hu": "A Merkúr vagy a Vénusz szögtávolsága a Naptól az égen. Legnagyobb keleti/nyugati kitéréskor ezek a bolygók a legkönnyebben megfigyelhetők este, illetve hajnalban.",
      "en": "Angular distance of Mercury or Venus from the Sun. Greatest eastern/western elongation favors evening/morning viewing.",
      "de": "Winkelabstand von Merkur/Venus zur Sonne. Größte östliche/westliche Elongation begünstigt Sichtbarkeit."
    }
  },
  "felarnyek": {
    "title": {
      "hu": "Félárnyékos holdfogyatkozás",
      "en": "Penumbral lunar eclipse",
      "de": "Halbschatten-Mondfinsternis"
    },
    "text": {
      "hu": "A Hold csak a Föld félárnyékán (penumbra) halad át. Az elhalványulás gyakran szabad szemmel alig észrevehető, ellentétben a részleges vagy teljes holdfogyatkozással.",
      "en": "The Moon only passes through Earth’s penumbra. Dimming is often hard to notice with the naked eye.",
      "de": "Der Mond durchquert nur den Halbschatten. Die Abdunkelung ist oft kaum sichtbar."
    }
  },
  "reszleges": {
    "title": {
      "hu": "Részleges fogyatkozás",
      "en": "Partial eclipse",
      "de": "Partielle Finsternis"
    },
    "text": {
      "hu": "Az égitest korongjának csak egy része kerül árnyékba (Hold), illetve a Hold csak részben takarja a Napot. Napfogyatkozásnál mindig napszűrő kell!",
      "en": "Only part of the disk is shadowed (Moon) or the Moon only partly covers the Sun. For solar eclipses always use a solar filter!",
      "de": "Nur ein Teil der Scheibe ist verdunkelt bzw. bedeckt. Bei Sonnenfinsternissen immer Sonnenfilter!"
    }
  },
  "megvilagitottsag": {
    "title": {
      "hu": "Megvilágítottság",
      "en": "Illumination",
      "de": "Beleuchtung"
    },
    "text": {
      "hu": "Ennyit világít meg a Nap a felénk néző holdkorongból. Újholdkor ez közel 0%, teliholdkor közel 100%. Az első és az utolsó negyedben is a korong felét látjuk világosnak.",
      "en": "The fraction of the Moon’s disk that appears sunlit from Earth. It is nearly 0% at new Moon and nearly 100% at full Moon. At both first and last quarter, half the disk looks bright.",
      "de": "Dieser Anteil der von der Erde aus sichtbaren Mondscheibe ist von der Sonne beleuchtet. Bei Neumond sind es fast 0 %, bei Vollmond fast 100 %. Beim ersten und letzten Viertel erscheint jeweils die halbe Scheibe hell."
    }
  },
  "novekvo": {
    "title": {
      "hu": "Növekvő / fogyó fázis",
      "en": "Waxing / waning",
      "de": "Zunehmend / abnehmend"
    },
    "text": {
      "hu": "Újhold után a Hold „növekszik” (sarló → első negyed → domború → telihold), majd „fogy” (domború → utolsó negyed → sarló). Az északi féltekén a növekvő Hold jobb oldala világos.",
      "en": "After new moon the Moon waxes (crescent → first quarter → gibbous → full), then wanes. In the northern hemisphere the waxing Moon is lit on the right.",
      "de": "Nach Neumond nimmt der Mond zu, danach ab. Auf der Nordhalbkugel ist der zunehmende Mond rechts beleuchtet."
    }
  },
  "holdkor": {
    "title": {
      "hu": "A Hold kora",
      "en": "Moon age",
      "de": "Mondalter"
    },
    "text": {
      "hu": "Az utolsó újhold óta eltelt napok száma. Két újhold között átlagosan 29,5 nap telik el. A telihold nagyjából a ciklus közepére esik.",
      "en": "The number of days since the last new Moon. A cycle from one new Moon to the next lasts about 29.5 days on average. Full Moon falls near the middle.",
      "de": "Die Anzahl der Tage seit dem letzten Neumond. Von einem Neumond zum nächsten vergehen im Schnitt 29,5 Tage. Etwa in der Mitte liegt der Vollmond."
    }
  },
  "iss": {
    "title": {
      "hu": "Nemzetközi Űrállomás (ISS)",
      "en": "International Space Station (ISS)",
      "de": "Internationale Raumstation (ISS)"
    },
    "text": {
      "hu": "Az űrállomás nagyjából 400 kilométeres magasságban, mintegy 90 perc alatt kerüli meg a Földet. A napfényt veri vissza, ezért fényes, egyenletesen mozgó pontként láthatod. A Föld árnyékába érve akár az ég közepén is eltűnhet.",
      "en": "The station orbits Earth about every 90 minutes at a height of roughly 400 kilometres. Reflected sunlight makes it look like a bright, steadily moving point. It can disappear in the middle of the sky when it enters Earth’s shadow.",
      "de": "Die Raumstation umrundet die Erde in etwa 400 Kilometern Höhe ungefähr alle 90 Minuten. Sie reflektiert Sonnenlicht und erscheint als heller, gleichmäßig wandernder Punkt. Im Erdschatten kann sie mitten am Himmel verschwinden."
    }
  },
  "tle": {
    "title": {
      "hu": "Pályaadatok (TLE)",
      "en": "Orbital data (TLE)",
      "de": "Bahndaten (TLE)"
    },
    "text": {
      "hu": "A TLE két sorban írja le egy műhold pályáját egy adott időpontra. Ebből számolható ki, mikor merre járhat az űrállomás. Egy pályamódosítás után a korábbi adatokból számolt időpontok eltolódhatnak.",
      "en": "A two-line element set (TLE) describes a satellite’s orbit at a given time. It helps predict where the station will be. A change to its orbit can make predictions based on older data less accurate.",
      "de": "Ein TLE beschreibt die Bahn eines Satelliten zu einem bestimmten Zeitpunkt in zwei Datenzeilen. Daraus lässt sich die Position der Raumstation vorhersagen. Nach einer Bahnänderung können Vorhersagen mit älteren Daten ungenau sein."
    }
  },
  "athaladas": {
    "title": {
      "hu": "Áthaladás az égbolton",
      "en": "Satellite pass",
      "de": "Satellitenüberflug"
    },
    "text": {
      "hu": "Áthaladáskor a műhold a látóhatár fölött halad. Az űrállomást ennek csak egy részében láthatod. A táblázat azt a szakaszt mutatja, amikor nálad már elég sötét az ég, az állomás pedig még napfényt kap és elég magasan jár.",
      "en": "During a pass, a satellite moves above your horizon. You may only see the station for part of that time. The table shows when your sky is dark enough and the station is both sunlit and high enough above the horizon.",
      "de": "Bei einem Überflug zieht ein Satellit über deinen Horizont. Die Raumstation ist oft nur während eines Teils davon zu sehen. Die Tabelle zeigt, wann es bei dir dunkel genug ist und die Station Sonnenlicht bekommt und hoch genug steht."
    }
  },
  "sgp4": {
    "title": {
      "hu": "Pályaszámítás (SGP4)",
      "en": "Orbit prediction (SGP4)",
      "de": "Bahnberechnung (SGP4)"
    },
    "text": {
      "hu": "Az SGP4 egy számítási módszer. A pályaadatokból megbecsüli, hol jár és milyen gyorsan halad a műhold egy adott időpontban. Az itt látható helyzetet is így számítjuk.",
      "en": "SGP4 is a method for estimating a satellite’s position and speed at a given time from its orbital data. It also provides the station position shown here.",
      "de": "SGP4 ist ein Rechenverfahren, das aus Bahndaten die Position und Geschwindigkeit eines Satelliten zu einem bestimmten Zeitpunkt schätzt. So wird auch die hier angezeigte Position der Raumstation berechnet."
    }
  },
  "farkashold": {
    "title": {
      "hu": "Farkashold",
      "en": "Wolf Moon",
      "de": "Wolfsmond"
    },
    "text": {
      "hu": "Januári telihold. Az elnevezés észak-amerikai folklórból / az Old Farmer’s Almanac hagyományából származik: a farkasok hangos januári üvöltéséhez kötötték. Nem magyar néphagyomány.",
      "en": "January full moon. The name comes from North American folklore / the Old Farmer’s Almanac tradition, linked to wolves howling in midwinter. Not a Hungarian folk name.",
      "de": "Januar-Vollmond. Der Name stammt aus nordamerikanischer Folklore / dem Old Farmer’s Almanac und bezieht sich auf heulende Wölfe im Hochwinter. Kein ungarischer Volksname."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "hohold": {
    "title": {
      "hu": "Hóhold",
      "en": "Snow Moon",
      "de": "Schneemond"
    },
    "text": {
      "hu": "Februári telihold. Az erős havazásról kapta a nevét az észak-amerikai hagyományban (Snow Moon, Old Farmer’s Almanac).",
      "en": "February full moon, named for heavy snowfall in the North American / Old Farmer’s Almanac tradition.",
      "de": "Februar-Vollmond; nach starkem Schneefall in der nordamerikanischen / Old-Farmer’s-Almanac-Tradition (Snow Moon)."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "fereghold": {
    "title": {
      "hu": "Féreghold",
      "en": "Worm Moon",
      "de": "Wurm-Mond"
    },
    "text": {
      "hu": "Márciusi telihold (Worm Moon). A talajolvadáskor megjelenő földigiliszta-aktivitáshoz kötötték; észak-amerikai / Farmer’s Almanac hagyomány.",
      "en": "March full moon (Worm Moon), tied to earthworm activity as the ground thaws — North American / Farmer’s Almanac tradition.",
      "de": "März-Vollmond (Worm Moon); mit Regenwurm-Aktivität beim Bodentauen verbunden — nordamerikanische Tradition."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "rozsaszin": {
    "title": {
      "hu": "Rózsaszín Hold",
      "en": "Pink Moon",
      "de": "Rosa Mond"
    },
    "text": {
      "hu": "Áprilisi telihold (Pink Moon). Nem a Hold színe: a korai vad flox (pink moss phlox) virágzásáról nevezték el az észak-amerikai hagyományban.",
      "en": "April full moon (Pink Moon). Not the Moon’s color — named for early wild ground phlox in North American tradition.",
      "de": "April-Vollmond (Pink Moon). Nicht die Mondfarbe — nach früh blühendem Phlox in nordamerikanischer Tradition."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "viraghold": {
    "title": {
      "hu": "Virághold",
      "en": "Flower Moon",
      "de": "Blumenmond"
    },
    "text": {
      "hu": "Májusi telihold (Flower Moon): a tavaszi virágözönről az észak-amerikai holdnév-hagyomány szerint.",
      "en": "May full moon (Flower Moon): spring blossoms in the North American naming tradition.",
      "de": "Mai-Vollmond (Flower Moon): Frühlingsblüte in der nordamerikanischen Namensgebung."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "eperhold": {
    "title": {
      "hu": "Eperhold",
      "en": "Strawberry Moon",
      "de": "Erdbeermond"
    },
    "text": {
      "hu": "Júniusi telihold (Strawberry Moon): az erdei szamóca érésének idejéhez kötött észak-amerikai elnevezés.",
      "en": "June full moon (Strawberry Moon): ripening of wild strawberries in North American tradition.",
      "de": "Juni-Vollmond (Strawberry Moon): Reife der Walderdbeeren in nordamerikanischer Tradition."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "bakhold": {
    "title": {
      "hu": "Bakhold",
      "en": "Buck Moon",
      "de": "Bockmond"
    },
    "text": {
      "hu": "Júliusi telihold (Buck Moon): a hím szarvasok új agancsnövekedéséhez kapcsolt észak-amerikai név.",
      "en": "July full moon (Buck Moon): new antler growth on male deer in North American tradition.",
      "de": "Juli-Vollmond (Buck Moon): neues Geweihwachstum männlicher Hirsche."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "tokhalhold": {
    "title": {
      "hu": "Tokhalhold",
      "en": "Sturgeon Moon",
      "de": "Störmond"
    },
    "text": {
      "hu": "Augusztusi telihold (Sturgeon Moon): a Nagy-tavak környékén ilyenkor könnyebben fogható tokhalról; Farmer’s Almanac / észak-amerikai hagyomány.",
      "en": "August full moon (Sturgeon Moon): easier sturgeon catches around the Great Lakes — Farmer’s Almanac / North American tradition.",
      "de": "August-Vollmond (Sturgeon Moon): leichterer Störfang an den Großen Seen."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "kukoricahold": {
    "title": {
      "hu": "Kukoricahold",
      "en": "Corn Moon",
      "de": "Maismond"
    },
    "text": {
      "hu": "Szeptemberi telihold, ha nem esik az őszi napéjegyenlőség közelébe (akkor Aratáshold). A kukoricaaratáshoz kötött észak-amerikai név (Corn Moon).",
      "en": "September full moon when it is not near the autumn equinox (then Harvest Moon). Named for corn harvest in North American tradition.",
      "de": "September-Vollmond, wenn nicht nahe der Herbst-Tagundnachtgleiche (dann Erntemond). Nach der Maisernte benannt."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "aratashold": {
    "title": {
      "hu": "Aratáshold",
      "en": "Harvest Moon",
      "de": "Erntemond"
    },
    "text": {
      "hu": "Az őszi napéjegyenlőséghez legközelebbi telihold (Harvest Moon). Híres arról, hogy napnyugta után hamar felkel, így hosszabb esti fényt ad az aratáshoz — európai és észak-amerikai hagyomány is ismeri.",
      "en": "Full moon nearest the autumn equinox (Harvest Moon). Rises soon after sunset, giving longer evening light for harvest — known in European and North American tradition.",
      "de": "Vollmond nahe der Herbst-Tagundnachtgleiche (Erntemond). Geht bald nach Sonnenuntergang auf und verlängert das Abendlicht."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Harvest_moon",
        "lang": "en",
        "label": "Harvest moon"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Harvest_moon",
        "lang": "en",
        "label": "Harvest moon"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Erntemond"
      }
    }
  },
  "vadaszhold": {
    "title": {
      "hu": "Vadászhold",
      "en": "Hunter's Moon",
      "de": "Jägermond"
    },
    "text": {
      "hu": "Az Aratáshold utáni telihold (Hunter’s Moon), tipikusan októberben. A vadászati szezonhoz kötött elnevezés; észak-amerikai / európai folklór.",
      "en": "The full moon after Harvest Moon (Hunter’s Moon), typically in October. Linked to hunting season in North American / European folklore.",
      "de": "Vollmond nach dem Erntemond (Jägermond), typisch im Oktober. Mit der Jagdsaison verbunden."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Harvest_and_hunter%27s_moons",
        "lang": "en",
        "label": "Hunter’s moon"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Harvest_and_hunter%27s_moons",
        "lang": "en",
        "label": "Hunter’s moon"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Jägermond"
      }
    }
  },
  "hodhold": {
    "title": {
      "hu": "Hódhold",
      "en": "Beaver Moon",
      "de": "Biber-Mond"
    },
    "text": {
      "hu": "Novemberi telihold (Beaver Moon): a hódok téli gátépítésének / a hódszőrme-vadászat idejének észak-amerikai emlékneve.",
      "en": "November full moon (Beaver Moon): beavers’ winter dam-building / beaver-fur hunting season in North American tradition.",
      "de": "November-Vollmond (Beaver Moon): Winterdammbau der Biber / Biberpelz-Saison."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "hideghold": {
    "title": {
      "hu": "Hideghold",
      "en": "Cold Moon",
      "de": "Kältemond"
    },
    "text": {
      "hu": "Decemberi telihold (Cold Moon): a hosszú, hideg téli éjszakákról az észak-amerikai holdnév-hagyományban.",
      "en": "December full moon (Cold Moon): long, cold winter nights in the North American naming tradition.",
      "de": "Dezember-Vollmond (Cold Moon): lange, kalte Winternächte."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Full_moon#Full_moon_names",
        "lang": "en",
        "label": "Full moon names"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Vollmond#Bezeichnungen",
        "lang": "de",
        "label": "Vollmond-Bezeichnungen"
      }
    }
  },
  "kekhold": {
    "title": {
      "hu": "Kékhold",
      "en": "Blue Moon",
      "de": "Blaumond"
    },
    "text": {
      "hu": "Két gyakori jelentés: (1) modern naptári: a második telihold ugyanabban a naptári hónapban; (2) szezonális (Farmer’s Almanac): a négy teliholdas évszak harmadik teliholdja. Sem a Hold, sem az ég nem kék tőle.",
      "en": "Two common meanings: (1) modern calendar: the second full moon in a calendar month; (2) seasonal (Farmer’s Almanac): the third full moon in a season with four. The Moon is not blue.",
      "de": "Zwei Bedeutungen: (1) modern: zweiter Vollmond im Kalendermonat; (2) saisonal (Farmer’s Almanac): dritter von vier Vollmonden einer Jahreszeit. Der Mond ist nicht blau."
    },
    "wiki": {
      "hu": {
        "url": "https://en.wikipedia.org/wiki/Blue_moon",
        "lang": "en",
        "label": "Blue moon"
      },
      "en": {
        "url": "https://en.wikipedia.org/wiki/Blue_moon",
        "lang": "en",
        "label": "Blue moon"
      },
      "de": {
        "url": "https://de.wikipedia.org/wiki/Blue_Moon_(Kalender)",
        "lang": "de",
        "label": "Blue Moon (Kalender)"
      }
    }
  }
};
const GLOSSARY_ALIASES = {
  "kp": [
    "Kp index",
    "Kp-index",
    "Kp"
  ],
  "ovation": [
    "OVATION"
  ],
  "geomag": [
    "geomágneses szélesség",
    "Geomágneses szélesség",
    "geomagnetic latitude"
  ],
  "gskala": [
    "G-skála",
    "NOAA G-skála",
    "G-skala",
    "G-scale"
  ],
  "napszel": [
    "napszél",
    "Napszél",
    "solar wind",
    "Sonnenwind"
  ],
  "bz": [
    "IMF Bz",
    "Bz (GSM)",
    "Bz"
  ],
  "bt": [
    "IMF Bt",
    "Bt"
  ],
  "libracio": [
    "libráció",
    "Libráció",
    "libration"
  ],
  "magnitudó": [
    "magnitúdó",
    "Magnitúdó",
    "mag",
    "magnitude",
    "Magnitude"
  ],
  "azimut": [
    "azimut",
    "Azimut",
    "azimuth"
  ],
  "magassag": [
    "magasság",
    "Magasság",
    "eleváció",
    "Eleváció",
    "altitude"
  ],
  "polgari": [
    "polgári szürkület",
    "Polgári szürkület",
    "civil twilight"
  ],
  "tengeri": [
    "tengerészeti szürkület",
    "Tengerészeti szürkület",
    "nautikai szürkület",
    "nautical twilight"
  ],
  "csill_szurk": [
    "csillagászati szürkület",
    "Csill. szürkület",
    "csill. szürkület",
    "astronomical twilight"
  ],
  "aranyora": [
    "aranyóra",
    "Aranyóra",
    "golden hour",
    "Goldene Stunde"
  ],
  "kekora": [
    "kék óra",
    "Kék óra",
    "blue hour",
    "Blaue Stunde"
  ],
  "szuperhold": [
    "szuperhold",
    "Szuperhold",
    "supermoon",
    "Supermoon",
    "Supermond"
  ],
  "perigee": [
    "földközelpont",
    "perigee",
    "Perigee",
    "Perigäum"
  ],
  "apogee": [
    "földtávolpont",
    "apogee",
    "Apogee",
    "Apogäum"
  ],
  "napegyen": [
    "napéjegyenlőség",
    "Napéjegyenlőség",
    "equinox",
    "Tagundnachtgleiche"
  ],
  "napfordulo": [
    "napforduló",
    "Napforduló",
    "solstice",
    "Sonnenwende"
  ],
  "meteorraj": [
    "meteorraj",
    "Meteorraj",
    "hullócsillag",
    "meteor shower",
    "Meteorstrom"
  ],
  "zhr": [
    "ZHR",
    "zhr"
  ],
  "radians": [
    "radiáns",
    "Radiáns",
    "radiant",
    "Radiant"
  ],
  "szembenallas": [
    "szembenállás",
    "Szembenállás",
    "oppozíció",
    "oppozicio",
    "opposition",
    "Opposition"
  ],
  "egyuttallas": [
    "együttállás",
    "Együttállás",
    "konjunkció",
    "conjunction",
    "Konjunktion"
  ],
  "kiteres": [
    "kitérés",
    "Kitérés",
    "elongáció",
    "elongacio",
    "elongation",
    "Elongation"
  ],
  "felarnyek": [
    "félárnyékos holdfogyatkozás",
    "Félárnyékos holdfogyatkozás",
    "félárnyékos",
    "penumbral"
  ],
  "reszleges": [
    "részleges fogyatkozás",
    "részleges",
    "partial eclipse"
  ],
  "megvilagitottsag": [
    "megvilágítottság",
    "Megvilágítottság",
    "illumination"
  ],
  "novekvo": [
    "növekvő sarló",
    "fogyó sarló",
    "növekvő hold",
    "fogyó hold",
    "első negyed",
    "utolsó negyed",
    "telihold",
    "újhold",
    "Full Moon",
    "New Moon",
    "Vollmond",
    "Neumond"
  ],
  "holdkor": [
    "Hold kora",
    "hold kora",
    "kor",
    "Moon age"
  ],
  "iss": [
    "ISS",
    "Nemzetközi Űrállomás",
    "űrállomás",
    "International Space Station"
  ],
  "tle": [
    "TLE"
  ],
  "athaladas": [
    "áthaladás",
    "Áthaladás",
    "pass",
    "Überflug"
  ],
  "sgp4": [
    "SGP4"
  ],
  "farkashold": [
    "Farkashold",
    "Wolf Moon",
    "Wolfsmond",
    "farkashold"
  ],
  "hohold": [
    "Hóhold",
    "Snow Moon",
    "Schneemond",
    "hóhold"
  ],
  "fereghold": [
    "Féreghold",
    "Worm Moon",
    "Wurm-Mond",
    "féreghold"
  ],
  "rozsaszin": [
    "Rózsaszín Hold",
    "Pink Moon",
    "Rosa Mond",
    "rózsaszín hold"
  ],
  "viraghold": [
    "Virághold",
    "Flower Moon",
    "Blumenmond",
    "virághold"
  ],
  "eperhold": [
    "Eperhold",
    "Strawberry Moon",
    "Erdbeermond",
    "eperhold"
  ],
  "bakhold": [
    "Bakhold",
    "Buck Moon",
    "Bockmond",
    "bakhold"
  ],
  "tokhalhold": [
    "Tokhalhold",
    "Sturgeon Moon",
    "Störmond",
    "tokhalhold"
  ],
  "kukoricahold": [
    "Kukoricahold",
    "Corn Moon",
    "Maismond",
    "kukoricahold"
  ],
  "aratashold": [
    "Aratáshold",
    "Harvest Moon",
    "Erntemond",
    "aratáshold"
  ],
  "vadaszhold": [
    "Vadászhold",
    "Hunter's Moon",
    "Jägermond",
    "vadászhold"
  ],
  "hodhold": [
    "Hódhold",
    "Beaver Moon",
    "Biber-Mond",
    "hódhold"
  ],
  "hideghold": [
    "Hideghold",
    "Cold Moon",
    "Kältemond",
    "hideghold"
  ],
  "kekhold": [
    "Kékhold",
    "Blue Moon",
    "Blaumond",
    "kékhold"
  ]
};
const EV_I18N = [
  [
    "2027-01-03T18:21Z",
    "p",
    {
      "hu": "Vénusz legnagyobb nyugati kitérése",
      "en": "Venus greatest western elongation",
      "de": "Venus größte westliche Elongation"
    },
    {
      "hu": "A Hajnalcsillag 47°-ra a Naptól, hajnalban ragyog keleten.",
      "en": "The Morning Star 47° from the Sun, shining in the east at dawn.",
      "de": "Morgenstern 47° von der Sonne, leuchtet morgens im Osten."
    }
  ],
  [
    "2027-01-03T22:00Z",
    "m",
    {
      "hu": "Quadrantidák meteorraj",
      "en": "Quadrantids meteor shower",
      "de": "Quadrantiden"
    },
    {
      "hu": "Jan. 3/4 éjjel, rövid, de erős csúcs (akár 120/óra), szinte holdfénymentes égen.",
      "en": "Night of Jan 3/4, short but strong peak (up to 120/hour) under nearly moonless skies.",
      "de": "Nacht 3./4. Jan., kurzes starkes Maximum (bis 120/Std.) bei nahezu mondlosem Himmel."
    }
  ],
  [
    "2027-01-22T12:17Z",
    "l",
    {
      "hu": "Az év legnagyobb szuperholdja",
      "en": "Year’s largest supermoon",
      "de": "Größter Supermond des Jahres"
    },
    {
      "hu": "A 2027-es év legközelebbi teliholdja.",
      "en": "The closest full moon of 2027.",
      "de": "Der erdnächste Vollmond 2027."
    }
  ],
  [
    "2027-02-06T15:59Z",
    "e",
    {
      "hu": "Gyűrűs napfogyatkozás",
      "en": "Annular solar eclipse",
      "de": "Ringförmige Sonnenfinsternis"
    },
    {
      "hu": "Dél-Amerikából és Nyugat-Afrikából látható — Magyarországról NEM látszik.",
      "en": "Visible from South America and West Africa — NOT visible from Hungary.",
      "de": "Sichtbar aus Südamerika und Westafrika — aus Ungarn NICHT sichtbar."
    }
  ],
  [
    "2027-02-11T00:24Z",
    "p",
    {
      "hu": "Jupiter szembenállásban",
      "en": "Jupiter at opposition",
      "de": "Jupiter in Opposition"
    },
    {
      "hu": "Az Oroszlánban, −2,6 magnitúdóval egész éjjel látható — legjobb időszak távcsöves megfigyelésre.",
      "en": "In Leo at mag −2.6, up all night — best time for telescopic viewing.",
      "de": "Im Löwen, −2,6 mag, ganze Nacht sichtbar — beste Teleskopzeit."
    }
  ],
  [
    "2027-02-19T15:46Z",
    "p",
    {
      "hu": "Mars szembenállásban",
      "en": "Mars at opposition",
      "de": "Mars in Opposition"
    },
    {
      "hu": "Az Oroszlánban, −1,2 magnitúdó, egész éjjel látható; a Jupiter közelében. A legjobb Mars-láthatóság 2029-ig.",
      "en": "In Leo at mag −1.2, up all night near Jupiter. Best Mars view until 2029.",
      "de": "Im Löwen, −1,2 mag, ganze Nacht nahe Jupiter. Beste Mars-Sicht bis 2029."
    }
  ],
  [
    "2027-02-20T23:12Z",
    "e",
    {
      "hu": "Félárnyékos holdfogyatkozás",
      "en": "Penumbral lunar eclipse",
      "de": "Halbschatten-Mondfinsternis"
    },
    {
      "hu": "Magyarországról is látható, de a Hold enyhe elsötétedését szabad szemmel nehéz észrevenni.",
      "en": "The Moon crosses the faint outer part of Earth’s shadow. The dimming can be hard to see with the naked eye.",
      "de": "Der Mond durchquert den Halbschatten der Erde. Die leichte Verdunkelung ist mit bloßem Auge kaum zu erkennen."
    }
  ],
  [
    "2027-02-22T18:00Z",
    "p",
    {
      "hu": "Bolygóparádé",
      "en": "Planet parade",
      "de": "Planetenparade"
    },
    {
      "hu": "Mars, Jupiter, Szaturnusz, Uránusz és Neptunusz egyszerre az esti égen (ebből három szabad szemmel).",
      "en": "Mars, Jupiter, Saturn, Uranus and Neptune share the evening sky (three naked-eye).",
      "de": "Mars, Jupiter, Saturn, Uranus und Neptun am Abendhimmel (drei mit bloßem Auge)."
    }
  ],
  [
    "2027-03-20T20:24Z",
    "s",
    {
      "hu": "Márciusi napéjegyenlőség",
      "en": "March equinox",
      "de": "Tagundnachtgleiche im März"
    },
    {
      "hu": "Az északi féltekén megkezdődik a csillagászati tavasz, a délin az ősz.",
      "en": "Astronomical spring begins in the Northern Hemisphere and autumn in the Southern Hemisphere.",
      "de": "Auf der Nordhalbkugel beginnt der astronomische Frühling, auf der Südhalbkugel der Herbst."
    }
  ],
  [
    "2027-04-23T01:40Z",
    "m",
    {
      "hu": "Lyridák meteorraj",
      "en": "Lyrids meteor shower",
      "de": "Lyriden"
    },
    {
      "hu": "Ápr. 22/23 körül, óránként 10–20 meteor, a Lant csillagkép irányából.",
      "en": "Around 22/23 Apr, 10–20 meteors/hour from Lyra.",
      "de": "Um 22./23. Apr., 10–20 Meteore/Std. aus der Leier."
    }
  ],
  [
    "2027-05-06T02:00Z",
    "m",
    {
      "hu": "Éta Aquaridák meteorraj",
      "en": "Eta Aquariids meteor shower",
      "de": "Eta-Aquariiden"
    },
    {
      "hu": "Május 5/6 hajnalán; a Halley-üstökös porából. Hazánkból hajnalban, alacsonyan látható.",
      "en": "Dawn of May 5/6; dust from Halley’s Comet. From Hungary: low in the dawn sky.",
      "de": "Morgendämmerung 5./6. Mai; Staub von Halleys Komet. Aus Ungarn tief am Morgenhimmel."
    }
  ],
  [
    "2027-05-07T18:44Z",
    "p",
    {
      "hu": "Vénusz–Szaturnusz együttállás",
      "en": "Venus–Saturn conjunction",
      "de": "Venus–Saturn-Konjunktion"
    },
    {
      "hu": "Hajnalban, 36′ távolságra egymástól a keleti égen.",
      "en": "At dawn, 36′ apart in the eastern sky.",
      "de": "Morgens, 36′ Abstand am Osthimmel."
    }
  ],
  [
    "2027-06-21T14:10Z",
    "s",
    {
      "hu": "Júniusi napforduló",
      "en": "June solstice",
      "de": "Sonnenwende im Juni"
    },
    {
      "hu": "Északon ilyenkor a leghosszabb a nappal, a déli féltekén a legrövidebb.",
      "en": "The Northern Hemisphere has its longest days around this time and the Southern Hemisphere its shortest.",
      "de": "Im Norden sind die Tage jetzt am längsten, im Süden am kürzesten."
    }
  ],
  [
    "2027-07-18T16:02Z",
    "e",
    {
      "hu": "Félárnyékos holdfogyatkozás",
      "en": "Penumbral lunar eclipse",
      "de": "Halbschatten-Mondfinsternis"
    },
    {
      "hu": "Magyarországról gyakorlatilag nem figyelhető meg (a Hold a fogyatkozás idején még a horizont alatt van).",
      "en": "Practically not observable from Hungary (Moon still below the horizon during the eclipse).",
      "de": "Aus Ungarn praktisch nicht beobachtbar (Mond noch unter dem Horizont)."
    }
  ],
  [
    "2027-08-02T10:06Z",
    "e",
    {
      "hu": "Teljes napfogyatkozás (hazánkból részleges)",
      "en": "Total solar eclipse (partial from Hungary)",
      "de": "Totale Sonnenfinsternis (partiell aus Ungarn)"
    },
    {
      "hu": "A teljesség sávja Spanyolországon, Észak-Afrikán és Egyiptomon át húzódik; Magyarországról délelőtt részleges fogyatkozás látszik. Csak napszűrővel nézd!",
      "en": "Path of totality crosses Spain, North Africa and Egypt; from Hungary a morning partial eclipse. Use a solar filter!",
      "de": "Totalitätszone über Spanien, Nordafrika und Ägypten; aus Ungarn vormittags partiell. Nur mit Sonnenfilter!"
    }
  ],
  [
    "2027-08-12T20:00Z",
    "m",
    {
      "hu": "Perseidák meteorraj",
      "en": "Perseids meteor shower",
      "de": "Perseiden"
    },
    {
      "hu": "Aug. 12/13 éjjel — a nyár legnépszerűbb hullócsillag-raja, akár 60–100 meteor/óra.",
      "en": "Night of Aug 12/13 — the summer’s most popular shower, 60–100 meteors/hour.",
      "de": "Nacht 12./13. Aug. — beliebtester Sommerstrom, 60–100 Meteore/Std."
    }
  ],
  [
    "2027-08-17T07:13Z",
    "e",
    {
      "hu": "Félárnyékos holdfogyatkozás",
      "en": "Penumbral lunar eclipse",
      "de": "Halbschatten-Mondfinsternis"
    },
    {
      "hu": "Magyarországról nem látható (a Hold ekkor már lenyugodott).",
      "en": "Not visible from Hungary (Moon already set).",
      "de": "Aus Ungarn nicht sichtbar (Mond bereits untergegangen)."
    }
  ],
  [
    "2027-09-23T06:01Z",
    "s",
    {
      "hu": "Szeptemberi napéjegyenlőség",
      "en": "September equinox",
      "de": "Tagundnachtgleiche im September"
    },
    {
      "hu": "Az északi féltekén megkezdődik a csillagászati ősz, a délin a tavasz.",
      "en": "Astronomical autumn begins in the Northern Hemisphere and spring in the Southern Hemisphere.",
      "de": "Auf der Nordhalbkugel beginnt der astronomische Herbst, auf der Südhalbkugel der Frühling."
    }
  ],
  [
    "2027-10-08T18:00Z",
    "m",
    {
      "hu": "Draconidák meteorraj",
      "en": "Draconids meteor shower",
      "de": "Draconiden"
    },
    {
      "hu": "Okt. 8/9 este, a Sárkány csillagképből; általában gyenge, néha meglepetésszerű kitöréssel.",
      "en": "Evening of Oct 8/9 from Draco; usually weak, occasionally outbursting.",
      "de": "Abend 8./9. Okt. aus dem Drachen; meist schwach, gelegentlich Ausbrüche."
    }
  ],
  [
    "2027-10-18T00:27Z",
    "p",
    {
      "hu": "Szaturnusz szembenállásban",
      "en": "Saturn at opposition",
      "de": "Saturn in Opposition"
    },
    {
      "hu": "Egész éjjel látható, a gyűrűk távcsővel szépen megfigyelhetők.",
      "en": "Up all night; rings look fine in a telescope.",
      "de": "Ganze Nacht sichtbar; Ringe im Teleskop gut zu sehen."
    }
  ],
  [
    "2027-10-21T22:00Z",
    "m",
    {
      "hu": "Orionidák meteorraj",
      "en": "Orionids meteor shower",
      "de": "Orioniden"
    },
    {
      "hu": "Okt. 21/22 körül, a Halley-üstökös másik meteorraja, óránként kb. 20 meteor.",
      "en": "Around Oct 21/22, Halley’s other shower, ~20 meteors/hour.",
      "de": "Um 21./22. Okt., anderer Halley-Strom, ~20 Meteore/Std."
    }
  ],
  [
    "2027-11-18T06:00Z",
    "m",
    {
      "hu": "Leonidák meteorraj maximuma",
      "en": "Leonids meteor shower peak",
      "de": "Leoniden-Maximum"
    },
    {
      "hu": "Nov. 18-án hajnalban, óránként kb. 15 meteor; a 75–80%-os fogyó Hold zavarja a megfigyelést. Lehetséges, bizonytalan porcsóva-kitörés nov. 17-én és 20-án.",
      "en": "Early Nov 18, ~15 meteors/hour; a 75–80% waning gibbous Moon interferes. Possible, uncertain trail outbursts on Nov 17 and 20.",
      "de": "Früh am 18. Nov., ~15 Meteore/Std.; der abnehmende Mond (75–80 %) stört. Mögliche, unsichere Staubspur-Ausbrüche am 17. und 20. Nov."
    }
  ],
  [
    "2027-12-14T20:00Z",
    "m",
    {
      "hu": "Geminidák meteorraj maximuma",
      "en": "Geminids meteor shower peak",
      "de": "Geminiden-Maximum"
    },
    {
      "hu": "Dec. 14-én 20 óra UT körül — az év egyik leglátványosabb hullócsillag-raja, akár 100+ meteor/óra ideális égen; a telihold erősen zavarja a megfigyelést.",
      "en": "Around 20:00 UT on Dec 14 — one of the year’s best showers, 100+ meteors/hour under ideal skies; the full Moon strongly interferes.",
      "de": "Um 20 Uhr UT am 14. Dez. — einer der besten Ströme des Jahres, 100+ Meteore/Std. unter Idealbedingungen; der Vollmond stört stark."
    }
  ],
  [
    "2027-12-22T02:42Z",
    "s",
    {
      "hu": "Decemberi napforduló",
      "en": "December solstice",
      "de": "Sonnenwende im Dezember"
    },
    {
      "hu": "Északon ilyenkor a legrövidebb a nappal, a déli féltekén a leghosszabb.",
      "en": "The Northern Hemisphere has its shortest days around this time and the Southern Hemisphere its longest.",
      "de": "Im Norden sind die Tage jetzt am kürzesten, im Süden am längsten."
    }
  ],
  [
    "2027-12-23T04:00Z",
    "m",
    {
      "hu": "Ursidák meteorraj",
      "en": "Ursids meteor shower",
      "de": "Ursiden"
    },
    {
      "hu": "Dec. 23-án 04 óra UT körül, gyenge, északi raj (Kis Medve), óránként 5–10 meteor.",
      "en": "Around 04:00 UT on Dec 23, a weak northern shower (Ursa Minor), 5–10 meteors/hour.",
      "de": "Um 04 Uhr UT am 23. Dez., schwacher nördlicher Strom (Kleiner Bär), 5–10 Meteore/Std."
    }
  ]
];

const LANG_STORAGE_KEY = 'holdnaptar.lang.v1';
const LANG_OFFER_DISMISS_KEY = 'holdnaptar.langOfferDismissed.v1';
let LANG = 'hu';

function tt(obj){
  if(obj==null) return '';
  if(typeof obj === 'string') return obj;
  return obj[LANG] || obj.en || obj.hu || Object.values(obj)[0] || '';
}
function t(key){
  const pack = UI[LANG] || UI.hu;
  if(key in pack) return pack[key];
  if(UI.en && key in UI.en) return UI.en[key];
  if(UI.hu && key in UI.hu) return UI.hu[key];
  return key;
}
function tList(key){
  const v = t(key);
  return Array.isArray(v) ? v : [];
}
function localeTag(){ return (LANG_META[LANG]||LANG_META.hu).locale; }
// The digits may already include a localized decimal separator or a range.
function percentLabel(value, gap=''){
  return LANG==='tr' ? '%'+value : value+gap+'%';
}
function moonNameLocal(key){
  const m = MOON_I18N[key];
  return m ? tt(m.name) : key;
}
function buildGlossary(){
  const g = {};
  for(const [key, entry] of Object.entries(GLOSSARY_I18N)){
    const item = {
      title: tt(entry.title),
      text: tt(entry.text),
      aliases: GLOSSARY_ALIASES[key] || []
    };
    if(entry.wiki){
      const w = entry.wiki[LANG] || entry.wiki.en || entry.wiki.hu;
      if(w) item.wiki = {url:w.url, lang:w.lang, label:w.label};
    }
    g[key] = item;
  }
  g.starkov = {
    title:t('lbl_aurora')+' · Starkov', aliases:['Starkov'],
    text:t('oval_note')+' '+t('bgs_note'),
    wiki:{url:'https://hdl.handle.net/11250/5122843',lang:'en',label:'Sigernes et al. (2011)'}
  };
  return g;
}
function suggestLangFromCountry(cc){
  if(!cc) return null;
  return COUNTRY_LANG[String(cc).toUpperCase()] || null;
}
function suggestLangFromNavigator(){
  for(const tag of navigator.languages || [navigator.language]){
    if(/^zh-(Hant|TW|HK|MO)/i.test(tag)) return 'zh-Hant';
    const code=tag.slice(0,2).toLowerCase();
    if(Object.hasOwn(LANG_META,code)) return code;
  }
  return null;
}
function loadSavedLang(){
  try{ const v=localStorage.getItem(LANG_STORAGE_KEY); if(v && Object.hasOwn(LANG_META,v)) return v; }catch(_){}
  return null;
}
function saveLang(code){
  try{ localStorage.setItem(LANG_STORAGE_KEY, code); }catch(_){}
}
function loadOfferDismissed(){
  try{ return JSON.parse(localStorage.getItem(LANG_OFFER_DISMISS_KEY)||'{}')||{}; }catch(_){ return {}; }
}
function dismissOffer(code){
  const o=loadOfferDismissed(); o[code]=1;
  try{ localStorage.setItem(LANG_OFFER_DISMISS_KEY, JSON.stringify(o)); }catch(_){}
}

function tf(key, vars){
  let s=t(key);
  if(vars) for(const [k,v] of Object.entries(vars)) s=s.replaceAll('{'+k+'}', String(v));
  return s;
}

// Interactive calendar, phase diagram and glossary.
Object.assign(UI.hu, {
  nav_home:'Áttekintés', nav_sky:'Égbolttérkép', nav_calendar:'Naptár', nav_guide:'Tudástár',
  prev_day:'Előző nap', next_day:'Következő nap', choose_date:'Dátum választása', date_now:'Most',
  phase_why:'Miért változik a Hold alakja?', phase_strip:'A holdhónap nyolc állomása. Válassz időpontot!',
  name_sun:'Nap', name_moon_local:'Hold', name_planets:'Bolygók', tonight:'Az égbolt ma este', sky_date:'Égbolt · {date}',
  events_head:'Közelgő égi események', guide_filter:'Keress egy fogalmat…', no_results:'Nincs ilyen fogalom. Próbálj rövidebb keresőszót.',
  live_data:'Aktuális adatok', selected_time:'{time} · {zone}', no_forecast:'Erre az éjszakára nincs felhőzet-előrejelzés.',
  planet_time:'Bolygók helyzete {time} időpontban. Nincs esti polgári szürkület. A világos ég elfedheti a bolygókat.',
  image_note:'A tájkép illusztráció. A Hold képe a megvilágítást szemlélteti. A tényleges irányokat az égbolttérképen találod.',
  bearings:['észak','északkelet','kelet','délkelet','dél','délnyugat','nyugat','északnyugat'],
  after_sunset:'Napnyugta után fél órával {dir} felé keresd, {alt}°-kal a látóhatár fölött.',
  before_sunrise:'Napkelte előtt fél órával {dir} felé keresd, {alt}°-kal a látóhatár fölött.',
  tips:[
    'A Hold a Nap irányában jár. A megvilágított oldala szinte teljesen elfordul tőlünk.',
    'A sarló napról napra szélesebb lesz. A sötét részt néha a Földről visszavert fény deríti meg.',
    'A korong fele világos. A fény és az árnyék határán a kráterek hosszú árnyékot vetnek.',
    'A Hold már délután felkelhet. Figyeld meg, hogyan keskenyedik a sötét rész estéről estére.',
    'A Hold napnyugta táján kel. Fénye miatt ilyenkor nehezebb észrevenni a halvány csillagokat.',
    'Estéről estére később kel a Hold. Figyeld meg, melyik oldalán terjed az árnyék.',
    'A Holdat hajnalban magasan láthatod. A világos fele napról napra kisebb lesz.',
    'A megvilágított rész egyre keskenyebb. A sarló csúcsai a Nappal ellentétes irányba mutatnak.'
  ]
});
Object.assign(UI.en, {
  nav_home:'Overview', nav_sky:'Sky map', nav_calendar:'Calendar', nav_guide:'Learn',
  prev_day:'Previous day', next_day:'Next day', choose_date:'Choose date', date_now:'Now',
  phase_why:'Why does the Moon change shape?', phase_strip:'Eight points in the lunar month. Choose a time.',
  name_sun:'Sun', name_moon_local:'Moon', name_planets:'Planets', tonight:'The sky tonight', sky_date:'Sky · {date}',
  events_head:'Upcoming sky events', guide_filter:'Search the glossary…', no_results:'No matches. Try a shorter search.',
  live_data:'Current data', selected_time:'{time} · {zone}', no_forecast:'No cloud forecast for this night.',
  planet_time:'Positions at {time}. No evening civil twilight. A bright sky may hide the planets.',
  image_note:'The landscape is an illustration. The lunar disk shows illumination. Open the sky map for actual directions.',
  bearings:['north','northeast','east','southeast','south','southwest','west','northwest'],
  after_sunset:'Half an hour after sunset, look {dir}, {alt}° above the horizon.',
  before_sunrise:'Half an hour before sunrise, look {dir}, {alt}° above the horizon.',
  tips:[
    'The Moon is near the Sun in the sky. Its sunlit side faces almost entirely away from us.',
    'The crescent is getting wider. Light reflected from Earth sometimes reveals the dark part of the Moon.',
    'Half the disk is bright. Crater rims cast long shadows along the boundary between light and dark.',
    'The Moon can rise in the afternoon. Watch the dark portion shrink each evening.',
    'The Moon rises around sunset. Its light makes faint stars harder to spot.',
    'The Moon rises later each evening. Watch which side of the disk begins to darken.',
    'Look for the half Moon around dawn. Less of its bright side faces us each day.',
    'The crescent grows thinner each morning. Its tips point away from the Sun.'
  ]
});
Object.assign(UI.de, {
  nav_home:'Übersicht', nav_sky:'Sternkarte', nav_calendar:'Kalender', nav_guide:'Wissen',
  prev_day:'Vortag', next_day:'Nächster Tag', choose_date:'Datum wählen', date_now:'Jetzt',
  phase_why:'Warum verändert der Mond seine Form?', phase_strip:'Acht Stationen im Mondmonat. Zeitpunkt wählen.',
  name_sun:'Sonne', name_moon_local:'Mond', name_planets:'Planeten', tonight:'Der Himmel heute Abend', sky_date:'Himmel · {date}',
  events_head:'Kommende Himmelsereignisse', guide_filter:'Begriff suchen…', no_results:'Keine Treffer. Versuche ein kürzeres Wort.',
  live_data:'Aktuelle Daten', selected_time:'{time} Uhr · {zone}', no_forecast:'Keine Wolkenprognose für diese Nacht.',
  planet_time:'Positionen um {time} Uhr. Keine bürgerliche Abenddämmerung. Der helle Himmel kann die Planeten überstrahlen.',
  image_note:'Die Landschaft ist eine Illustration. Die Mondscheibe zeigt die Beleuchtung. Himmelsrichtungen findest du auf der Sternkarte.',
  bearings:['Norden','Nordosten','Osten','Südosten','Süden','Südwesten','Westen','Nordwesten'],
  after_sunset:'Eine halbe Stunde nach Sonnenuntergang steht die Sichel im {dir}, {alt}° über dem Horizont.',
  before_sunrise:'Eine halbe Stunde vor Sonnenaufgang steht die Sichel im {dir}, {alt}° über dem Horizont.',
  tips:[
    'Der Mond steht nahe der Sonne am Himmel. Seine beleuchtete Seite ist uns fast ganz abgewandt.',
    'Die Sichel wird breiter. Manchmal erhellt der Erdschein die dunkle Seite.',
    'Die halbe Scheibe ist hell. An der Lichtgrenze werfen die Kraterränder lange Schatten.',
    'Der Mond kann schon am Nachmittag aufgehen. Der dunkle Teil wird jeden Abend kleiner.',
    'Der Mond geht etwa bei Sonnenuntergang auf. Sein Licht lässt schwache Sterne verblassen.',
    'Der Mond geht jeden Abend später auf. Auf welcher Seite wird die Scheibe dunkler?',
    'Suche den Halbmond im Morgengrauen. Der helle Teil wird jeden Tag kleiner.',
    'Die Sichel wird jeden Morgen schmaler. Ihre Spitzen zeigen von der Sonne weg.'
  ]
});

// Observing preferences, local time and live data provenance.
Object.assign(UI.hu, {
  zone_label:'Időzóna', zone_auto:'Automatikus', zone_help:'A hely alapján választjuk ki. A zónahatárok közelében kézzel is módosíthatod.',
  plan_star:'Fényes csillag', plan_planet:'Bolygó',
  plan_title:'Esti megfigyelési terv', plan_target:'Mit keresnél?', plan_when:'Mikor érsz rá?',
  plan_targets:['A legjobb célpont','Hold','Bolygók','Fényes csillagok'],
  plan_times:['Egész este','Este tíz előtt','Este tíz után'],
  plan_map:'Mutasd a térképen', plan_why:'Miért ezt ajánljuk?', plan_rule:'Hogyan választunk?',
  plan_see:'Nézz {dir} felé, {alt} fokkal a látóhatár fölé.',
  plan_clear:'Kevés felhő várható, érdemes kimenni.', plan_mixed:'Felhők zavarhatják a megfigyelést. Figyeld a derült részeket.',
  plan_cloudy:'Borult lehet az ég. Ha a felhők nem oszlanak el, kövesd a célpontot a térképen.',
  plan_unknown:'A felhőzetről nincs friss adatunk. Indulás előtt nézz fel az égre.',
  plan_pending:'A felhőzet ellenőrzése folyamatban van.',
  plan_bright:'Túl világos az ég', plan_low:'Nincs megfelelő célpont', plan_past:'Ez az időszak már elmúlt',
  plan_try:'Válassz másik időszakot vagy célpontot. A térképen most is körülnézhetsz.',
  plan_light:'Ebben az időszakban a Nap nem kerül elég mélyre a látóhatár alá. Próbálj ki másik dátumot a naptárban.',
  plan_late:'Válassz későbbi időpontot vagy lépj a következő napra.',
  plan_explain:'{time} körül a Nap {sun} fokkal a látóhatár alatt jár. A célpont magassága ekkor {alt}°. Egy kinyújtott karral tartott ököl nagyjából 10°-ot takar az égből.',
  plan_method:'Tizenöt percenként összevetjük az égitestek magasságát, fényességét, az ég sötétségét és az elérhető felhőzetet. Legalább 15° magasan lévő célpontot keresünk, amikor a Nap már legalább 6°-kal a látóhatár alatt van. A helyi takarást nem ismerjük.',
  plan_chart:'A célpont magassága az este során. A kiemelt pont az ajánlott időpont.',
  plan_dusk:'A polgári szürkület vége', plan_height:'Magasság', plan_live:'A következő 24 órában', plan_weather:'Felhőzet',
  plan_more:'Megfigyelési útmutató', plan_next:'Következő nap', plan_time:'Ajánlott időpont', plan_cloud_note:'A felhőzet a beborított égterület aránya, nem az észlelés valószínűsége.',
  feed_checked:'Lekérve', feed_valid:'Érvényes eddig', feed_missing:'Nincs friss adat', feed_epoch:'A pályaadat időpontja',
  feed_weather:'Felhőzeti előrejelzés', feed_forecast:'Mágneses előrejelzés', feed_orbit:'Az űrállomás pályája',
  feed_expired:'Lejárt adat', feed_error:'Hibás vagy hiányos adat', feed_refresh:'A következő ellenőrzés',
  night_mode:'Éjszakai nézet', plan_guide:'Fogalmak', manual_lat:'Földrajzi szélesség', manual_lon:'Földrajzi hosszúság', manual_location:'Koordináták megadása', invalid_location:'A szélesség −90 és 90, a hosszúság −180 és 180 fok közé essen.'
});
Object.assign(UI.en, {
  zone_label:'Time zone', zone_auto:'Automatic', zone_help:'We use the selected location. Near a time zone boundary you can choose a different zone.',
  plan_star:'Bright star', plan_planet:'Planet',
  plan_title:'Evening observing plan', plan_target:'What would you like to see?', plan_when:'When are you free?',
  plan_targets:['Best target','Moon','Planets','Bright stars'], plan_times:['All evening','Before 10 pm','After 10 pm'],
  plan_map:'Show on sky map', plan_why:'Why this recommendation?', plan_rule:'How do we choose?',
  plan_see:'Look {dir}, {alt}° above the horizon.',
  plan_clear:'Few clouds are expected. It is worth going outside.', plan_mixed:'Clouds may get in the way. Look for gaps.',
  plan_cloudy:'Overcast skies are likely. If the clouds persist, follow the target on the sky map.',
  plan_unknown:'No recent cloud forecast is available. Check the sky before heading out.',
  plan_pending:'Checking the cloud forecast.',
  plan_bright:'The sky is too bright', plan_low:'No suitable target', plan_past:'This time has already passed',
  plan_try:'Try another time or target. You can still explore the sky map.',
  plan_light:'The Sun stays too close to or above the horizon during this period. Try a different date on the calendar.',
  plan_late:'Choose a later time or go to the next day.',
  plan_explain:'Around {time}, the Sun is {sun}° below the horizon. The target is {alt}° above it. Your fist at arm’s length covers about 10° of sky.',
  plan_method:'Every 15 minutes we compare height, brightness, darkness and available cloud forecasts. We look for a target at least 15° above the horizon when the Sun is at least 6° below it. Local obstructions are unknown.',
  plan_chart:'Height of the target over the evening. The highlighted point marks the recommended time.',
  plan_dusk:'End of civil twilight', plan_height:'Altitude', plan_live:'In the next 24 hours', plan_weather:'Cloud cover',
  plan_more:'Observing guide', plan_next:'Next day', plan_time:'Recommended time', plan_cloud_note:'Cloud cover is the share of the sky covered by clouds. It does not give the probability of a sighting.',
  feed_checked:'Retrieved', feed_valid:'Valid until', feed_missing:'No recent data', feed_epoch:'Orbit reference time',
  feed_weather:'Cloud forecast', feed_forecast:'Magnetic activity forecast', feed_orbit:'Space station orbit',
  feed_expired:'Expired data', feed_error:'Invalid or incomplete data', feed_refresh:'Next check',
  night_mode:'Night mode', plan_guide:'Glossary', manual_lat:'Latitude', manual_lon:'Longitude', manual_location:'Enter coordinates', invalid_location:'Latitude must be between −90 and 90 degrees, and longitude between −180 and 180 degrees.'
});
Object.assign(UI.de, {
  zone_label:'Zeitzone', zone_auto:'Automatisch', zone_help:'Wir verwenden den gewählten Ort. In der Nähe einer Zeitzonengrenze kannst du die Zeitzone selbst auswählen.',
  plan_star:'Heller Stern', plan_planet:'Planet',
  plan_title:'Dein Beobachtungsplan', plan_target:'Was möchtest du sehen?', plan_when:'Wann hast du Zeit?',
  plan_targets:['Bestes Ziel','Mond','Planeten','Helle Sterne'], plan_times:['Ganzer Abend','Vor 22 Uhr','Nach 22 Uhr'],
  plan_map:'Auf der Sternkarte zeigen', plan_why:'Warum diese Empfehlung?', plan_rule:'Wie wählen wir aus?',
  plan_see:'Schau nach {dir}, {alt}° über dem Horizont.',
  plan_clear:'Es sind wenige Wolken zu erwarten. Es lohnt sich, hinauszugehen.',plan_mixed:'Wolken können die Sicht stören. Achte auf Lücken.',
  plan_cloudy:'Der Himmel ist wahrscheinlich bedeckt. Bleiben die Wolken, verfolge das Ziel auf der Sternkarte.',
  plan_unknown:'Keine aktuelle Wolkenprognose. Prüfe den Himmel, bevor du losgehst.',
  plan_pending:'Wir prüfen die Bewölkung.',
  plan_bright:'Der Himmel ist zu hell', plan_low:'Kein geeignetes Ziel', plan_past:'Dieser Zeitraum ist schon vorbei',
  plan_try:'Versuche eine andere Zeit oder ein anderes Ziel. Du kannst weiterhin die Sternkarte erkunden.',
  plan_light:'Die Sonne sinkt in dieser Zeit nicht tief genug unter den Horizont. Wähle im Kalender ein anderes Datum.',
  plan_late:'Wähle eine spätere Uhrzeit oder gehe zum nächsten Tag.',
  plan_explain:'Gegen {time} Uhr steht die Sonne {sun}° unter dem Horizont. Das Ziel steht {alt}° darüber. Deine Faust am ausgestreckten Arm deckt etwa 10° am Himmel ab.',
  plan_method:'Alle 15 Minuten vergleichen wir Höhe, Helligkeit, Dunkelheit und verfügbare Wolkenprognosen. Das Ziel muss mindestens 15° über dem Horizont und die Sonne mindestens 6° darunter stehen. Örtliche Hindernisse sind unbekannt.',
  plan_chart:'Höhe des Ziels im Laufe des Abends. Der markierte Punkt zeigt die empfohlene Zeit.',
  plan_dusk:'Ende der bürgerlichen Dämmerung', plan_height:'Höhe', plan_live:'In den nächsten 24 Stunden', plan_weather:'Bewölkung',
  plan_more:'Beobachtungstipps', plan_next:'Nächster Tag', plan_time:'Empfohlene Zeit', plan_cloud_note:'Der Bewölkungsgrad gibt den bedeckten Anteil des Himmels an. Er ist keine Sichtungswahrscheinlichkeit.',
  feed_checked:'Abgerufen', feed_valid:'Gültig bis', feed_missing:'Keine aktuellen Daten', feed_epoch:'Bezugszeit der Bahndaten',
  feed_weather:'Wolkenprognose', feed_forecast:'Vorhersage der magnetischen Aktivität', feed_orbit:'Bahn der Raumstation',
  feed_expired:'Daten abgelaufen', feed_error:'Fehlerhafte oder unvollständige Daten', feed_refresh:'Nächste Prüfung',
  night_mode:'Nachtmodus',plan_guide:'Glossar', manual_lat:'Breitengrad', manual_lon:'Längengrad', manual_location:'Koordinaten eingeben', invalid_location:'Breitengrad von −90 bis 90 und Längengrad von −180 bis 180 eingeben.'
});
