#!/usr/bin/env python3
"""Rebuild vendor/places.json with Python 3 and the standard library.

Source: GeoNames, https://download.geonames.org/export/dump/
Files: cities5000.zip (world), HU.zip (additional Hungarian settlements),
admin1CodesASCII.txt (first-level administrative divisions).
Data licence: Creative Commons Attribution 4.0 International (CC BY 4.0)
https://creativecommons.org/licenses/by/4.0/

This extract filters populated places, rounds coordinates to four decimals,
orders by population, and encodes time zones in a shared table. Each row is
[name, country code, latitude, longitude, DEM metres or null, zone index or -1].
The optional seventh field is the region name for ambiguous places, or null.
The optional eighth field is the population for places with 20,000+ residents.
The date is the most recent place archive date, not the user's local date.
"""

import io
import json
import re
import ssl
import unicodedata
import zipfile
from collections import Counter
from datetime import date
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from pathlib import Path
from urllib.request import urlopen


SOURCE = "https://download.geonames.org/export/dump/"
OUTPUT = Path(__file__).resolve().parents[1] / "vendor" / "places.json"
# Omit subdivisions, historical/abandoned settlements and collections of places.
FEATURES = {"PPL", "PPLC", "PPLG", "PPLA", "PPLA2", "PPLA3", "PPLA4", "PPLA5"}
PRECISION = Decimal("0.0001")
CITY_POPULATION = 20_000


def coordinate(text, limit):
    value = Decimal(text)
    if not value.is_finite() or abs(value) > limit:
        raise ValueError("Invalid coordinate")
    return float(value.quantize(PRECISION, rounding=ROUND_HALF_UP))


def read_places(stream, places):
    # Columns are documented in https://download.geonames.org/export/dump/readme.txt
    for line in stream:
        fields = line.rstrip("\r\n").split("\t")
        if len(fields) != 19:
            raise ValueError("Unexpected GeoNames record format")
        if fields[6] != "P" or fields[7] not in FEATURES:
            continue
        name, country = fields[1].strip(), fields[8]
        if not name or not re.fullmatch("[A-Z]{2}", country):
            continue
        try:
            lat, lon = coordinate(fields[4], 90), coordinate(fields[5], 180)
        except (InvalidOperation, ValueError):
            continue
        # A missing population does not imply an abandoned settlement.
        population = int(fields[14] or 0)
        dem = int(fields[16]) if fields[16] else None
        if dem is not None and not -500 <= dem <= 9000:
            dem = None
        # Both exports include the larger Hungarian towns. Keep one per GeoName ID.
        places[int(fields[0])] = (population, name, country, lat, lon, dem, fields[17], fields[10])


def download(stem, places, context):
    with urlopen(SOURCE + stem + ".zip", timeout=60, context=context) as response:
        archive = io.BytesIO(response.read())
    with zipfile.ZipFile(archive) as source:
        entry = source.getinfo(stem + ".txt")
        with source.open(entry) as raw, io.TextIOWrapper(raw, encoding="utf-8") as text:
            read_places(text, places)
        return date(*entry.date_time[:3])


def download_regions(context):
    regions = {}
    with urlopen(SOURCE + "admin1CodesASCII.txt", timeout=60, context=context) as response:
        for line in io.TextIOWrapper(response, encoding="utf-8"):
            code, name, _, _ = line.rstrip("\r\n").split("\t")
            if not name or code in regions:
                raise ValueError(f"Invalid GeoNames region: {code}")
            if code.startswith("HU."):
                name = name.removesuffix(" County")
                name = {"Bekes": "Békés", "Csongrád": "Csongrád-Csanád"}.get(name, name)
            regions[code] = name
    if not regions:
        raise ValueError("Empty GeoNames administrative divisions")
    return regions


def fold(name):
    # Match the browser's accent-insensitive search in place-sources.js.
    letters = unicodedata.normalize("NFD", name.lower())
    plain = "".join(c for c in letters if not unicodedata.category(c).startswith("M"))
    return plain.translate(str.maketrans({"ø": "o", "ł": "l", "ß": "ss", "đ": "d"})).strip()


def main():
    context = ssl.create_default_context()
    # Some macOS Python installations lack a default CA bundle.
    if not context.get_ca_certs() and Path("/etc/ssl/cert.pem").is_file():
        context.load_verify_locations("/etc/ssl/cert.pem")

    places = {}
    dates = [download(stem, places, context) for stem in ("cities5000", "HU")]
    regions = download_regions(context)
    labels = {key: (row[2], fold(row[1])) for key, row in places.items()}
    counts = Counter(labels.values())
    zones = sorted({row[6] for row in places.values() if row[6]})
    indices = {zone: index for index, zone in enumerate(zones)}
    # GeoName ID breaks population ties independently of source file ordering.
    ordered = sorted(places, key=lambda key: (-places[key][0], key))
    rows = []
    for key in ordered:
        population, name, country, lat, lon, dem, zone, admin1 = places[key]
        row = [name, country, lat, lon, dem, indices.get(zone, -1)]
        region = regions.get(f"{country}.{admin1}") if counts[labels[key]] > 1 else None
        if region or population >= CITY_POPULATION:
            row.append(region)
        if population >= CITY_POPULATION:
            row.append(population)
        rows.append(row)
    data = {"date": max(dates).isoformat(), "zones": zones, "places": rows}
    encoded = json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    OUTPUT.write_bytes((encoded + "\n").encode("utf-8"))
    print(f"{OUTPUT.name}: {data['date']}, {len(rows)} places, {len(zones)} time zones")


if __name__ == "__main__":
    main()
