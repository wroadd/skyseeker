# ÉgboltKémlelő – hétlépéses fejlesztési terv

[Magyar projektleírás](../README.hu.md) · [English version](roadmap.md)

A cél, hogy egy kezdő bárhol el tudja dönteni, mikor érdemes kimennie, merre nézzen és mit keressen. A lépések fontossági sorrendben következnek. Az átvételi feltételek javasolt célértékek. Minden új funkciót kezdettől mindhárom nyelven, telefonon és billentyűzettel is próbáljunk ki.

## 1. Mit nézzek meg ma este?

A Nap, a Hold, a bolygók és az éjszakai égbolt összefoglalóiból álljon össze egy rövid megfigyelési terv. Emelje ki a legjobb alkalmat, az időt és az égtájat. Egy érintéssel nyíljon meg a [térkép](sky-map.png) a megfelelő égitesttel és időponttal. A sarki fény és a Nemzetközi Űrállomás következő 24 óráját külön jelezze, másik dátum kiválasztásakor is.

**Átvétel.** Derült, borult, világos és hiányos előrejelzésű estére is készüljön próba. Mindegyikben derüljön ki, mit érdemes tenni, és mi szól az ajánlás mellett vagy ellen.

## 2. Miért ezt ajánlja az oldal?

Az ajánlásból egy lépésben lehessen eljutni a magyarázathoz. Egy bolygónál például mutassuk meg, mikor lesz elég sötét, és addigra milyen magasan jár. A részletes nézet kapcsolja össze a számítás módját, a mértékegységeket, a forrásokat és a Tudástárat.

**Átvétel.** Nyelvenként egy anyanyelvi olvasó ellenőrizze, hogy az összes ajánlás érthető a rövidítések ismerete nélkül. Minden számszerű állításhoz legyen elérhető a forrás vagy a számítás leírása.

## 3. Mennyi az idő a megfigyelés helyén?

A rögzített budapesti időről térjünk át a helyszín időzónájára. A nyelvet és az időzónát külön lehessen kiválasztani. Éjfél után a dátum is szerepeljen az időpont mellett.

**Átvétel.** Budapest, New York, Katmandu és Sydney esetén ugyanazt a helyi időpontot mutassa a naptár, a térkép és az ajánlás. Próbáljuk ki mindkét óraátállítást, a tört órás időeltolódást és a készülékétől eltérő időzónát.

## 4. Mit látok a másik féltekéről?

A [holdleckét](moon-lesson.png) és a térkép kétórás útvonalát használjuk összehasonlító feladatokhoz. Ugyanabban a pillanatban figyeljük meg a Holdat két helyről. Északon a Sarkcsillag, délen a Dél Keresztje segítse a tájékozódást.

**Átvétel.** Készüljön három kipróbálható feladat a két félteke, az Egyenlítő és a sarkvidék példáival. Mindegyikhez tartozzon előzetes kérdés, ellenőrizhető eredmény és magyarázat. A feladat ajánljon másik időpontot vagy célpontot, ha az égitest a látóhatár alatt van.

## 5. Mennyire frissek az adatok?

A felhőzethez, a sarki fényhez és az űrállomás pályájához külön rögzítsük, meddig használható az adat. A forrás mellett jelenjen meg a frissítés ideje és az előrejelzés érvényessége. A hiányzó adatra ne adjunk nulla százalékos esélyt.

**Átvétel.** Mindhárom adatforrást próbáljuk ki friss, lejárt, hibás és hiányzó adattal. Mind a 12 esetben maradjon használható a helyi csillagtérkép és a holdlecke. Elavult adatból ne szülessen aktuális ajánlás.

## 6. Hogyan használható a szabadban és képernyőolvasóval?

A térkép mellett legyen szöveges útmutató az égitest irányáról, magasságáról és mozgásáról. A holdlecke ábráihoz tartozzon azonos tartalmú leírás. A fontos állapotokat szöveg is jelezze.

**Átvétel.** A helyválasztás, az ajánlás megnyitása, az égitest követése és a holdlecke legyen végigjárható érintéssel, billentyűzettel és képernyőolvasóval. Ellenőrizzük 320 képpont szélességnél és 200%-os nagyítás mellett is, hogy minden kezelőszerv elérhető.

## 7. Honnan tudjuk, hogy bevált?

Bővítsük a [számítási](../tests/astronomy.cjs) és [böngészős próbákat](../tests/explorer.py) független referenciaadatokkal és kezdők bevonásával végzett feladatokkal. Kiadásonként rögzítsük az eltéréseket és a félreértett szövegeket.

**Átvétel.** Hat helyszínen, helyszínenként legalább négy időpontban ellenőrizzük az égitestek helyzetét. Minden eltérés maradjon az előre rögzített tűréshatáron belül. Nyelvenként öt kezdőből legalább négy 30 másodpercen belül, segítség nélkül mondja meg, mit, mikor és merre keressen.
