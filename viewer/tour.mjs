// The guided tour: each step opens a view and says one thing. The numbers are those of the reports.
const R = (n) => `reports.html?read=analysis/REPORT${n > 1 ? `-${n}` : ''}.md`;
export const TOUR = [
  { view: 'Overview', title: 'Stonehenge, about 2500 BC', text: 'The monument as it may have looked when it was new, built from a survey plan. This project tested ideas about what it was for, with rules written down before each test. The tour shows what held up and what did not.' },
  { view: 'Midsummer sunrise', title: 'One line is real', text: 'On the longest day the Sun rises on the monument’s axis, beside the Heel Stone. The other way, the same line points to sunset on the shortest day. This is widely accepted.', report: R(3) },
  { view: 'Dates of the holes', title: 'Every hole has its dates', text: 'From the centre, the Sun rises or sets in a hole on some days of the year. The holes are evenly spaced and our months are not, so they do not keep in step. A few steps to the side, and the dates change.', report: R(6) },
  { view: 'Equinox sunrise', title: 'The light tells the date', text: 'Light and shadow on the stones show the date within a week on 97 % of days. The dots show what one week changes. But the same stones, turned any other way, do it just as well.', report: R(5) },
  { view: 'Shadow post', title: 'One post is enough', text: 'A 4 m post and marks where its midday shadow ends give the date within a week on 93 % of days. The midday light on all the stones manages 74 %. So nobody needed the great stones to know the date.', report: R(6) },
  { view: 'Moon directions', title: 'A poor place to watch the Moon', text: 'From the centre, the stones hide 73 % of the places where the Moon can rise or set (blue). Thin posts would hide only 12 %.', report: R(2) },
  { view: 'The rectangle', title: 'If the Moon is in the plan, it is here', text: 'The long sides of the Station Stone rectangle point near the Moon’s furthest rising and setting. On purpose? We cannot tell: a rectangle on the solstice line gets this for free.', report: R(4) },
  { view: 'Above', title: 'Why 30 stones?', text: 'We found no reason in the sky. Rings of 12 to 56 stones follow the Moon’s 18.6-year cycle just as well. Now explore: press “Walk” to stand among the stones, or open “Time” and press “Play”.', report: R(2) },
];
