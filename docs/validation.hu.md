# Az ÉgboltKémlelő ellenőrzése

[English](validation.md) · [Projektleírás](../README.hu.md)

**A számítási próba megfelelt.** Mind a 432 irányeltérés a mérés előtt rögzített határon belül maradt. **A kezdők próbája és az anyanyelvi ellenőrzés még hátravan.** A számítás eredményéből nem derül ki, hogy a használók megértik-e az ajánlást.

## Mit és hogyan mértünk?

Hat helyen ugyanazt a kilenc égitestet vizsgáltuk nyolc időpontban. A Nap, a Hold, a Merkúr, a Vénusz, a Mars, a Jupiter és a Szaturnusz mellett a Sarkcsillag és a Dél Keresztjéhez tartozó Acrux is szerepelt. Minden helyen azonos, nulla méteres megfigyelői magasságot használtunk, hogy a két számítás összehasonlítható legyen.

A 2026-os időpontpárok világidőben (UTC) január 1. 18:00–20:00, március 29. 00:30–02:30, június 21. 11:00–13:00 és október 25. 00:30–02:30. Minden párnál az első és az utolsó időpontot ellenőriztük. A 216 kétórás útvonal köztes pontjait nem hasonlítottuk független adatokhoz.

A [teszt](../tests/reference.cjs) a beépített Astronomy Engine segítségével a [térkép tényleges függvényeit](../sky-map.js) futtatja. A magassági szögből és az északtól kelet felé mért irányszögből meghatározza a két égbolti irány közti szöget. Így például a 359,9° és 0,1° közötti kis eltérést is helyesen méri. A kerekítés előtti értékeket ellenőrzi.

- **Fénytörés nélkül legfeljebb 0,02°** az elfogadott eltérés. Ez mind a 432 pontra érvényes, a látóhatár alattiakra is.
- **Fénytöréssel legfeljebb 0,05°** az elfogadott eltérés. A referencia alapján a látóhatáron vagy fölötte lévő 224 pontot vizsgáltuk. A térkép alapértelmezett korrekcióját a Skyfield 10 °C és 1010 hPa melletti becslésével vetettük össze. A két módszer a látóhatár közelében különbözhet.

Mindkét határ kisebb a térképen kijelzett 0,1°-os lépésköznél. A próba a két modell egyezését méri. Helyi légköri viszonyokat, hegyeket, épületeket, felhőzetet és az emberi észlelés pontosságát nem mér.

### Első mérés

| Helyszín | Fénytörés nélkül, 72 pontból a legnagyobb eltérés | Látóhatáron vagy fölötte | Fénytöréssel a legnagyobb eltérés |
|---|---:|---:|---:|
| Budapest | 0,006106° | 38 | 0,006184° |
| New York | 0,006106° | 37 | 0,006165° |
| Katmandu | 0,006052° | 40 | 0,005997° |
| Sydney | 0,005987° | 35 | 0,006079° |
| Quito | 0,006119° | 35 | 0,006208° |
| Tromsø | 0,006080° | 39 | 0,006014° |

Az átlagos eltérés fénytörés nélkül 0,002010°, fénytöréssel 0,002075° volt. A két legnagyobb eltérést Quitóban kaptuk, az Acruxnál október 25-én 02:30-kor, illetve a Sarkcsillagnál január 1-jén 20:00-kor (UTC).

## A próba megismétlése

A projekt gyökeréből futtasd a `node tests/reference.cjs` parancsot. A [mentett referenciaállomány](../tests/reference.json) miatt ehhez nem kell hálózat vagy Python. A teszt hibával áll le, ha hiányzik egy minta, eltér egy útvonal végpontja vagy bármelyik érték túllépi a határt.

A [független generátor](../tests/reference.py) a [Skyfield](https://rhodesmill.org/skyfield/positions.html) 1.55 beépített időadataival számol. A Naprendszerhez a [JPL DE421](https://rhodesmill.org/skyfield/planets.html) adatait a [skyfield-data](https://pypi.org/project/skyfield-data/7.0.0/) 7.0.0 csomagból olvassa. A Jupiter és a Szaturnusz esetében a bolygó és holdjai közös tömegközéppontját használja. A csillagokhoz a [PyEphem Hipparcos-adatainak](https://github.com/brandon-rhodes/pyephem/blob/6be1e55540fd32aaeff272733190128155e8a35c/ephem/stars.py) két sorából vett helyzetet és sajátmozgást használja. A térkép ezzel szemben a saját HYG-katalógusából olvas. A csillagadatok eredete részben közös lehet, a két számítás egymástól független.

Új referenciasor készítéséhez Python 3.12-vel, a projekt Git-mappáján belül elkülönítve futtasd az alábbiakat. A generátor felülírja a `tests/reference.json` fájlt. A jelenlegi értékek két egymást követő futtatáskor bájtra megegyeztek.

```sh
python3 -m venv .git/reference-env
.git/reference-env/bin/python -m pip install skyfield==1.55 skyfield-data==7.0.0 jplephem==2.24 numpy==2.6.0
.git/reference-env/bin/python tests/reference.py
node tests/reference.cjs
git diff -- tests/reference.json
```
