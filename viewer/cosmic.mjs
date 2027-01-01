// The Cosmic Watch card at the foot of the panel, as in Cosmic Solix: phones and tablets get their own app store, everyone else the website.
export function app(agent, touch = 0) {
  if (/iPhone|iPad|iPod/i.test(agent) || (/Macintosh/i.test(agent) && touch > 1)) return ['https://apps.apple.com/app/cosmic-watch/id971231853', 'App Store ↗', 'iOS'];   // an iPad says it is a Mac
  if (/Android/i.test(agent)) return ['https://play.google.com/store/apps/details?id=com.cosmic_watch.cosmicwatch', 'Google Play ↗', 'Android'];
  return ['https://cosmic-watch.com', 'Visit ↗', 'iOS & Android'];
}
if (typeof document !== 'undefined') { const [href, label, on] = app(navigator.userAgent, navigator.maxTouchPoints), a = document.getElementById('cwLink'); a.href = href; a.textContent = label; document.getElementById('cwOn').textContent = on; }
