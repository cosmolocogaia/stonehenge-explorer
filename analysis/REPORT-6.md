# The 21st of each month, and one post with its shadow

## Verdict
- **The shadow idea: supported.** One post, one line and marks on the ground are enough to know the date. No ring is needed.
- **The stones mark the 21st of each month: no good sign of it.** By my written rules: *cannot tell*. But one of those rules was too easy, see below.
- **Wikipedia does not claim it either.** The picture shows the *directions* of sunrise and sunset on the 21sts, drawn over a photo. It does not say that the stones mark them.

## Part A. The 21st of each month

![Sunrise and sunset on the 21sts, 2500 BC](figures/months-21.jpg)

Gold: within 2° of the middle of a ring gap. Blue: not. Seen from the centre, like the Wikipedia picture.

**The directions are right.** The picture says 39.5° north or south of east and west. I get 39.4° for today and 40.4° for 2500 BC, both for a flat horizon.
So the picture is for today. In 2500 BC the solstice lines were 1° further out, two widths of the Sun.

| Question, fixed before the test | Needed | Found | |
|---|---|---|---|
| Do ring gaps point at the 21sts? | at most 5 % of turned rings do as well | 5 of 14 directions; 54 % do as well | **no** |
| Without an observer: is the light special on the 21sts? | best of 30 choices of day, in one of four curves | yes, in one | **yes, but** |

**Why "yes, but".** At sunset, the way through the monument is clearest on average when you choose the 21st.
Afterwards I checked how easy my rule was: **32 % of turned copies pass it too**. So it proves nothing.
And in May, June and July the sunset hardly gets through at all on the 21st.

**Why the ring cannot do it.** The gaps are all 12° apart. The months are not: from one 21st to the next, the sunrise moves 6°, 14°, 19°, 18°, 16° and 7°.
Equal stones cannot keep in step with unequal months. If you used the gaps, they would mark days 17 to 23 days apart, for example 3 August, 26 August, 15 September, 3 October.

**Why the 21st looks special.** The solstices and equinoxes fall near the 21st in *our* calendar. The months themselves are Roman, more than 2000 years younger than the stones.
What is real is the four turning points. The two solstices are on the axis.

## Part B. One post, one line, one shadow

### The best case
![Midday at the autumn equinox](figures/post-best.jpg)

Gold: the end of the midday shadow on the 21sts. White dots: every week. The dark shadow is drawn by the light itself, and it ends on the mark.
At the equinox the shadow of a 4 m post grows 7 cm a day, and a mark is good to 2 cm. **Every day can be told from the next.**

### The worst case
![Midday at midsummer](figures/post-worst.jpg)

Near the solstices the marks crowd together. From 11 June you must wait 24 days for a sure change.

### The variants

| Post | Good eye (0.08°) | Fair eye (0.16°) | Poor eye (0.27°) |
|---|---|---|---|
| 1.5 m | 88 % | 85 % | 80 % |
| **4 m** | **93 %** | 89 % | 83 % |
| 7.3 m | 95 % | 90 % | 84 % |

Share of days on which the date is known within 7 days. For comparison: midday light on all the stones of Stonehenge, 74 %.
(The two are not judged in quite the same way: there a change of 0.5 m² was needed, here a sure move of the mark.)

**What this shows**
1. **The line does not have to be exact.** Turned by 5°, 10°, even 45°, the result stays at 93–94 %. "Mostly north-south" is good enough. What counts is that it never moves.
2. **You do not need a clock.** Ten minutes before or after midday costs only 0.1 to 0.2 days. At sunrise, three minutes cost almost one day. So midday is the forgiving moment.
3. **A taller post helps only a little.** The shadow gets longer, but its blurred edge grows as well. Nobody needs a 7 m stone for this.
4. **It finds the solstice.** Mark the shadow 20 to 60 days before, wait until it is back, take the middle: right within about one day.
5. **It finds the length of the year.** One year gives 365 days, give or take 0.3. After four years the extra quarter day is clear.

## What this means for Stonehenge
A post does the work of a calendar, cheaply and well. So **nobody needed the great stones to know the date.**
That fits an idea from the earlier tests: first posts and marks, then stones to honour what was already known.
It is only a possibility. I have no evidence of such a shadow line at Stonehenge, and a mark on grass or chalk would leave little behind.

## How far to trust this
- The reading errors are my assumption. The table shows that even a poor eye still passes.
- Level ground, a post that never leans, and a clear midday. Clouds only delay a reading: you need one clear midday, not every one.
- In midwinter the shadow is 15 m long and its edge is very soft. A mark is then good to about 9 cm.
- The four light curves come from test 5, so I knew them when I wrote the rules for Part A.

## Sources
- [The Wikipedia picture](https://en.wikipedia.org/wiki/File:Stonehenge_sunrise_sunset_azimuth.svg), by CMG Lee, and [the article that uses it](https://en.wikipedia.org/wiki/Archaeoastronomy_and_Stonehenge).

---
Rules written before the test: [PREREGISTRATION-6.md](PREREGISTRATION-6.md). Numbers: `post.json`, `post-extra.json`. Run again: `npm run post`.
