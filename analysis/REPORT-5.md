# Can the light and shadow on the stones tell the date?

## Verdict: it works very well. Whether it was made for that: cannot tell

The light on the stones is a good calendar, and nobody has to stand in the centre. That part of the idea holds.
But the same stones turned to any other direction, or placed at irregular distances, do it just as well.
So the light shows what the place **could** do, not what it was **for**.

| Question, fixed before the test | Needed | Found | |
|---|---|---|---|
| Can the light tell the date within 7 days? | 75 % of the year | 97 % | **yes** |
| Is this design better at it than others? | better than 95 % of them | no: 78 % of turned copies and 58 % of irregular ones are as good | **no** |
| Does the regular ring measure the length of the day? | within 1 hour, and better than irregular rings | my count was badly chosen (see below) | **no** |
| Do special days stand out more than by chance? | at most 5 % of turned copies | 11 % | **no** |

## The best case: sunrise near the equinox
![Sunrise at the autumn equinox, with what one week changes](figures/light-best.jpg)

Gold dots: in the light a week later. Blue dots: in the shadow a week later. The change is clear after **one day**.

## The worst case: midday at midsummer
![Midday at midsummer: no dots at all](figures/light-worst.jpg)

Nothing on the stones changes for about a month. There is not one dot to draw.

## The variants

| Model | Days told apart within 7 days | Average wait |
|---|---|---|
| **Main model** | **97 %** | **1.7 days** |
| Stones moved within survey error (10 times) | 97 % | 1.6 days |
| Sun 3° high instead of on the horizon | 97 % | 1.7 days |
| Without the trilithons | 97 % | 1.6 days |
| Turned to random directions (40 times) | 97–98 % | 1.6 days |
| Irregular ring (40 times) | 96–97 % | 1.7 days |

![Days to wait until the light has clearly changed](figures/light-days.svg)

**Sunrise and sunset are the sharp moments, midday is the slow one.** At midday the trilithons matter:
without them, the date can be told within a week on only 30 % of the days, with them on 74 %.

## Interesting patterns (exploratory, not proof)

**1. The light is weakest exactly at the solstice.** Around 16 December nothing clear changes for 15 days. So the light cannot simply show the solstice day.
But there is an easy way round: mark a shadow edge 30 to 45 days before, wait until the light is back on the mark, and take the middle.
In the model this finds the solstice to about **one day**. It needs a stone, a mark and a count of days. No angles.

**2. The midwinter sunset runs right through.** On the shortest day 4.4 m of light cross the whole monument without touching a stone, the most of any sunset in the year.
This is the known solstice axis, seen as light. It is not new proof.

![Sunset on the shortest day](figures/light-midwinter.jpg)

**3. The trilithons get most sunrise light near the equinoxes.** 77 m², against 65 m² on an average day. One turned copy in four has a peak at an equinox too, so this can be luck.

**4. The Heel Stone's shadow reaches the Altar Stone.** G. T. Meaden photographed this in midsummer week. My model shows it too:
from about 28 May to 16 July, for up to 20 minutes after sunrise. So it marks a season of seven weeks, not a day.
He describes 3 to 4 minutes of direct light first. In my model part of the stone is in shadow from the first gleam, and the shadow is deepest after 4 to 5 minutes.
The Altar Stone lies here as it does today; nobody knows where it stood.

**5. Every trilithon stone has its own year.**
![A year of light on the ten trilithon stones](figures/light-year.svg)

At sunrise Stone 59 is dark from May to early August. At sunset Stone 60 is dark from early November to early February. Someone who knew the stones could read the season at a glance.

## The length of the day, and the regular stones
At sunrise and at sunset, some ring stones get the Sun on their outer face **both** times: in summer in the north, in winter in the south.
Count them (north plus, south minus) and you get from +6 at midsummer to −6 at midwinter. Each stone is about 45 minutes of daylight.
The result is right within 1 hour on every day of the year, and within 18 minutes on average.

It is a nice instrument. But irregular rings do it nearly as well (19 minutes), and 27 % of them do it better or equally.
So the regular placement is **not needed** for this. It is needed for the lintels.

## What went wrong on the way
- **The day-length count** in my rules mixed north and south, and hardly changes over the year. It failed. The count above is the repaired one, made **after** I saw that, so it does not decide anything.
- **My first runs were too good** ("one day" even at the solstice). Light that only brushed a face counted as full light, and the points were too far apart. I corrected both. A grid twice as fine gives the same answer. The verdict was the same before and after.

## How far to trust this
- Clear sky every day. In Wiltshire many sunrises are lost.
- **The moment matters.** At sunrise the light turns 0.19° in a minute, and 0.66° from one day to the next at the equinox. Three minutes too late looks like almost one day.
- 13 of the 30 ring stones are reconstructed, and it is not known if the south-west of the ring was ever finished.
- The bluestones are left out. They stood between the big stones and would add shadows.

## Sources
- [Meaden 2017](https://journals.ed.ac.uk/lithicstudies/article/download/1920/2558): shadows at sunrise at Stonehenge and Avebury.
- [Magli & Belmonte](https://arxiv.org/pdf/2211.07981): why they reject the idea of a calendar in the *numbers* of stones. They accept the solstice axis.

---
Rules written before the test: [PREREGISTRATION-5.md](PREREGISTRATION-5.md). Numbers: `light.json`, `light-year.json`. Run again: `npm run light`.
