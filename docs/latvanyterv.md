# Az ÉgboltKémlelő képi elemei

A [nyitókép](screenshot.png) három rétegből áll. A [tájkép](../assets/observatory.webp) a beépített Image Gen eszközzel készült illusztráció. A csillagok és a kupola a tájkép részei. A Hold korongját a böngésző rajzolja, a szövegek és a vezérlők HTML-elemek.

A [holdfelszín](../assets/lroc_color_2k.jpg) forrása a [NASA Scientific Visualization Studio CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/), Ernie Wright, LRO/LROC, Arizona State University. A [rajzoló](../moon.js) a gömbfelületre vetíti a térképet. Az Astronomy Engine számítja a megvilágított hányadot. A sötét oldalt a bemutató kedvéért kivilágosítjuk. A [csillagtérkép](sky-map.png) és a [holdfázislecke](moon-lesson.png) futás közben készül a kiválasztott időpontra.

### A terv és a megvalósítás

Az 1536 × 1024 képpontos tervet azonos méretű böngészőképpel vetettük össze. A fejléc navigációja, a cím és az adatok sorrendje, a panoráma, a Hold helye, a nyolc fázis és az esti adatok elrendezése követi a tervet. A dátumokat, a számértékeket és a megfigyelési irányt számítás adja. A főcím és az adatfeliratok a készülék betűkészletéhez igazodnak. Mobilon a fázisok két sorba rendeződnek. Az eredeti tervben szereplő mintaértékek nem csillagászati adatok.

### Képgenerálási utasítások

Az első kép az alkalmazás terve volt. Ezt használtuk vizuális referenciaként a külön háttérhez és az adatnézethez. A három utasítás az eredeti angol szöveggel olvasható.

<details>
<summary>Nyitónézet</summary>

```text
Use case: ui-mockup. Design a high-end real web astronomy observatory app, desktop 1536 by 1024 screenshot, Hungarian. Full primary screen including navigation, interactive lunar hero, lunation timeline, start of the downstream content. Unmistakable art direction. Contemporary editorial astronomy field guide, immersive cinematic finely detailed photographic panorama, elegant charcoal midnight navy and periwinkle with very restrained pale honey yellow highlights. No browser chrome.
Header slim, near-black midnight blue, inner max width 86%. Left elegant fine warm gold crescent with two four-point stars alongside wordmark ÉgboltKémlelő in white, Kémlelő pale gold. Center airy medium 15px geometric sans navigation 'Áttekintés' (gold thin underline), 'Égbolttérkép', 'Naptár', 'Tudástár'. Right aligned map pin 'Budapest' down chevron, thin divider, globe 'HU' chevron.
Full width open immersive cinematic night landscape edge to edge, no boxed hero. Lyrical deep navy indigo photographic sky with detailed stars, subtle milky way diagonal dust, dusky plum-blue into warm muted apricot glow low on horizon to right, layered distant mountain ridgelines rising on outer sides, dark evergreen silhouettes and a small distinctive silhouetted observatory dome with a hint of warm light at extreme lower right. Left is naturally dark navy and legible. On right above hills an impressive large sharply textured realistic moon at last quarter, LEFT side half illuminated bright silvery-white, right earthshine shadow still visible, faint natural glow, no orbit lines. On left column a small understated date selector with slim left and right circle arrows and calendar icon around '2027. január 1., péntek'. Then huge elegant high contrast white serif title 'Fogyó sarló', under that a legible short 2-line sans teaching sentence 'A Hold vékony sarlója hajnalban kel. Napkelte előtt keresd a keleti égbolton.' Then horizontal row of three open metrics '38,4%' '23,2 nap' '389 621 km' bold white 26px numbers and smaller light lavender gray labels below 'Megvilágítottság', 'Holdkor', 'Távolság', divided by hairlines. Warm gold text action 'Miért változik a Hold alakja?' with small outline book icon & right arrow. Sky hero merges into deep navy at bottom after about 510px.
Next a beautiful uninterrupted interactive lunar phase timeline on deep ink background, spanning content width with 8 small photographic moon disks on fine muted connected horizontal line, progressing from dark new moon through waxing to full to waning, active last one with thin gold ring, short Hungarian phase names and date below each e.g. 'Újhold' 'dec. 9.', 'Növő sarló', 'Első negyed', 'Növő hold', 'Telihold', 'Fogyó hold', 'Utolsó negyed', 'Fogyó sarló'. No card boundaries. Below a fine divider then heading in same serif smaller 'Az égbolt ma este' and right aligned gold outline button with telescope icon 'Égbolttérkép'. Show beginning of the next row with 3 understated raised navy cards with elegant line art icons and headings 'Nap', 'Hold', 'Bolygók'. Premium spacing. Static HTML + CSS feasible. All text and controls will be code-native, photo layers separate. No extra decoration, fake tags or unrelated copy.
```

</details>

<details>
<summary>A panoráma külön képfájlja</summary>

```text
Create the final stand-alone photographic background asset of this design for the website. Exact matching extra WIDE PANORAMIC 3:1 aspect ratio, landscape. Extract and reproduce only the evocative detailed panoramic night-sky landscape that appears behind the top hero text, realistically photographed long-exposure matte finish. Fill canvas edge to edge. REMOVE the big moon entirely (it is rendered separately). Remove ALL interface elements including all text, all numbers, all controls, all icons, all connecting lines and photo thumbnails, no logo, no boundaries, no bars, no framing, no type. Single seamless dark starry navy sky over layered blue mountains. Sky occupies 77% of image height. Many delicate crisp natural white tiny stars, a subtle beautiful detailed filament of Milky Way dust diagonally crossing from 35% top to 72% bottom with tasteful dim indigo and mauve accents. Natural deep dark blue indigo on left third for legibility. The right-hand horizon has a subtle warm muted peach twilight afterglow. Last quarter of image height: panoramic low undulating distant central blue mountain ridge, layered deep dark indigo slopes with pine trees in silhouette, nearly black at bottom foreground, with a gorgeous very small lower right silhouetted observatory dome with a hint of warm light through a slit and tiny windows, surrounded by conifers at 89% horizontal and 79% vertical position like original. Perfect cinematic landscape plate. No moon, no planets, no sun, no flares, no star trails.
```

</details>

<details>
<summary>Az adatok elrendezése</summary>

```text
Use case UI mockup. Create matching downstream detailed desktop app screenshot for the same site, as if scrolled down beyond the moon timeline. 1536 by 1024. No need for hero, tabs, logo or top navigation. First heading 'Az égbolt ma este' on left with gold outline 'Égbolttérkép' button on right with telescope. First row 3 equal-width elegant restrained navy cards 1px borders with golden fine line icons and white serif headings 'Nap','Hold','Bolygók' as in reference. Spacious without wasting space, aligned. Nap has data for Napkelte, Napnyugta, Nappalhossz, Polgári szürkület, Csill. szürkület vége, Aranyóra (este) in two columns with labels and values, pale gold for sun times. Hold similar has Holdkelte, Holdnyugta, Magasság, Azimut, Távolság, Megvilágítottság, Libráció, Fényesség. Bolygók shows list of 5 planets with little fine icons, each with a rise/set time, magnitude and direction. Include small notes at bottom of each. Below two wider panels 'Éjszakai megfigyelés' with darkest hours and cloud data and 'Sarki fény' with Kp scale, color bar. Bottom glimpse of wider 'ISS' timetable with line drawing. Same card family can then apply to future calendar timeline/table further down. Simple, uncluttered, structured, legible and elegant, match design exactly. All text UI code native. No unrelated data, no additional decorative photos or effects.
```

</details>
