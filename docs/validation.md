# Checking SkySeeker

[Magyarul](validation.hu.md) · [Project overview](../README.md)

**Numerical checks passed.** All 432 directions were within the limits chosen before the comparison. **Native-speaker review and beginner sessions are pending.** Numerical agreement alone cannot establish whether observers understand the recommendation.

## What we measured

We tested nine objects at eight instants in each of six locations. The sample includes the Sun, the Moon, Mercury, Venus, Mars, Jupiter, Saturn, Polaris and Acrux in the Southern Cross. Both calculations used an observer at zero metres elevation in every location for consistency.

The 2026 pairs in UTC were 1 January 18:00–20:00, 29 March 00:30–02:30, 21 June 11:00–13:00 and 25 October 00:30–02:30. Both ends of the 216 two-hour tracks were checked. Intermediate points were outside this independent comparison.

The [test](../tests/reference.cjs) runs the bundled Astronomy Engine through the [actual sky map functions](../sky-map.js). It compares unrounded directions using the angle between two points on the celestial sphere, calculated from altitude and azimuth measured eastwards from north. This treats 359.9° and 0.1° as neighbouring bearings and handles positions near the zenith.

- **Limit without atmospheric refraction — 0.02°.** This applies to all 432 positions, including those below the horizon.
- **Limit with atmospheric refraction — 0.05°.** This applies to the 224 positions on or above the horizon according to the independent reference. The map’s default correction is compared with Skyfield’s estimate at 10 °C and 1010 hPa. The models can differ close to the horizon.

Both limits are smaller than the chart’s 0.1° display increment. This comparison checks agreement between models. It cannot account for local atmospheric conditions, terrain, buildings, clouds or human observation error.

### Baseline results

| Location | Maximum error without refraction, 72 positions | On or above horizon | Maximum error with refraction |
|---|---:|---:|---:|
| Budapest | 0.006106° | 38 | 0.006184° |
| New York | 0.006106° | 37 | 0.006165° |
| Kathmandu | 0.006052° | 40 | 0.005997° |
| Sydney | 0.005987° | 35 | 0.006079° |
| Quito | 0.006119° | 35 | 0.006208° |
| Tromsø | 0.006080° | 39 | 0.006014° |

Mean errors were 0.002010° without refraction and 0.002075° with refraction. Both largest errors occurred in Quito, for Acrux at 02:30 UTC on 25 October and Polaris at 20:00 UTC on 1 January respectively.

## Reproducing the comparison

Run `node tests/reference.cjs` from the project root. The [saved reference](../tests/reference.json) makes this check independent of Python and network access. The command fails if a sample is missing, a path endpoint differs from the chart position or any error exceeds its limit.

The [independent generator](../tests/reference.py) uses [Skyfield](https://rhodesmill.org/skyfield/positions.html) 1.55 with its built-in time tables. It loads the [JPL DE421 ephemeris](https://rhodesmill.org/skyfield/planets.html) from [skyfield-data](https://pypi.org/project/skyfield-data/7.0.0/) 7.0.0. Jupiter and Saturn use their planetary system barycentres. Two entries from [PyEphem’s Hipparcos data](https://github.com/brandon-rhodes/pyephem/blob/6be1e55540fd32aaeff272733190128155e8a35c/ephem/stars.py) provide stellar positions and proper motions. The map reads its own HYG catalogue. The two star catalogues may share some underlying measurements, but the computations are independent.

To regenerate the reference, use Python 3.12 in a separate environment inside a Git checkout. This overwrites `tests/reference.json`. Two consecutive generations produced identical files.

```sh
python3 -m venv .git/reference-env
.git/reference-env/bin/python -m pip install skyfield==1.55 skyfield-data==7.0.0 jplephem==2.24 numpy==2.6.0
.git/reference-env/bin/python tests/reference.py
node tests/reference.cjs
git diff -- tests/reference.json
```
