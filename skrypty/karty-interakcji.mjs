// Karty quizu i głosowania. Rysuje je na żywo serwer profil.tostprox.xyz (serwer/serwer.mjs),
// a przyciski głosowania (stałe) także generator do assets/.
//   stat = { quiz: { n, dobrze }, glosy: { [opcja]: liczba } }
import { QUIZ, GLOS_PYTANIE, GLOS_OPCJE } from './wspolne.mjs'
import { karta, lam, esc, lp, SANS, MONO, LITERY } from './wyglad.mjs'

export function quizKarta(k, nr, stat, doPolnocy) {
  const W = 1200, p = QUIZ[nr], { n = 0, dobrze = 0 } = stat.quiz || {}
  const linie = lam(p.q, 62)
  const yS = 140 + linie.length * 40, H = yS + 50
  const pr = n ? Math.round((dobrze / n) * 100) : 0
  const opis = n ? `Odpowiedziało ${n} ${lp(n, 'osoba', 'osoby', 'osób')}` : 'Bądź pierwszą osobą, która odpowie.'
  const szer = Math.round(opis.length * 8.6)
  const miernik = n ? `<rect x="${48 + szer + 20}" y="${yS - 7}" width="180" height="10" rx="5" fill="${k.raise2}"/>
    <rect class="pas" x="${48 + szer + 20}" y="${yS - 7}" width="${Math.max(10, pr * 1.8)}" height="10" rx="5" fill="${k.live}"/>
    <text x="${48 + szer + 214}" y="${yS + 3}" font-family="${MONO}" font-size="15" fill="${k.text2}">${pr}% dobrze</text>` : ''
  return karta(k, W, H, `Quiz INF dnia: ${p.q}`, `
  <text x="${W - 48}" y="60" text-anchor="end" font-family="${MONO}" font-size="14" fill="${k.text3}">pytanie ${nr + 1} z ${QUIZ.length}${doPolnocy ? ` · nowe za ${doPolnocy}` : ' · nowe o północy'}</text>
  ${linie.map((l, i) => `<text x="48" y="${146 + i * 40}" font-family="${SANS}" font-size="31" font-weight="700" letter-spacing="-.4" fill="${k.text}">${esc(l)}</text>`).join('')}
  <text x="48" y="${yS + 4}" font-family="${SANS}" font-size="16" fill="${k.text3}">${opis}</text>
  ${miernik}`, { tytul: 'Quiz INF dnia', podtytul: 'Kliknij odpowiedź: od razu zobaczysz, czy dobrze, razem z wyjaśnieniem', styl: '.pas { transform-box: fill-box; transform-origin: left; animation: pas 1s cubic-bezier(.23,1,.32,1) both } @keyframes pas { from { transform: scaleX(0) } }' })
}

export function odpowiedzPrzycisk(k, p, i) {
  const W = 590, H = 96
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Odpowiedź ${LITERY[i]}: ${esc(p.a[i])}">
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="${k.bg}" stroke="${k.linia}" stroke-width="1.5"/>
  <rect x="22" y="22" width="52" height="52" rx="14" fill="${k.raise2}" stroke="${k.accent}" stroke-width="1.5"/>
  <text x="48" y="57" text-anchor="middle" font-family="${MONO}" font-size="24" font-weight="800" fill="${k.accent}">${LITERY[i]}</text>
  <text x="94" y="56" font-family="${p.a[i].length < 28 && /[<{/.-]|^\d/.test(p.a[i]) ? MONO : SANS}" font-size="21" font-weight="600" fill="${k.text}">${esc(p.a[i])}</text>
  <path d="M ${W - 46} ${H / 2} h 14 m -6 -6 l 6 6 -6 6" fill="none" stroke="${k.text3}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`
}

export function glosowanie(k, stat) {
  const W = 1200, liczby = GLOS_OPCJE.map((o) => [o, (stat.glosy || {})[o] || 0])
  const suma = liczby.reduce((a, [, n]) => a + n, 0), max = Math.max(0, ...liczby.map(([, n]) => n))
  const H = 120 + GLOS_OPCJE.length * 54 + 44
  const paski = liczby.map(([o, n], i) => {
    const y = 122 + i * 54, prowadzi = n > 0 && n === max, w = suma ? (n / suma) * 760 : 0
    return `<text x="48" y="${y + 25}" font-family="${SANS}" font-size="20" font-weight="${prowadzi ? 700 : 500}" fill="${k.text}">${esc(o)}</text>
      <rect x="230" y="${y + 6}" width="760" height="28" rx="9" fill="${k.raise}"/>
      ${w ? `<rect class="pas" style="animation-delay:${i * 0.08}s" x="230" y="${y + 6}" width="${Math.max(12, w).toFixed(1)}" height="28" rx="9" fill="${prowadzi ? k.accent : k.metal}"/>` : ''}
      <text x="${W - 48}" y="${y + 26}" text-anchor="end" font-family="${MONO}" font-size="17" font-weight="${prowadzi ? 700 : 500}" fill="${prowadzi ? k.accent : k.text2}">${suma ? Math.round((n / suma) * 100) : 0}% · ${n}</text>`
  }).join('')
  return karta(k, W, H, `${GLOS_PYTANIE} ${liczby.map(([o, n]) => `${o}: ${n}`).join(', ')}`, `
  <text x="${W - 48}" y="60" text-anchor="end" font-family="${MONO}" font-size="14" fill="${k.text3}">${suma} ${lp(suma, 'głos', 'głosy', 'głosów')} · na żywo</text>
  ${paski}`, { tytul: GLOS_PYTANIE, podtytul: 'Kliknij grę pod spodem. Swój głos możesz zmienić w każdej chwili', styl: '.pas { transform-box: fill-box; transform-origin: left; animation: pas 1s cubic-bezier(.23,1,.32,1) both } @keyframes pas { from { transform: scaleX(0) } }' })
}

export function glosPrzycisk(k, o) {
  const W = 228, H = 64
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Głosuj na ${esc(o)}">
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16" fill="${k.raise}" stroke="${k.linia}" stroke-width="1.5"/>
  <text x="${W / 2}" y="${H / 2 + 7}" text-anchor="middle" font-family="${SANS}" font-size="19" font-weight="650" fill="${k.text}"><tspan fill="${k.accent}">+1 </tspan>${esc(o)}</text>
</svg>`
}
