# Stonehenge Explorer

Walk around Stonehenge as it may have looked when it was new, move the Sun and the Moon of 2500 BC, and see which ideas about its purpose hold up.

![Sunrise at the autumn equinox](analysis/figures/light-best.jpg)

Six ideas were tested. The rules for each test were written down first, and each idea was tried against chance: turned rings, moved stones, other numbers of stones.

**The answers:**
1. Built to measure the Moon's height in the south? Not supported. [Report](analysis/REPORT.md)
2. A fixed scale for where the Moon rises and sets? It would work, slowly, but nothing shows it was built for that. By the strict rules: not supported. [Report](analysis/REPORT-2.md)
3. Do the stones commemorate the Sun's and Moon's limits, and does 30 come from them? The solstice axis yes, the rest no better than chance. [Report](analysis/REPORT-3.md)
4. Were the Station Stones set out for the Moon? The lines work, but a rectangle on the solstice axis gives them for free. [Report](analysis/REPORT-4.md)
5. Can the light and shadow on the stones tell the date? Yes, very well. But any ring of stones would do it, so nothing shows it was made for that. [Report](analysis/REPORT-5.md)
6. Do the stones mark the 21st of each month? No sign of it. Is one post and its midday shadow enough for the date? Yes. [Report](analysis/REPORT-6.md)

## Open the viewer
```bash
npm run view
```
Then open http://localhost:4173. Nothing to install; it needs only Node.
The pages are plain files, so any web host can serve them as they are.

- **The camera** is on the picture: **Around**, **Above**, **Walk** and **Look up**. These move only the camera. The date, the light and the marks stay as they are.
- **The panel** has three tabs. **Scenes**: ready-made views that set the camera, the light and the marks together. **Time**: Sun or Moon, day and hour, and letting the time run. **Show**: the stones, the lines of the sky, the marks on the ground and the drawing style. Each group says how many are on and has a button to clear it.
- **The icons** at the top of the panel open *Share and save*, *Settings*, and *About and help* (reports, sources, all keys).
- **Reset** (*Scenes*) goes back to the first camera and light, without marks. The choice of stones stays.
- **Reset everything** (*Settings*) also brings back all stones, the drawing style and the settings.
- **What is remembered**: your settings (ray tracing, the date and the name on the picture, names, dates and width of the lines, design and strength of the compass) stay in your browser for the next visit. The view and the step of the tour stay until you close the tab, so you can read a report and come back. Nothing of this is sent anywhere.
- **Take the tour** (*Scenes*) goes through the main findings in seven steps.
- **Copy link** (*Share and save*) makes a link that opens the same view, date and marks.

- **Drag** to turn, **scroll** to zoom, **right-drag** to move, **double-click** a place to go there. On a phone: one finger, two fingers, double-tap.
- **Click a stone** to see its size, and whether it is measured, reconstructed or guessed.
- **Walk** puts you in the centre at eye height. Walk with W A S D. After *Look up* you stand up where you were lying; press **Walk** again to go to the centre.
- **Look up**: lie down and look straight up. By day a button offers the night sky; the scene **Night sky** (*Sky*) does the same, with the constellations and the lines of the sky. The whole sky is a circle, in stereographic projection, with the compass round the horizon. W A S D moves you, Z and X lower and raise you, C brings you back to the centre, drag turns, scroll zooms. **Place** (beside *Look up*) has three places to try: the centre of the ring, the place where the five trilithons aim, and the middle of the five. The lines square to the trilithons do not meet in one point: they pass up to 3 m from the best place, and that lies 20 cm from the centre of the ring (**Where the trilithons aim**, under *Ground marks*, draws them). Two of the five gates have a reconstructed stone.
- **Sky lines** (*Show*): the constellations, the ecliptic, the celestial equator, the galactic plane, their three poles, a grid of height and direction every 10°, and the meridian, in any view. **Ecliptic through the year** shows every place the ecliptic takes at the same hour in one year, with its highest and lowest. **Galactic plane through the year** does the same for the Milky Way: at its lowest it lies flat round the whole horizon, because in 2500 BC its pole passed 1° from the zenith here. **Moon’s extremes** shows the Moon’s path at its two highest and two lowest swings of the 18.6 years, with the directions of its rising and setting.
- **Ring of 30 stones** (*Show*, *Stones*): switch it off to see the five trilithons alone.
- **Save PNG** (*Share and save*) saves the picture as you see it, with its marks and date. **Format of the PNG**: *Free* has the shape of your window; *Square* (2160 × 2160), *Portrait* (2160 × 2700) and *Landscape* (3840 × 2160) show a frame, and what is in the frame is saved. The date and the name of the view move into the frame; the longer texts move into the panel.
- **Scenes** has five groups: *Sun*, *Moon*, *Sky*, *Dates*, *Station Stones*. Click a group's name to open it; the other closes.
- **Dates of the holes** shows on which days the Sun rises or sets in each hole. From above it counts from the centre; when you walk, it counts from where you stand. Click a date to see the Sun there, then **Look through it**. The same mark is under *Ground marks*.
- The **date** being shown is at the lower left, in today's calendar.
- **Play** (*Time*) with **Year** lets the days run by themselves: a day, a week or a month each second. With the time held at sunrise you see the Sun wander from hole to hole. The space bar starts and stops it too (click the picture first).
- **Play** with **Hours** lets the clock run: 10 minutes, half an hour or an hour each second. After midnight comes the next day. With the Moon as the light, one night runs over and over, from its rising to its setting.
- **Ray tracing** (*Settings*) can be switched on and off. It starts on with a computer and off on phones and tablets. Without it the picture is drawn from meshes with a shadow map: quicker, sharper while you move, and nearly the same when still. Without it the light does not bounce from stone to stone and there are no shafts of light in the mist. If a phone finds the picture too much work and closes it, the viewer starts it again with ray tracing off.
- **Drawing style** (*Show*): *Solid*, *Wireframe* (all their edges), *Visible edges* (the wireframe without the edges that a stone hides) or *Centre lines* (one path up the middle of each upright and along its lintel). With the last three, the sky and the marks behind the stones stay visible. You can still click a stone.
- **Width of the lines** (*Sky lines*): from 0.25 to 4, for all lines of the sky and the crosshairs of the poles. It starts at 0.5.
- **Names on the lines** and **Dates on the paths through the year** (*Sky lines*): two switches. Without both, the plots of the year, the Moon’s paths and the constellations have no words. The degrees of the lines go with the names. The degrees round the horizon belong to the **Compass**.
- **Hold the time at** sunrise, midday or sunset, then move the day: the hour follows by itself. Press again, or move the hour, to let go. For the Moon it is **Hold the Moon at** moonrise, south or moonset: then move its swing, and it stays there.
- **Compass** (*Ground marks*): a compass rose on the ground round the stones, with true north and every degree. **Strength** blends it into the grass. It has two designs: *Classic*, and *Minimal*, which has the same degrees and directions in one narrow band close to the stones, without the small rose in the middle.
- **What the light changes in a week** (*Ground marks*): gold dots will be lit a week later, blue dots will be in shadow.
- Move the **Sun** (day, hour) or the **Moon** (its four key heights, hours from due south).
- **Date on the picture** (*Share and save*): full, short or off.
- **Stone 11** stands at full height with its lintel. That is a guess; untick **Lintel over Stone 11** to see it short, as it is today. The tests in the reports use it without the lintel.

Which view belongs to which report: 1 *Lowest Moon* (best), *Highest Moon* (worst); 2 *Moon directions, Moonrise in a gap, Moonset hidden*; 3 *Sun and Moon limits, Midwinter sunrise*; 4 *The rectangle, Moonset on the line, Moonrise off the line*; 5 *Equinox sunrise, Midsummer midday, Midwinter sunset*; 6 *The 21st of each month, Shadow post*.

## Put it on a web server
```bash
npm run site
```
This fills the folder `site/`. Upload what is inside it to `tools/stonehenge/` on cosmic-watch.com. Everything in it uses relative addresses, so it works in any folder. Only the sharing details at the top of the pages name the full address.
The pages in `site/` count visits with Cosmic Watch's Matomo, without cookies, and only on cosmic-watch.com.

## Put it on GitHub
```bash
npm run github
```
This runs the tests, shows what changed and asks before it sends anything. The first time it makes the repository.

## What is where
| | |
|---|---|
| `viewer/` | the 3D viewer |
| `core/` | the stones, Sun, Moon, stars and sightlines |
| `data/` | the plans, and [where every number comes from](data/SOURCES.md) |
| `analysis/` | the test: rules, code, results, report, pictures |
| `test/` | checks: `npm test` |

## Where some code came from
The sky and part of the picture-making code (`core/scene.mjs`, `core/sun.mjs`, `core/glsl/world.mjs`) were first written for an animated film about Stonehenge.
The sky in it is adapted from three.js.
That film uses a perfect ring. The viewer and the tests use a new model built from the surveyed plan.

## Run things again
- `npm run survey`: trace the plan into `core/survey-data.mjs` (needs a Mac)
- `npm run stars`: turn the star catalogue into `core/star-data.mjs`
- `npm run icon`: draw the icon, the view straight up from the centre, from the surveyed stones (needs a Mac)
- `npm run analysis`: test 1 (about 45 seconds)
- `npm run angles`: test 2 (about 30 seconds)
- `npm run marks`: test 3 (under a second)
- `npm run stations`: test 4 (a few seconds)
- `npm run light`: test 5 (about two minutes, on most processor cores)
- `npm run post`: test 6 (a few seconds; uses the results of test 5)

## Licence
Code: [MIT](LICENSE). Texts and pictures: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Use them as you like and say where they came from.
The stone outlines, the map data and two pieces of code belong to others and keep their own licences: [Licences and credits](CREDITS.md).

## Credits
Stone outlines traced from Anthony Johnson's "Stone Plan" (CC BY 3.0). Station and Heel Stones, scale and north from OpenStreetMap, © OpenStreetMap contributors (ODbL). Stars from the Yale Bright Star Catalogue, constellation figures from d3-celestial (BSD).
Everything else: [Sources and credits](data/SOURCES.md).
