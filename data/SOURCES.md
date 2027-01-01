# Sources and credits: where the numbers come from

## Stones: place and outline
- **Anthony Johnson, "Stone Plan"**, Wikimedia Commons, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The outlines in `core/survey-data.mjs` are traced from it.
  https://commons.wikimedia.org/wiki/File:Stone_Plan.jpg → `sources/johnson-stone-plan.jpg`
- **W. M. F. Petrie, 1880, Plate I**, British Library scan, public domain. Used only as an independent check.
  https://commons.wikimedia.org/wiki/File:47_of_%27Stonehenge-_plans,_descriptions_and_theories%27_(11135894643).jpg → `sources/petrie-1880-plate-1.jpg`
- **OpenStreetMap** outlines, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), Open Database License (ODbL). Used for true north, scale, the Station Stones and the Heel Stone's direction.

How well they agree: Johnson and Petrie 0.12 m on each axis (16 stones). Johnson and the aerial outlines 0.22 m, turned by 0.2°, scale 1.008.

## Stones: height and thickness
- **Cleal, Walker & Montague 1995**, *Stonehenge in its Landscape*, Appendix 5: heights.
- **Abbott & Anderson-Whymark 2012**, English Heritage report 32-2012: laser-scan weights (density 2.4 t/m³).

Both were read **second-hand**, as quoted on https://www.stonesofstonehenge.org.uk

## Station Stones
- **91 and 93**: OpenStreetMap outlines (error about 0.5 m; 91 has fallen, so about 1 m).
- **94**: GPS of its marker, from T. Daw, who finds it agrees with the hole dug in 1978. https://www.sarsen.org/2016/05/position-of-station-stone-94.html
- **92**: where the directions 93→92 = 140° and 92→91 = 50° cross (Ruggles 1997, Table 7). Sure to about 1 m.
- Best-fit rectangle 49.8°/229.8° ± 0.2° (Ranieri 2003) and the horizon: Ruggles & Chadburn, *Stonehenge: Sighting the Sun*, technical data. https://web.cultural-astronomy.com/ssts-technical-data
- Until 28 December 2026 the model had 92 and 94 at the corners of a tidy rectangle. That was an assumption. Tests 1 to 3 did not use these stones.

## What stood where
- **Darvill 2022**, "Keeping time at Stonehenge", *Antiquity*, CC BY. Uprights standing, fallen and missing; standard width 1.9 m;
  Stone 11; the level lintel ring; the entrance gap; the idea of a 30-day count.
  https://www.cambridge.org/core/journals/antiquity/article/keeping-time-at-stonehenge/792A5E8E091C8B7CB9C26B4A35A6B399
- It cites **Banton et al. 2014** for the parch marks of 2013 that show missing sockets.

## Ground
- **AWS Terrain Tiles** (terrarium, zoom 15). The ground falls about 0.35 m across the ring, towards the east-north-east.
  Check: the stone heights on their own ask for a fall of 0.28 m, towards the south-east.

## Sky
- Moon: main terms from **Meeus**, *Astronomical Algorithms*, checked against his example 47.a.
  Compared with **NASA/JPL Horizons** (DE441) for 2501 to 2481 BC, every 5 days: north–south position within 0.2° in 95 % of cases, 0.28° at worst.
  https://ssd.jpl.nasa.gov/horizons/
- Tilt of the Earth 23.98° and the Moon's inclination 5.15°: chosen at the start of the project; in the NASA data above the Sun reaches 23.97°. Limits ±29.13° and ±18.83°.
- Axis 49.8°: from the film's notes (Ruggles & Chadburn).
- **Ruggles 1997**, "Astronomy and Stonehenge", *Proceedings of the British Academy* 92. Read as a warning: he doubts claims of
  precise observing at Stonehenge. https://www.thebritishacademy.ac.uk/documents/3920/92p203.pdf

## Stars and constellations
- **Yale Bright Star Catalogue**, 5th edition (Hoffleit & Warren 1991): place, brightness, colour and own motion of the 8,404 stars to magnitude 6.5.
  http://tdc-www.harvard.edu/catalogs/bsc5.html → `sources/bsc5.dat.gz`
- **d3-celestial** (Olaf Frohn, BSD 3-Clause): the lines and names of the constellations. These are the figures of today's star maps. Nobody knows which figures the builders saw.
  https://github.com/ofrohn/d3-celestial → `sources/d3-celestial-lines.json`, `sources/d3-celestial-names.json`
- From 2000 back to 2500 BC: each star is moved along its own motion (Arcturus by 2.8°), then the sky is turned for the drift of the Earth's axis (Lieske 1977) and the small tilt of its orbit (Capitaine, Wallace & Chapront 2003).
  Check: the long-term formula of Vondrák, Capitaine & Wallace (2011) gives the same places to 0.03°. Thuban stood 1.7° from the pole.
- The glow of the Milky Way lies on its true plane, but its patches are made up.

## Light and shadow (test 5)
- **Meaden 2017**, "Stonehenge and Avebury: Megalithic shadow casting at the solstices at sunrise", *Journal of Lithic Studies* 4(4), 39-66.
  The Heel Stone's shadow on the Altar Stone in midsummer week, from photographs. https://journals.ed.ac.uk/lithicstudies/article/download/1920/2558
- **Magli & Belmonte 2023**, "Archaeoastronomy and the alleged Stonehenge calendar", *Antiquity*. Read as a warning. https://arxiv.org/pdf/2211.07981
- Dates in the viewer: the day of today's calendar on which the Sun stands at the same place in its yearly path.

## The 21sts and the midday shadow (test 6)
- **CMG Lee 2025**, picture "Stonehenge sunrise sunset azimuth", Wikimedia Commons, CC BY-SA 4.0: directions of sunrise and sunset on the 21st of each month in 2025.
  Only its numbers and description were used. https://en.wikipedia.org/wiki/File:Stonehenge_sunrise_sunset_azimuth.svg
- Reading error of a shadow's edge, 0.08°: assumed, the same value as in test 1. Not measured on site.

## What I could not get
- A paper on shadows and solstices in the *Journal of Skyscape Archaeology* (behind a paywall).
- The Historic England report page (refused), the Archaeology Data Service (behind a robot check), and the Environment Agency's
  1 m ground scan (server too busy). I did not work around these. The ground scan would give a better slope.

## The three labels
- **measured**: stands in place today; outline from the plan, height or thickness published.
- **reconstructed**: the stone or its socket survives, but its place, height or size is worked out from its neighbours.
- **guessed**: nothing is left to measure; it is there because the pattern asks for it.

Each stone's own note is in `core/survey-data.mjs`, and in the viewer when you click it.
