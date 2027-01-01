// What the browser remembers.   Settings stay from visit to visit; the view and the step of the tour only until the tab is closed: after a reload, or back from a report, you are where you were.
// Everything has one name in front, because all pages of a website share this memory. What comes out of it is never trusted: each value is checked.
//   memory(local, session) → { settings(), keep(name, value), seen(), see(), view(), leave(view, tour), forget() }     without memory (private windows, blocked) it all still works, and nothing is kept
const yes = (v) => typeof v === 'boolean', one = (...list) => (v) => list.includes(v), within = (a, b) => (v) => Number.isFinite(v) && v >= a && v <= b;
export const SETTINGS = { ray: yes, names: yes, dates: yes, title: yes, dateStyle: one('full', 'short', 'off'), rose: one('classic', 'minimal'), width: within(0.25, 4), blend: within(5, 100) };
const KEY = { settings: 'stonehenge.settings', seen: 'stonehenge.seen', view: 'stonehenge.view' };
export function memory(local, session) {
  const get = (where, key) => { try { return JSON.parse(where.getItem(key)); } catch { return null; } }, set = (where, key, v) => { try { where.setItem(key, JSON.stringify(v)); } catch { /* not kept */ } }, drop = (where, key) => { try { where.removeItem(key); } catch { /* nothing there */ } };
  const settings = () => { const had = get(local, KEY.settings) || {}; return Object.fromEntries(Object.keys(SETTINGS).filter((k) => Object.hasOwn(had, k) && SETTINGS[k](had[k])).map((k) => [k, had[k]])); };
  return {
    settings, keep: (name, v) => { if (SETTINGS[name]?.(v)) set(local, KEY.settings, { ...settings(), [name]: v }); },   // only what the visitor changed: a link that hides the names does not hide them for good
    seen: () => get(local, KEY.seen) === true, see: () => set(local, KEY.seen, true),
    view: () => { const v = get(session, KEY.view); return v && typeof v.view === 'string' ? { view: v.view, tour: Number.isInteger(v.tour) ? v.tour : -1 } : null; }, leave: (view, tour) => set(session, KEY.view, { view, tour }),
    forget: () => { drop(local, KEY.settings); drop(session, KEY.view); },
  };
}
const store = (name) => { try { return globalThis[name]; } catch { return null; } };   // a browser that blocks the memory refuses even to name it
export const MEMORY = memory(store('localStorage'), store('sessionStorage'));
