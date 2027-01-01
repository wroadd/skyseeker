# SkySeeker – a seven-step roadmap

[Project overview](../README.md) · [Magyar változat](roadmap.hu.md)

A first-time observer anywhere in the world should be able to decide when to go outside, which way to face and what to look for. The steps are in priority order. The acceptance criteria are proposed targets. Test each feature in all three languages, on a phone and with a keyboard from the start.

## 1. What should I look for tonight?

Combine the Sun, Moon, planet and night-sky summaries into a short observing plan. Highlight the best opportunity, time and direction. One tap should open the [sky chart](sky-map.png) with the right object and time selected. Keep the next 24 hours of aurora and International Space Station guidance separate, even when browsing another date.

**Acceptance criteria.** Test a clear evening, an overcast evening, a bright evening and an incomplete forecast. Each case should explain what to do and which conditions favour or rule out an observation.

## 2. Why this recommendation?

Let readers open an explanation in one step. For a planet, show when the sky gets dark enough and how high the planet will be by then. Connect the calculation method, units, sources and glossary entries in the detailed view.

**Acceptance criteria.** Have a native speaker of each language confirm that every recommendation makes sense without knowing any abbreviations. Each numerical claim should link to its source or explain how it was calculated.

## 3. What time is it at the observing site?

Use the observing site’s time zone in place of fixed Budapest time. Let users choose the language and time zone independently. Include the date alongside times after midnight.

**Acceptance criteria.** The calendar, chart and recommendation should agree on local times in Budapest, New York, Kathmandu and Sydney. Test both daylight saving transitions, a fractional-hour offset and a device set to a different time zone.

## 4. What changes across hemispheres?

Turn the [Moon lesson](moon-lesson.png) and the two-hour chart track into comparison exercises. Observe the Moon at the same instant from two places. Use Polaris in the north and the Southern Cross in the south to practise finding directions.

**Acceptance criteria.** Provide three exercises covering the two hemispheres, the equator and the polar regions. Each should include a prediction, a result learners can check and an explanation. Suggest another time or target if an object is below the horizon.

## 5. How recent are the data?

Set separate freshness limits for cloud forecasts, aurora data and the space station’s orbital data. Show the update time and forecast coverage alongside the source. Never convert missing data into a zero per cent chance.

**Acceptance criteria.** Test fresh, stale, malformed and missing data for each source. The local chart and Moon lesson must work in all 12 cases. Stale data must never generate a current recommendation.

## 6. Can I use it outdoors and with a screen reader?

Offer a text guide to the selected object’s direction, altitude and motion alongside the chart. Give each Moon lesson diagram an equivalent description. Express important states in words as well as visually.

**Acceptance criteria.** Users can choose a location, open a recommendation, track an object and complete the Moon lesson by touch, keyboard and screen reader. Verify that every control remains reachable at a viewport width of 320 pixels and at 200% zoom.

## 7. How do we know it works?

Extend the [numerical checks](../tests/astronomy.cjs) and [browser tests](../tests/explorer.py) with independent reference data and tasks for first-time observers. Record discrepancies and misunderstood wording for each release.

**Acceptance criteria.** Check object positions at six locations and at least four times per location. Each result must fall within a tolerance set before the test. In each language, at least four of five beginners should be able to say what to look for, when and in which direction within 30 seconds, without help.
