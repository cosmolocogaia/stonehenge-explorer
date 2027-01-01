# Did Stonehenge measure the Moon's height in the south?

## Verdict: not supported

You *can* measure the Moon's height at Stonehenge when it is due south. But you can do it just as well, or better, in most
other directions, with stones moved about, and with a different number of stones. So the stones show no sign of being built for it.

This does not prove that nobody watched the Moon there. It says the layout gives no evidence for this use.

| Question, fixed before the test | Needed | Found | |
|---|---|---|---|
| Can the Moon's height be read due south? | 90 % of its range | 100 % | yes |
| Can you see the change from year to year? | 75 % of the changes | 68 % | no |
| Is south better than other directions? | best 5 %, or best of all | about average | **no** |
| Does that hold when stones are shifted by the survey error? | 80 % of 200 models | 3 % | **no** |

## The best case
![The lowest Moon resting on a lintel, seen from outside the ring](figures/best-case.jpg)

You stand 25 m north of the centre. The lowest Moon rests on a trilithon's lintel 32 m away. A long sightline makes a fine
measurement: the error is 0.05°, a tenth of the Moon's width.

## The worst case
![The highest Moon and the short shadow of a lintel](figures/worst-case.jpg)

The highest Moon is too steep to sight over a stone from a distance. You must use a shadow, and it is short: 2.6 m along the ground.
The error is 0.21°, four times worse. This hurts most, because the highest Moon is one of the two things you would want to follow.

## The variants

| Trilithons | Bluestones | Error, south | Error, middle direction | Yearly changes seen | South special? |
|---|---|---|---|---|---|
| **yes** | **no** (main) | **0.158°** | **0.152°** | **68 %** | **no** |
| yes | yes | 0.163° | 0.152° | 68 % | no |
| no | no | 0.183° | 0.182° | 62 % | no |
| no | yes | 0.183° | 0.182° | 62 % | no |

Each row was run with and without a lintel over Stone 11. These numbers did not change, so that makes 8 variants and 8 times "no".
"Bluestones" means the later circle and horseshoe (about 2280–2020 BC), so they are too late for 2500 BC anyway.

## South against the other directions
*South is not an arbitrary choice for the observer: the Moon is highest there and its height almost stands still. This part asks something else:
whether the **stones** were arranged to favour it. The ring as an angle scale is tested in [REPORT-2.md](REPORT-2.md).*

![Error of a reading for each direction from 150° to 210°](figures/south-against-the-rest.svg)

- **Precision.** South is slightly worse than the middle. 40 of the 54 other directions are as good or better.
- **One place to stand.** From one spot, stones mark 2 of the Moon's 4 key heights in the south. Other directions also give 2.
- **A slot that shows "due south".** A narrow gap in the south shows 25 % of the range. The best gap, at 159°, shows 70 %.

The **Sun** crosses the south between 14.9° and 62.8° high, inside the Moon's range. The same edges serve it, and south is no better for it.

## So why 30 stones?

**Not for the Moon's height.** I tested perfect rings of 24 to 36 stones. All give nearly the same error (0.182°–0.183°).
Thirty came 6th of 13 for precision and 11th of 13 for slots.

What follows is **exploratory**. I looked at it after the test, so it is ideas, not proof.

- **A beam would do.** One plain level beam on two posts gives 0.19°. The whole monument gives 0.16°. Nobody needs 30 stones for that gain.
- **Counting days is a simpler match.** The Moon moves 12.2° along the sky each day, and the stones are 12° apart.
  A lunar month is 29.5 days. One stone per day would work, with a correction of half a day each month.
- **But this proves little.** Any people with a 30-day count could choose 30, and so could builders who wanted a good-looking ring.
  The Moon's *direction* at the same hour each evening moves by 6° to 21°, not a steady 12°, so the ring is not a simple pointer to the Moon.
- **Stone 11 as a "half day"** (29½ stones for 29½ days) is a known idea, but weak: the stone's top is probably broken off.
- **South is special in the sky, not in the stones.** Near due south the Moon's height stays within 0.1° of its top for about
  23 to 38 minutes. That makes measuring easy, with any beam, anywhere.

## Why the year-to-year test failed
The yearly change is about 1° on average, but it shrinks to almost nothing near the ends of the 18.6-year cycle.

- Changes of 0.6° or more: 51 of 58 seen.
- Smaller changes: 2 of 20 seen.

So a patient watcher could notice that the Moon's swing grows and shrinks over 18.6 years. They could hardly say in which year it turned.

## How far to trust this

**The model.** 161 stones, each marked in the data and in the viewer (tick "Colour by evidence").

| | Measured | Reconstructed | Guessed |
|---|---|---|---|
| Ring uprights (30) | 17 | 13 | 0 |
| Ring lintels (30) | 6 | 2 | 22 |
| Trilithons (15) | 11 | 4 | 0 |
| Bluestones (80) | 13 | 0 | 67 |
| Heel, Station and Altar Stones (6) | 3 | 3 | 0 |

- The biggest guess is the 22 missing lintels. They are placed level with the six that survive.
- Two independent plans agree on stone positions to 0.12 m. That is the shift I used in the 200 moved models.
- Midsummer sunrise of 2500 BC comes up in the entrance gap, on the axis, as it should.

**Weak points**
- Stone heights come from a website that quotes the official reports. I could not open the reports themselves.
- Stones are treated as blocks with straight sides, in today's worn outline. The ground is today's slope, not that of 2500 BC.
- How well a person judges the moment of contact (0.03° by eye, 0.08° for a shadow) is my estimate.
- The test asks about *due south* only, as the hypothesis does. It says nothing about moonrise and moonset.

**I also tried to break the answer:** finer search, wider stones, the film's perfect model, only the stones standing today, wider slots,
a looser tolerance, and only low Moons. South was never special.

**What would change it:** a find that marks one spot to stand, such as a post hole or worn ground on the north–south line,
from which more than two key heights line up.

---
Rules written before the test: [PREREGISTRATION.md](PREREGISTRATION.md). Every number: `results.json`, `explore.json`.
Sources and licences: [../data/SOURCES.md](../data/SOURCES.md).
Run it again (about 45 seconds): `npm run analysis`.
