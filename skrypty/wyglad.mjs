// Wspólny wygląd kart: paleta (ciemna i jasna), czcionki i ramka karty.
// Używa go generator grafik (GitHub Actions) i serwer profil.tostprox.xyz, żeby wszystko wyglądało tak samo.
export const MOTYWY = {
  ciemny: { bg: '#0c0a09', raise: '#14110f', raise2: '#1b1714', linia: '#2a241f', text: '#f6f0e9', text2: '#b3a99e', text3: '#877c71', accent: '#f39a3d', accentHi: '#f8b366', accentInk: '#1c0d02', live: '#5ad08f', off: '#f27c6e', brak: '#241f1b', srednio: '#e2a84a', kick: '#53fc18', chleb: '#e9b46d', skorka: '#a8642a', metal: '#3a322b' },
  jasny: { bg: '#faf6f1', raise: '#ffffff', raise2: '#f3ece4', linia: '#e4d9cc', text: '#1f1712', text2: '#5c5047', text3: '#857669', accent: '#c96a12', accentHi: '#e07f1f', accentInk: '#ffffff', live: '#1f8f55', off: '#c8473a', brak: '#ece3d8', srednio: '#b7791f', kick: '#2c9b0b', chleb: '#e2a65a', skorka: '#9a5a22', metal: '#d8cdbf' },
}
export const SANS = "'Segoe UI', Inter, -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif"
export const MONO = "ui-monospace, SFMono-Regular, 'Cascadia Mono', Consolas, Menlo, monospace"
export const ANIM_OFF = '@media (prefers-reduced-motion: reduce) { * { animation: none !important } }'
export const LITERY = ['A', 'B', 'C', 'D']
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export const lp = (n, a, b, c) => (n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c)

// Ramka karty: zaokrąglony prostokąt z cienką linią, opcjonalny tytuł i podtytuł.
export function karta(k, W, H, etykieta, tresc, { tytul, podtytul, styl = '' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(etykieta)}">
  <style>${styl} ${ANIM_OFF}</style>
  <rect width="${W}" height="${H}" rx="22" fill="${k.bg}"/>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="none" stroke="${k.linia}"/>
  ${tytul ? `<text x="48" y="60" font-family="${SANS}" font-size="30" font-weight="700" letter-spacing="-.5" fill="${k.text}">${tytul}</text>` : ''}
  ${podtytul ? `<text x="48" y="88" font-family="${SANS}" font-size="17" fill="${k.text2}">${podtytul}</text>` : ''}
  ${tresc}
</svg>`
}

// Łamanie tekstu na linie po szacowanej szerokości znaków.
export function lam(tekst, maks) {
  const linie = []; let l = ''
  for (const s of tekst.split(' ')) { if ((l + ' ' + s).trim().length > maks) { linie.push(l); l = s } else l = (l + ' ' + s).trim() }
  if (l) linie.push(l)
  return linie
}
