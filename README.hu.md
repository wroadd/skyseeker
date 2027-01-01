# ÉgboltKémlelő · SkySeeker

[Az égbolt megnyitása](https://wroadd.github.io/skyseeker/) · [English guide](README.md) · [Hétlépéses fejlesztési terv](docs/roadmap.hu.md)

**Mit láthatok ma este, mikor menjek ki, és merre nézzek?** Válaszd ki a helyszínt, majd olvasd el az adatlapok első mondatát. Ha egy kifejezés új neked, kattints az aláhúzott szóra. A részletes adatok alatt az eredeti forrásokat és a számítások leírását is megtalálod.

Az oldal magyarul, angolul és németül használható. Ha nincs megadott helyszín, Budapestről indul. **Minden időpont budapesti idő szerint jelenik meg**, külföldi helyszín választásakor is.

[![Fogyó holdsarló a nyitóképen, alatta a nyolc holdfázis és az esti megfigyelési tanácsok](docs/screenshot.png)](https://wroadd.github.io/skyseeker/)

## Mit láthatok a következő 24 órában?

**[Nemzetközi Űrállomás](https://wroadd.github.io/skyseeker/#card-iss)** — Keress egy gyorsan mozgó, egyenletes fényű pontot. Minden ígéretes áthaladásnál külön látod, mettől meddig és merre keresd, mikor jár a legmagasabban, és ha van előrejelzés, mennyi felhő várható. A tíznapos táblázatot külön nyithatod meg. Az oldal azt is jelzi, ha friss pályaadat híján nem tud becslést adni.

![Két példa Tokióból 2027. január 1-jén, budapesti idő szerint](docs/station-hu.png)

**[Sarki fény és űridőjárás](https://wroadd.github.io/skyseeker/#card-aurora)** — Az első mondatból kiderül, hogy a következő 24 órában érdemes-e sarki fényt keresned a kiválasztott helyről. Az alatta látható rövid távú térképi érték egyetlen időpontra és a fejed feletti égboltra vonatkozik. Ha ez az érték nulla, később vagy a látóhatár közelében még lehet sarki fény.

Mindkét előrejelzés az aktuális időpontból indul akkor is, ha a holdnaptárban másik napot választasz.

## Három rövid megfigyelési feladat

**Mi változik a Holdon?** Nyisd meg a [holdfázisok modelljét](docs/moon-lesson.png) a főképen lévő könyv ikonjával. Állítsd be az első és az utolsó negyedet. Mindkétszer a korong felét látod világosnak. Melyiknél lesz nagyobb a fényes rész másnap? A pályaábrán figyeld meg a Nap irányát, majd ellenőrizd a válaszod.

**Mennyit mozdul egy bolygó?** A [térképen](docs/sky-map.png) válassz egy látóhatár fölötti bolygót. Jegyezd fel az irányát és magasságát, majd tippeld meg, merre lesz két óra múlva. A „Mutasd a következő két óra útját” kapcsoló kirajzolja az útvonalát. A türkiz kör a végpont, az arany szaggatott vonal a kiinduló irány. A térkép pereme a horizont, középen a zenit van.

**Miért jó irányjelző a Sarkcsillag?** Budapesti helyszínnel válaszd ki a Sarkcsillagot, és indítsd el a lejátszást. Hasonlítsd össze az elmozdulását egy másik fényes csillagéval. A Sarkcsillag az északi égi pólus közelében van, ezért látszik szinte mozdulatlannak.

## Dátum és idő

- A nyilak egy napot lépnek. A dátumra kattintva közvetlenül választhatsz napot. A holdkorong mindkét esetben a budapesti idő szerinti déli állapotot mutatja. A **Most** visszaállítja a jelenlegi időpontot.
- A négy főfázis egyikére kattintva annak pontos időpontjára ugorhatsz. A sarló és a domború Hold többnapos szakaszából egy-egy példa látható. A megnyitott nap saját köztes fázisa megmarad összehasonlításhoz.
- A térkép és a bolygók táblázata ugyanazt az időpontot mutatja, fél órával a polgári szürkület vége után. Ha nincs ilyen esemény, a kiinduló időpont 21 óra. Az időcsúszka déltől a következő délig tart, óraátállításkor 23 vagy 25 órát fog át.
- Az eseménynaptár az aktuális hónaptól indul. Az éjszakai átlagos felhőzetet a mai éjszakánál láthatod, ha az előrejelzés elérhető.

## Hogyan születik a becslés?

| Kérdés | Számítás | Forrás és részletek |
| --- | --- | --- |
| Mikor lesz elég sötét? | A csillagászati éjszaka akkor kezdődik, amikor a Nap 18 fokkal a látóhatár alá kerül. Az oldal megkeresi a leghosszabb, legalább húszperces időszakot, amikor a Hold is a látóhatár alatt van. | [Az amerikai haditengerészeti obszervatórium magyarázata](https://aa.usno.navy.mil/faq/RST_defs) · [Felhőzeti adatok](https://open-meteo.com/en/docs) |
| Mikor láthatom az űrállomást? | Legalább 15 másodpercen át egyszerre három feltételnek kell teljesülnie. Az űrállomást éri napfény, legalább 10 fokkal a látóhatár fölött jár, a Nap pedig több mint 6 fokkal alatta van. A felhőzet az áthaladás legmagasabb pontjának órájára vonatkozik. | [A NASA megfigyelési útmutatója](https://www.nasa.gov/spot-the-station/) · [Pályaadatok](https://celestrak.org/NORAD/documentation/gp-data-formats.php) · [A számítás kódja](station.js) |
| Láthatok sarki fényt? | A Kp-index a Föld mágneses terének zavarát jelzi 0 és 9 között. Az oldal a háromórás előrejelzésekből azokat veszi figyelembe, amelyek során a Nap legalább 6 fokkal a látóhatár alá kerül. Ha hiányzik egy időszak, a teljes napra nem ad becslést. | [A NOAA megfigyelési útmutatója](https://www.swpc.noaa.gov/content/tips-viewing-aurora) · [Az OVATION rövid távú térképe](https://www.swpc.noaa.gov/products/aurora-30-minute-forecast) · [A számítás kódja](aurora.js) |

A sarki fény övezetének Egyenlítő felőli határa közelítőleg **66° − 2° × Kp** mágneses szélességnél húzódik. A program [a Föld mágneses tengelyéhez](https://www.ncei.noaa.gov/products/wandering-geomagnetic-poles) viszonyítja a helyszínt. A távolból is észrevehető fény miatt további 5 fokot enged meg. Ez a ráhagyás az oldal saját becslése. A felhőzetet és a fényszennyezést a sarki fény számítása nem veszi figyelembe.

Az űrállomás helyét az áthaladás közelében öt másodpercenként számítjuk ki. A Föld árnyékát hengerrel közelítjük. A program a 72 óránál régebbi és a hat óránál távolabbi jövőre vonatkozó pályaadatot elveti. Pályamódosítások után a későbbi áthaladások ideje változhat. Indulás előtt érdemes újra megnézni.

## Mit találsz még az oldalon?

- Az égbolttérképen 1637 csillag katalógusa, hat kapcsolható csillagalakzat, a Nap, a Hold és öt bolygó segíti a tájékozódást.
- A naptárból megtudhatod, mikor lesz a következő tizenkét holdtölte, honnan erednek a holdnevek, és milyen égi események közelednek.
- A Tudástár 50 fogalmában ékezet nélkül is kereshetsz.
- A fejlécben nyelvet és megfigyelési helyet választhatsz. A böngésző megjegyzi a választást. Az időjárás és a helykeresés külső szolgáltatói megkaphatják a lekérdezéshez szükséges koordinátákat.

## Adatforrások és képek

A részletes [forrástáblázat az angol leírásban](README.md#data-sources--policies) található. A Hold felszínét a [NASA CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/) térképe adja. A [HYG csillagkatalógus kivonata](vendor/sky-stars-LICENSE.txt) külön, CC BY-SA 4.0 licencű adatfájl. A [nyitókép tájképe](docs/latvanyterv.md) illusztráció. Az égitestek valódi irányát az égbolttérképen keresd.

## Futtatás helyben

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Nyisd meg [a helyi oldalt](http://127.0.0.1:4173/). A Hold részletes felszínéhez webkiszolgáló szükséges. A számításokhoz, a tanulófeladathoz és a csillagtérképhez minden állomány helyben elérhető. Az időjárás, az űrállomás pályája, a sarki fény, a helykereső és a földrajzi térkép külső szolgáltatásoktól függ.

A futó kiszolgáló mellett a következő próbákat indíthatod el. A böngészős tesztekhez a Python Playwright csomagja és Chrome szükséges. Playwright Chromium esetén állítsd be a `SKY_BROWSER=chromium` változót.

```bash
node tests/astronomy.cjs
node tests/aurora.cjs
python3 tests/explorer.py
python3 tests/station.py
```

A [fejlesztői leírás](README.md#checks) tartalmazza a számítások ellenőrzését, az eseménynaptár frissítését, a fordítások bővítését és a GitHub Pages beállítását.

## A szemléltetés határai

Az égbolttérképen a jelölők mérete szemléltető jellegű. A holdkorong a számított megvilágítást mutatja, a sötét oldalt a bemutató kedvéért világosabbá tettük. Az ábra nem követi a Hold látszólagos billegését, a kráterek árnyékait vagy a látóhatár szerinti elfordulást. A légköri viszonyok és a helyi takarás befolyásolják a tényleges láthatóságot.

## Licenc

[MIT](./LICENSE) — Copyright (c) 2026 Peter Zsak. Harmadik felek licencei a `vendor/` alatt.
