# What counts as success — written before any test was run

Written 27 December 2026, before `analysis/run.mjs` existed.

**What I had already seen when I wrote this.** The stone plan, and that due south from the ring's centre falls in the gap
between Stones 11 and 12. I had not computed any sightline, shadow, precision or comparison between directions.

## The hypothesis
Around 2500 BC the stones made it possible to watch the Moon (and Sun) cross the meridian and to measure its height,
well enough to follow the Moon's 18.6-year cycle. The solstice axis is not tested.

A ring of level stones will *always* let you measure some height, in any direction. So "it is possible" is weak evidence.
The hypothesis earns support only if **south is better than other directions**.

## Fixed inputs
- Latitude 51.1789° N, true north. Obliquity 23.98°, Moon's inclination 5.15°.
- Declination limits ±29.13° (major) and ±18.83° (minor). Parallax, refraction and a 0.5° disc are included.
- **Range**: from the lowest to the highest Moon on the meridian, limb and air included.
- **Four key heights**: major high, minor high, minor low, major low.
- Observer: eye 1.6 m above the local ground, within 30 m of the centre, at least 0.25 m from any stone, no climbing.

## What a "reading" is
The Moon's disc just touches a horizontal stone edge (the top or the underside of a stone). The edge must be solid across the
whole disc, and the sky next to it must be clear for the whole disc. The observer moves until this happens, and the place gives the height.
The same is done for light and shadow on the ground (eye height 0).

Error of one reading, added in squares:

| part | by eye | shadow on the ground |
|---|---|---|
| judging the contact | 0.03° | 0.08° (about 15 % of the soft edge) |
| height of eye / roughness of ground | 0.02 m | 0.02 m |
| marking the place | 0.02 m | 0.02 m |
| roughness of the stone edge | 0.01 m | 0.01 m |

## Tests
**S1 possible.** On the meridian, at least 90 % of the range can be read with an error of 0.5° or less.

**S2 useful.** At least 75 % of the year-to-year changes in the yearly highest and lowest Moon can be seen at three times the
error. The error includes nights lost to cloud (45 % clear) and to the Moon being too close to the Sun (under 45°).

**S3 special.** South (180°) against every whole degree from 150° to 210° (177°–183° left out, as they are not independent
of south). All directions get the same range of heights. Three scores:
- **P, precision:** the median error over the range, using the best place for each height. Passes if south is in the best 5 % *and* at least 20 % better than the median direction.
- **K, one-place scale:** the largest number of the four key heights that stone edges mark (within 0.25°) from one single place; ties are decided by the area of such places. Passes only if south is the best of all directions.
- **V, slot:** the largest part of the range seen through a slot no wider than 2° that is centred on the direction. This is what would tell you the Moon is due south. Passes only if south is the best of all directions.

S3 holds if at least one of the three passes.

**S4 robust.** S3 still holds in at least 80 % of 200 models with stones shifted at random within the survey uncertainty
(0.12 m in place on each axis, 0.08 m in height, 0.3° in north). These figures were measured by comparing two independent surveys.

## Variants (2 × 2 × 2 = 8)
Lintel over Stone 11 no / yes; trilithons no / yes; bluestones no / yes (the later circle and horseshoe, about 2280–2020 BC).
**Main variant:** Stone 11 as found (short, no lintel), trilithons, no bluestones.

## Verdict
- **Supported:** S1, S2, S3 and S4 all hold in the main variant.
- **Not supported:** S3 fails in the main variant and in at least 6 of the 8 variants.
- **Cannot tell:** anything else.

## Why thirty?
Same scores for ideal rings of 24 to 36 stones. Thirty is explained by this hypothesis only if 30 comes out best, or in the best 5 %, on P or V.

Anything looked at beyond this list is marked "exploratory" in the report and does not change the verdict.
