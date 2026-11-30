// profil.tostprox.xyz: quiz INF dnia i głosowanie „w co mam zagrać” z profilu GitHub MrTost920.
// Działa na kontenerze 102 za nginx i tunelem Cloudflare. Bez zależności (Node 20+).
//
//   GET /karta/quiz.svg?m=ciemny|jasny          karta z dzisiejszym pytaniem i wynikami na żywo
//   GET /karta/odpowiedz-a.svg … odpowiedz-d    przyciski z dzisiejszymi odpowiedziami
//   GET /karta/glosowanie.svg                   wyniki głosowania na żywo
//   GET /quiz, /q/a … /q/d                      pytanie dnia / odpowiedź i od razu wynik
//   GET /glos, /g/<gra>                         wyniki / oddanie albo zmiana głosu
//   GET /api/stan                               liczby w JSON
//
// Jedna odpowiedź i jeden głos na przeglądarkę: w ciasteczku jest tylko losowy identyfikator.
// Adresu IP nie zapisujemy na dysku; w pamięci służy tylko do limitu kliknięć.
import http from 'node:http'
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import path from 'node:path'
import { QUIZ, GLOS_PYTANIE, GLOS_OPCJE, slug, pytanieDnia } from '../skrypty/wspolne.mjs'
import { MOTYWY, LITERY, esc, lp } from '../skrypty/wyglad.mjs'
import { quizKarta, odpowiedzPrzycisk, glosowanie } from '../skrypty/karty-interakcji.mjs'

const PORT = +(process.env.PORT || 3009)
const PLIK = process.env.DANE || path.join(process.cwd(), 'dane.json')
const PROFIL = 'https://github.com/MrTost920'
const LIMIT = 30, OKNO = 10 * 60e3 // zapisanych kliknięć na adres w oknie 10 minut
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|curl|wget|python|go-http|java\/|axios|node-fetch|camo/i

/* ================= dane ================= */
let dane = { quiz: {}, glosy: {} }
try { dane = { quiz: {}, glosy: {}, ...JSON.parse(await readFile(PLIK, 'utf8')) } } catch {}
let zapisTimer = null
function zapisz() {
  clearTimeout(zapisTimer)
  zapisTimer = setTimeout(async () => {
    try { await mkdir(path.dirname(PLIK), { recursive: true }); await writeFile(PLIK + '.tmp', JSON.stringify(dane)); await rename(PLIK + '.tmp', PLIK) } catch (e) { console.error('zapis:', e.message) }
  }, 1500)
}
const statQuiz = (nr) => { const o = Object.values(dane.quiz[nr] || {}); return { n: o.length, dobrze: o.filter((x) => x.ok).length, litery: LITERY.map((l) => o.filter((x) => x.o === l).length) } }
const statGlosy = () => { const g = {}; for (const o of GLOS_OPCJE) g[o] = 0; for (const x of Object.values(dane.glosy)) if (x.opcja in g) g[x.opcja]++; return g }
const stat = (nr) => ({ quiz: statQuiz(nr), glosy: statGlosy() })

/* ================= czas ================= */
function doPolnocy() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]))
  const min = 1440 - (+p.hour * 60 + +p.minute), h = Math.floor(min / 60), m = min % 60
  return h ? `${h} h ${m} min` : `${m} min`
}

/* ================= limit kliknięć ================= */
const klikniecia = new Map()
function wolno(ip) {
  const t = Date.now(), lista = (klikniecia.get(ip) || []).filter((x) => t - x < OKNO)
  if (lista.length >= LIMIT) { klikniecia.set(ip, lista); return false }
  lista.push(t); klikniecia.set(ip, lista); return true
}
setInterval(() => { const t = Date.now(); for (const [ip, l] of klikniecia) if (!l.some((x) => t - x < OKNO)) klikniecia.delete(ip) }, OKNO).unref()

/* ================= strony ================= */
const zmienne = (k) => `--bg:${k.bg};--raise:${k.raise};--raise2:${k.raise2};--linia:${k.linia};--text:${k.text};--text2:${k.text2};--text3:${k.text3};--accent:${k.accent};--accentHi:${k.accentHi};--accentInk:${k.accentInk};--live:${k.live};--off:${k.off};--metal:${k.metal}`
const CSS = `
:root{color-scheme:light dark;${zmienne(MOTYWY.ciemny)};--ease:cubic-bezier(.23,1,.32,1)}
@media (prefers-color-scheme:light){:root{${zmienne(MOTYWY.jasny)}}}
*{box-sizing:border-box;margin:0}
body{min-height:100dvh;background:var(--bg);color:var(--text);font:17px/1.55 'Segoe UI',Inter,-apple-system,BlinkMacSystemFont,Helvetica,Arial,sans-serif;display:flex;flex-direction:column;align-items:center;padding:clamp(16px,5vw,56px) 16px;-webkit-font-smoothing:antialiased}
a{color:inherit}
.mono{font-family:ui-monospace,SFMono-Regular,'Cascadia Mono',Consolas,Menlo,monospace}
.wstecz{width:min(680px,100%);font-size:14px;color:var(--text3);text-decoration:none;padding:8px 0 14px;display:inline-flex;gap:8px;align-items:center}
.wstecz:hover{color:var(--text)}
main{width:min(680px,100%);background:var(--raise);border:1px solid var(--linia);border-radius:24px;padding:clamp(24px,5vw,44px);animation:wejscie .32s var(--ease) both}
@keyframes wejscie{from{opacity:0;transform:translateY(8px)}}
.nad{font-size:13px;letter-spacing:.02em;color:var(--text3);margin-bottom:18px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
h1{font-size:clamp(26px,5vw,34px);line-height:1.15;letter-spacing:-.02em;font-weight:750}
.werdykt{display:flex;align-items:center;gap:14px;margin-bottom:14px}
.znak{flex:none;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;animation:znak .28s var(--ease) .08s both}
@keyframes znak{from{opacity:0;transform:scale(.85)}}
.ok .znak{background:color-mix(in srgb,var(--live) 16%,transparent);color:var(--live)}
.zle .znak{background:color-mix(in srgb,var(--off) 16%,transparent);color:var(--off)}
.ok h1{color:var(--live)} .zle h1{color:var(--off)}
.pytanie{font-size:clamp(19px,3.4vw,22px);font-weight:650;line-height:1.35;margin:6px 0 22px;text-wrap:balance}
.odp{list-style:none;padding:0;display:grid;gap:10px}
.odp>*{display:flex;align-items:center;gap:14px;min-height:60px;padding:10px 16px 10px 10px;border-radius:16px;border:1.5px solid var(--linia);background:var(--bg);text-decoration:none;font-weight:600}
a.wybor{transition:transform .16s var(--ease),border-color .16s ease}
a.wybor:hover{border-color:var(--accent)}
a.wybor:active,.przycisk:active,a.opcja:active{transform:scale(.97)}
.lit{flex:none;width:40px;height:40px;border-radius:11px;display:grid;place-items:center;font-weight:800;color:var(--accent);background:var(--raise2);border:1.5px solid var(--accent)}
.odp .tekst{flex:1;min-width:0;overflow-wrap:anywhere}
.etykieta{flex:none;font-size:12px;font-weight:700;padding:4px 9px;border-radius:99px}
.poprawna{border-color:var(--live)!important} .poprawna .lit{color:var(--live);border-color:var(--live)}
.poprawna .etykieta{color:var(--live);background:color-mix(in srgb,var(--live) 14%,transparent)}
.twoja-zla{border-color:var(--off)!important} .twoja-zla .lit{color:var(--off);border-color:var(--off)}
.twoja-zla .etykieta{color:var(--off);background:color-mix(in srgb,var(--off) 14%,transparent)}
.przygaszona{opacity:.55}
section{margin-top:28px}
h2{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:var(--text3);font-weight:700;margin-bottom:10px}
.czemu p{background:var(--raise2);border-radius:16px;padding:16px 18px;color:var(--text2)}
.paski{display:grid;gap:9px}
.pasek{display:grid;grid-template-columns:minmax(0,9.5em) 1fr 5.6em;align-items:center;gap:12px;font-size:15px}
.pasek .nazwa{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tor{height:12px;border-radius:6px;background:var(--raise2);overflow:hidden}
.tor i{display:block;height:100%;border-radius:6px;background:var(--metal);transform-origin:left;animation:pas .8s var(--ease) both}
.tor i.dobry{background:var(--live)} .tor i.lider{background:var(--accent)}
@keyframes pas{from{transform:scaleX(0)}}
.liczba{text-align:right;color:var(--text2);font-size:14px}
a.opcja{display:block;text-decoration:none;padding:12px 14px;border-radius:16px;border:1.5px solid var(--linia);background:var(--bg);transition:transform .16s var(--ease),border-color .16s ease}
a.opcja:hover{border-color:var(--accent)}
a.opcja.twoja{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 7%,var(--bg))}
.opcja .gora{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:8px}
.opcja .nazwa{font-weight:700;font-size:18px}
.opcja .etykieta{color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,transparent);margin-left:8px;vertical-align:2px}
.lista{display:grid;gap:10px}
.uwaga{margin-top:18px;font-size:15px;color:var(--text2)}
.akcje{display:flex;flex-wrap:wrap;gap:10px;margin-top:30px}
.przycisk{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 20px;border-radius:14px;font-weight:700;text-decoration:none;border:1.5px solid var(--linia);background:var(--bg);transition:transform .16s var(--ease),border-color .16s ease}
.przycisk:hover{border-color:var(--text3)}
.przycisk.glowny{background:var(--accent);border-color:var(--accent);color:var(--accentInk)}
.przycisk.glowny:hover{background:var(--accentHi);border-color:var(--accentHi)}
.stopka{width:min(680px,100%);margin-top:16px;font-size:13px;color:var(--text3);text-align:center;text-wrap:balance}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`
const IKONA = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#f39a3d"/><text x="16" y="23" text-anchor="middle" font-family="Segoe UI,Arial" font-size="19" font-weight="800" fill="#1c0d02">M</text></svg>`)}`
const ZNAK_OK = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
const ZNAK_ZLE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>'

function strona(tytul, tresc, stopka) {
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(tytul)} · MrTost</title><link rel="icon" href="${IKONA}"><style>${CSS}</style></head><body>
<a class="wstecz mono" href="${PROFIL}">← github.com/MrTost920</a>
<main>${tresc}</main>
<p class="stopka">${stopka}</p>
</body></html>`
}
const STOPKA_PRYW = 'Zapamiętuję tylko losowy identyfikator w ciasteczku, żeby jedna przeglądarka miała jedną odpowiedź i jeden głos.'
const paskiQuizu = (p, s) => `<section><h2>Jak poszło innym · ${s.n} ${lp(s.n, 'odpowiedź', 'odpowiedzi', 'odpowiedzi')}</h2><div class="paski">${LITERY.map((l, i) => { const pr = s.n ? Math.round((s.litery[i] / s.n) * 100) : 0; return `<div class="pasek"><span class="nazwa">${l}. ${esc(p.a[i])}</span><span class="tor"><i class="${i === p.c ? 'dobry' : ''}" style="width:${pr}%;animation-delay:${0.12 + i * 0.06}s"></i></span><span class="liczba mono">${pr}% · ${s.litery[i]}</span></div>` }).join('')}</div></section>`

function stronaPytania(nr) {
  const p = QUIZ[nr]
  return strona('Quiz INF dnia', `<p class="nad mono"><span>Quiz INF dnia · pytanie ${nr + 1} z ${QUIZ.length}</span><span>nowe za ${doPolnocy()}</span></p>
<h1 class="pytanie" style="font-size:clamp(24px,4.6vw,30px);margin-top:0">${esc(p.q)}</h1>
<div class="odp">${LITERY.map((l, i) => `<a class="wybor" href="/q/${l.toLowerCase()}"><span class="lit mono">${l}</span><span class="tekst">${esc(p.a[i])}</span></a>`).join('')}</div>`, STOPKA_PRYW)
}

function stronaWyniku(nr, wybor, powtorka) {
  const p = QUIZ[nr], i = LITERY.indexOf(wybor), ok = i === p.c, s = statQuiz(nr)
  const wiersz = (l, j) => {
    const kl = j === p.c ? 'poprawna' : j === i ? 'twoja-zla' : 'przygaszona'
    const et = j === p.c ? (j === i ? 'Twoja, poprawna' : 'Poprawna') : j === i ? 'Twoja odpowiedź' : ''
    return `<li class="${kl}"><span class="lit mono">${l}</span><span class="tekst">${esc(p.a[j])}</span>${et ? `<span class="etykieta">${et}</span>` : ''}</li>`
  }
  return strona(ok ? 'Dobrze!' : 'Niestety', `<p class="nad mono"><span>Quiz INF dnia · pytanie ${nr + 1} z ${QUIZ.length}</span><span>nowe za ${doPolnocy()}</span></p>
<div class="werdykt ${ok ? 'ok' : 'zle'}"><span class="znak">${ok ? ZNAK_OK : ZNAK_ZLE}</span><h1>${ok ? 'Dobrze!' : `Niestety, poprawna to ${LITERY[p.c]}`}</h1></div>
<p class="pytanie">${esc(p.q)}</p>
<ol class="odp">${LITERY.map(wiersz).join('')}</ol>
<section class="czemu"><h2>Dlaczego</h2><p>${esc(p.e)}</p></section>
${paskiQuizu(p, s)}
${powtorka ? '<p class="uwaga">To pytanie masz już za sobą, więc liczy się Twoja pierwsza odpowiedź.</p>' : ''}
<nav class="akcje"><a class="przycisk glowny" href="${PROFIL}">Wróć na profil</a><a class="przycisk" href="https://ti-tp.tostprox.xyz">Więcej pytań na ti-tp</a></nav>`, `Jutro nowe pytanie. ${STOPKA_PRYW}`)
}

function stronaGlosu(twoja, poprzednia) {
  const g = statGlosy(), suma = Object.values(g).reduce((a, b) => a + b, 0), max = Math.max(...Object.values(g))
  const naglowek = !twoja ? esc(GLOS_PYTANIE) : poprzednia && poprzednia !== twoja ? `Zmieniono głos na ${esc(twoja)}` : `Dzięki za głos na ${esc(twoja)}!`
  return strona('Głosowanie', `<p class="nad mono"><span>Głosowanie na stream</span><span>${suma} ${lp(suma, 'głos', 'głosy', 'głosów')}</span></p>
<h1>${naglowek}</h1>
<p class="uwaga" style="margin:10px 0 22px">${twoja ? `${esc(GLOS_PYTANIE)} Kliknij inną grę, żeby zmienić głos.` : 'Kliknij grę, żeby zagłosować. Głos możesz potem zmienić.'}</p>
<div class="lista">${GLOS_OPCJE.map((o, i) => { const n = g[o], pr = suma ? Math.round((n / suma) * 100) : 0; return `<a class="opcja${o === twoja ? ' twoja' : ''}" href="/g/${slug(o)}"><span class="gora"><span><span class="nazwa">${esc(o)}</span>${o === twoja ? '<span class="etykieta">Twój głos</span>' : ''}</span><span class="liczba mono">${pr}% · ${n}</span></span><span class="tor" style="display:block"><i class="${n && n === max ? 'lider' : ''}" style="width:${pr}%;animation-delay:${0.1 + i * 0.06}s"></i></span></a>` }).join('')}</div>
<nav class="akcje"><a class="przycisk glowny" href="${PROFIL}">Wróć na profil</a><a class="przycisk" href="https://kick.com/mrtost1">Oglądaj na Kicku</a></nav>`, STOPKA_PRYW)
}

const strona404 = () => strona('Nie ma takiej strony', `<h1>Nie ma takiej strony</h1><p class="uwaga">Odpowiedzi i głosy klikasz prosto z mojego profilu.</p><nav class="akcje"><a class="przycisk glowny" href="${PROFIL}">Przejdź na profil</a></nav>`, '')

/* ================= serwer ================= */
const BEZ_CACHE = { 'cache-control': 'no-cache, no-store, must-revalidate, max-age=0', expires: '0' }
const CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"

function ciasteczko(req) {
  const m = /(?:^|;\s*)pid=([A-Za-z0-9_-]{22})(?:;|$)/.exec(req.headers.cookie || '')
  return m ? m[1] : null
}

const serwer = http.createServer(async (req, res) => {
  const wyslij = (kod, typ, tresc, extra = {}) => { res.writeHead(kod, { 'content-type': typ, 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', ...BEZ_CACHE, ...extra }); res.end(req.method === 'HEAD' ? undefined : tresc) }
  const html = (kod, tresc, extra = {}) => wyslij(kod, 'text/html; charset=utf-8', tresc, { 'content-security-policy': CSP, 'x-robots-tag': 'noindex', ...extra })
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') return wyslij(405, 'text/plain; charset=utf-8', 'Tylko GET', { allow: 'GET, HEAD' })
    const url = new URL(req.url, 'http://x'), sc = url.pathname.replace(/\/+$/, '') || '/'
    const nr = pytanieDnia()
    let m

    if ((m = /^\/karta\/(quiz|glosowanie|odpowiedz-([abcd]))\.svg$/.exec(sc))) {
      const k = MOTYWY[url.searchParams.get('m')] || MOTYWY.ciemny
      const svg = m[1] === 'quiz' ? quizKarta(k, nr, stat(nr), doPolnocy()) : m[1] === 'glosowanie' ? glosowanie(k, stat(nr)) : odpowiedzPrzycisk(k, QUIZ[nr], LITERY.indexOf(m[2].toUpperCase()))
      return wyslij(200, 'image/svg+xml; charset=utf-8', svg.replace(/\n\s*\n/g, '\n'), { 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'" })
    }
    if (sc === '/api/stan') {
      const s = statQuiz(nr)
      return wyslij(200, 'application/json; charset=utf-8', JSON.stringify({ quiz: { nr: nr + 1, pytanie: QUIZ[nr].q, odpowiedzi: s.n, dobrze: s.dobrze }, glosy: statGlosy() }), { 'access-control-allow-origin': '*' })
    }
    if (sc === '/') return wyslij(302, 'text/plain; charset=utf-8', '', { location: PROFIL })
    if (sc === '/zdrowie') return wyslij(200, 'text/plain; charset=utf-8', 'ok')

    // od tu strony z identyfikatorem przeglądarki
    let pid = ciasteczko(req)
    const nowe = !pid
    if (nowe) pid = randomBytes(16).toString('base64url')
    const ustaw = nowe ? { 'set-cookie': `pid=${pid}; Max-Age=31536000; Path=/; HttpOnly; Secure; SameSite=Lax` } : {}
    const ip = String(req.headers['x-klient-ip'] || req.socket.remoteAddress || '')
    const liczyc = () => !BOT.test(req.headers['user-agent'] || '') && wolno(ip)

    if (sc === '/quiz') {
      const juz = (dane.quiz[nr] || {})[pid]
      return html(200, juz ? stronaWyniku(nr, juz.o, false) : stronaPytania(nr), ustaw)
    }
    if ((m = /^\/q\/([abcd])$/i.exec(sc))) {
      const litera = m[1].toUpperCase(), odp = (dane.quiz[nr] ||= {}), juz = odp[pid]
      if (!juz && liczyc()) { odp[pid] = { o: litera, ok: LITERY.indexOf(litera) === QUIZ[nr].c, t: Date.now() }; zapisz() }
      return html(200, stronaWyniku(nr, juz ? juz.o : litera, Boolean(juz) && juz.o !== litera), ustaw)
    }
    if (sc === '/glos') return html(200, stronaGlosu(dane.glosy[pid] && dane.glosy[pid].opcja), ustaw)
    if ((m = /^\/g\/([a-z0-9-]{1,30})$/.exec(sc))) {
      const opcja = GLOS_OPCJE.find((o) => slug(o) === m[1])
      if (!opcja) return html(404, strona404(), ustaw)
      const poprzednia = dane.glosy[pid] && dane.glosy[pid].opcja
      if (poprzednia !== opcja && liczyc()) { dane.glosy[pid] = { opcja, t: Date.now() }; zapisz() }
      const teraz = dane.glosy[pid] && dane.glosy[pid].opcja
      return html(200, stronaGlosu(teraz, poprzednia), ustaw)
    }
    return html(404, strona404(), ustaw)
  } catch (e) {
    console.error(e)
    if (!res.headersSent) wyslij(500, 'text/plain; charset=utf-8', 'Błąd serwera')
  }
})
serwer.listen(PORT, process.env.HOST || '127.0.0.1', () => console.log(`profil: http://127.0.0.1:${PORT}, dane: ${PLIK}`))
const koniec = async () => { clearTimeout(zapisTimer); try { await writeFile(PLIK + '.tmp', JSON.stringify(dane)); await rename(PLIK + '.tmp', PLIK) } catch {} ; process.exit(0) }
process.on('SIGTERM', koniec); process.on('SIGINT', koniec)
