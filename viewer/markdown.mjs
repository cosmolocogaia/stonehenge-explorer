// Turns the project's own reports (Markdown) into a page. Only what the reports use: headings, paragraphs, lists, tables, pictures, links, code.
//   html(text, link)  → HTML; everything is escaped first. link(address, picture) → where an address in the text leads
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function inline(s, link = (a) => a) {
  const keep = [], put = (h) => `\u0001${keep.push(h) - 1}\u0002`;
  s = esc(s.replace(/[\u0001\u0002]/g, '')).replace(/`([^`]+)`/g, (_, c) => put(`<code>${c}</code>`));
  const safe = (a, pic) => { const q = link(a.replace(/&amp;/g, '&'), pic); return /^(https?:\/\/|[^:]*$)/i.test(q) ? esc(q) : '#'; };
  s = s.replace(/!\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g, (_, t, a) => put(`<img src="${safe(a, true)}" alt="${t}" loading="lazy">`));
  s = s.replace(/\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g, (_, t, a) => `${put(`<a href="${safe(a, false)}">`)}${t}${put('</a>')}`);
  s = s.replace(/https?:\/\/[^\s\u0001]+[^\s\u0001.,;:)]/g, (a) => put(`<a href="${a}">${a}</a>`));
  s = s.replace(/\*\*([^*]+(?:\*[^*]+\*[^*]*)*)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
  for (let i = 0; i < 3; i++) s = s.replace(/\u0001(\d+)\u0002/g, (_, k) => keep[+k]); return s;
}
export function html(text, link) {
  const L = text.replace(/\r/g, '').split('\n'), out = [], I = (s) => inline(s, link), cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const starts = (l) => /^(#{1,6} |\s*[-*] |\s*\d+\. |\||```|---+\s*$)/.test(l);
  for (let i = 0; i < L.length;) {
    const l = L[i]; let m;
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('```')) { const c = []; for (i++; i < L.length && !L[i].startsWith('```'); i++) c.push(L[i]); i++; out.push(`<pre>${esc(c.join('\n'))}</pre>`); continue; }
    if ((m = /^(#{1,6}) (.*)$/.exec(l))) { out.push(`<h${m[1].length}>${I(m[2])}</h${m[1].length}>`); i++; continue; }
    if (/^---+\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (l.startsWith('|')) { const R = []; for (; i < L.length && L[i].startsWith('|'); i++) R.push(cells(L[i])); const head = R[0], body = R.slice(2); out.push(`<div class="wide"><table>${head.some(Boolean) ? `<thead><tr>${head.map((c) => `<th>${I(c)}</th>`).join('')}</tr></thead>` : ''}<tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${I(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue; }
    if ((m = /^\s*([-*]|\d+\.) /.exec(l))) { const tag = /\d/.test(m[1]) ? 'ol' : 'ul', items = []; for (; i < L.length && L[i].trim(); i++) { const q = /^\s*(?:[-*]|\d+\.) (.*)$/.exec(L[i]); if (q) items.push(q[1]); else items[items.length - 1] += ' ' + L[i].trim(); } out.push(`<${tag}>${items.map((t) => `<li>${I(t)}</li>`).join('')}</${tag}>`); continue; }
    const p = [l]; for (i++; i < L.length && L[i].trim() && !starts(L[i]); i++) p.push(L[i]); const t = I(p.map((q) => q.trim()).join(' ')); out.push(/^<img [^>]*>$/.test(t) ? `<figure>${t}</figure>` : `<p>${t}</p>`);
  }
  return out.join('\n');
}
