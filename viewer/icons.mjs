// The icons of the controls: lines on a square of 24, drawn in the colour of the text beside them.   <i data-i="sun"></i> in the page → fill(document)
const DOT = (x, y, r = 2) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
export const ICONS = {
  around: `M8 14V6.500h8V14M6.500 6.500h11M4.500 11.500c-3 3.500 1.500 7 7.500 7s10-3 7.700-6.800M22.500 13.200l-2.900-1.800-1.600 3`,
  above: `${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => DOT(+(12 + 8.5 * Math.sin(i * Math.PI / 5)).toFixed(2), +(12 - 8.5 * Math.cos(i * Math.PI / 5)).toFixed(2), 0.9)).join('')}M9 14.500V11a3 3 0 0 1 6 0v3.500`,
  walk: `${DOT(12.5, 4.5, 1.8)}M12.500 9 11.500 14.500l3.500 2.500 1 4M11.500 14.500 10.500 18 7.500 21M8 13l1-3 3.500-1 2 2.500 2.500.8`,
  sky: `M4 20.500h16M12 17.500V9M8.500 12.500 12 9l3.500 3.500M5.500 4v3M4 5.500h3M18.500 4v3M17 5.500h3M12 2.500v2.500M10.750 3.750h2.500`,
  place: `M12 21s6.500-5.600 6.500-11a6.500 6.500 0 0 0-13 0C5.500 15.400 12 21 12 21z${DOT(12, 10, 2.2)}`,
  scenes: `M3.500 5h17v14h-17zM3.500 16l5-5 4.500 4.500 2.500-2.500 5 4.500${DOT(15.5, 9, 1.3)}`,
  time: `${DOT(12, 12, 8.5)}M12 7v5l3.500 2`,
  show: `M12 4 3 8.800l9 4.800 9-4.800zM3 13.200l9 4.800 9-4.800`,
  sun: `${DOT(12, 12, 4)}M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M5.300 18.700 7 17M17 7l1.700-1.700`,
  moon: `M20 14.200A8.300 8.300 0 0 1 9.800 4 8.300 8.300 0 1 0 20 14.200z`,
  share: `M12 15V3.500M8 7l4-3.500L16 7M7.500 11H5v9.500h14V11h-2.500`,
  settings: `M3.500 7.500H13M17 7.500h3.500M3.500 16.500H7M11 16.500h9.500${DOT(15, 7.5)}${DOT(9, 16.5)}`,
  info: `${DOT(12, 12, 8.5)}M12 11v5.500M12 7.500v.3`,
  minus: `M6 12h12`, plus: `M6 12h12M12 6v12`,
  tour: `M6 21V4h12l-3 4 3 4H6`,
  reset: `M5 12a7.200 7.200 0 1 0 2.300-5.300L5 9M5 4.500V9h4.500`,
  link: `M10 14a4 4 0 0 0 5.700 0l3.100-3.100a4 4 0 0 0-5.700-5.700L12 6.300M14 10a4 4 0 0 0-5.700 0l-3.100 3.100a4 4 0 0 0 5.700 5.700l1.100-1.100`,
  save: `M12 3.500V15M8 11.500l4 3.500 4-3.500M4.500 16v4.500h15V16`,
};
export const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
export const fill = (page) => { for (const e of page.querySelectorAll('[data-i]')) e.innerHTML = icon(e.dataset.i); };
