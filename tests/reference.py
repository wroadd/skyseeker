"""Rebuild reference.json independently of the app. See docs/validation.md."""
import json
from contextlib import closing
from datetime import datetime, timedelta, timezone
from importlib.metadata import version
from importlib.resources import files
from pathlib import Path

from skyfield.api import Star, load, load_file, wgs84

# These are test coordinates. The elevation is zero everywhere by design.
SITES = {
    "Budapest": (47.4979, 19.0402),
    "New York": (40.7128, -74.0060),
    "Kathmandu": (27.7172, 85.3240),
    "Sydney": (-33.8688, 151.2093),
    "Quito": (-0.1807, -78.4678),
    "Tromsø": (69.6492, 18.9553),
}
STARTS = [(1, 1, 18, 0), (3, 29, 0, 30), (6, 21, 11, 0), (10, 25, 0, 30)]

# Hipparcos J2000 coordinates (RA hours, Dec degrees) and proper motions
# (milliarcseconds/year). Different source file from the map's HYG subset.
# https://github.com/brandon-rhodes/pyephem/blob/6be1e55540fd32aaeff272733190128155e8a35c/ephem/stars.py
STARS = {
    'Polaris': (2.53030100, 89.26410949, 44.22, -11.74),
    'Acrux': (12.44330439, -63.09909168, -35.37, -14.73),
}


def generate():
    # Use only the bundled JPL kernel and Skyfield's own built-in time tables.
    # No downloads, Earth-orientation file refreshes or values from SkySeeker.
    kernel = files('skyfield_data').joinpath('data', 'de421.bsp')
    with closing(load_file(str(kernel))) as eph:
        bodies = {key: eph[key] for key in ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars']}
        for key in ['Jupiter', 'Saturn']:
            bodies[key] = eph[key + ' barycenter']
        for key, (ra, dec, pmra, pmdec) in STARS.items():
            bodies[key] = Star(ra_hours=ra, dec_degrees=dec, ra_mas_per_year=pmra,
                               dec_mas_per_year=pmdec)

        starts = [datetime(2026, *parts, tzinfo=timezone.utc) for parts in STARTS]
        times = [start + timedelta(hours=offset) for start in starts for offset in (0, 2)]
        ts = load.timescale(builtin=True).from_datetimes(times)
        samples = {}
        for place, (lat, lon) in SITES.items():
            observer = (eph['earth'] + wgs84.latlon(lat, lon, elevation_m=0)).at(ts)
            samples[place] = {}
            for name, body in bodies.items():
                direction = observer.observe(body).apparent()
                alt, az, _ = direction.altaz()
                refracted, _, _ = direction.altaz(temperature_C=10, pressure_mbar=1010)
                samples[place][name] = [
                    [round(float(h), 6), round(float(a), 6), round(float(r), 6)]
                    for h, a, r in zip(alt.degrees, az.degrees, refracted.degrees)
                ]
        return {
            'source': 'Skyfield ' + version('skyfield') + ' / JPL DE421',
            'sites': SITES,
            'utc': [dt.strftime('%Y-%m-%dT%H:%M:%SZ') for dt in times],
            'degrees': ['altitude', 'azimuth', 'altitude_10C_1010mbar'],
            'samples': samples,
        }


if __name__ == '__main__':
    data = generate()
    # Keep one row per target for readable diffs between releases.
    rows = json.dumps({k: v for k, v in data.items() if k != 'samples'},
                      indent=2, ensure_ascii=False)[:-2]
    groups = []
    for site, targets in data['samples'].items():
        lines = [f'      "{name}": {json.dumps(points, allow_nan=False)}'
                 for name, points in targets.items()]
        groups.append('    "' + site + '": {\n' + ',\n'.join(lines) + '\n    }')
    text = rows + ',\n  "samples": {\n' + ',\n'.join(groups) + '\n  }\n}\n'
    assert json.loads(text) == json.loads(json.dumps(data))
    Path(__file__).with_suffix('.json').write_text(text, encoding='utf-8')
