// Generator grafik profilu GitHub MrTost920. Każda grafika w dwóch wersjach (ciemna i jasna) w assets/.
// Bez zależności: Node 22 (fetch, Intl). Uruchamia go co godzinę workflow .github/workflows/odswiez.yml.
//
//   naglowek   okno terminala w stylu neofetch: pikselowy toster i dane o mnie i serwerze (część na żywo)
//   przycisk-* przyciski pod nagłówkiem
//   stream     stan streamu na Kicku (z mojego API live.tostprox.xyz)
//   siec       animowany schemat: jak ruch z internetu dochodzi do kontenerów, z ich stanem
//   homelab    dostępność usług z ostatnich 30 dni (status.tostprox.xyz)
//   projekt-*  karty projektów z pingiem mierzonym przy każdym odświeżeniu
//   warsztat   technologie
//   kod        aktywność na GitHubie z całego roku (GraphQL, tylko z GITHUB_TOKEN)
//   aktywnosc  ostatnie publiczne zdarzenia na GitHubie
import { writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { QUIZ, GLOS_PYTANIE, GLOS_OPCJE, pytanieDnia, wczytajDane, linkZgloszenia, tytulQuiz, tytulGlos } from './wspolne.mjs'

const KATALOG = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets')

/* ================= konfiguracja (fakty: zmieniaj tutaj) ================= */
const STATUS_API = 'https://status.tostprox.xyz/api/services'
const LIVE_API = 'https://live.tostprox.xyz/api/live'
const USLUGI = ['poczta', 'stream', 'duckcord', 'panel', 'minecraft']
// Dni sprzed tej daty pokazujemy jako „brak danych” (monitor Minecrafta działał źle do 29.11.2026).
const LICZ_OD = { minecraft: '2026-11-30' }
// Kontenery z `pct list`: [id, nazwa, rola, usługa w monitorze albo null, wejście: 'cf' | 'wg' | 'lan']
const KONTENERY = [
  [100, 'pi-hole', 'DNS dla LAN', null, 'lan'],
  [102, 'strony', 'Nginx: strony, ti-tp, GameBALIC', 'stream', 'cf'],
  [103, 'gamepanel', 'cloudflared, panel botów', 'panel', 'cf'],
  [104, 'duckcord', 'komunikator', 'duckcord', 'cf'],
  [106, 'poczta', 'Stalwart + webmail', 'poczta', 'wg'],
  [107, 'pulpit', 'pulpit zdalny (Guacamole)', null, 'cf'],
  [108, 'linux', 'Linux do lekcji', null, 'lan'],
  [111, 'calagopus', 'serwery gier, Minecraft', 'minecraft', 'wg'],
]
const TITP_PYTANIA = 983
const PROJEKTY = [
  { id: 'balic', nazwa: 'GameBALIC', url: 'https://balic.tostprox.xyz', znak: 'G', opis: 'Alerty i donejty na żywo dla streamów na Kicku. Nakładka do OBS, synteza mowy przez FFmpeg, zdarzenia przez SSE bez opóźnień.', stos: ['Node.js', 'FFmpeg', 'SSE', 'OBS'] },
  { id: 'titp', nazwa: 'ti-tp', url: 'https://ti-tp.tostprox.xyz', znak: 'T', opis: `Platforma do nauki na INF.02 i INF.03: ${TITP_PYTANIA} pytania, sprawdziany z każdej lekcji, plan nauki, statystyki i panele nauczyciela na żywo.`, stos: ['JavaScript', 'Node.js', 'SSE'] },
  { id: 'duckcord', nazwa: 'Duckcord', url: 'https://duckcord.xyz', znak: 'D', opis: 'Własny komunikator z serwerami i kanałami. Wersja w przeglądarce i aplikacja na komputer.', stos: ['React', 'Node.js', 'Tauri'] },
  { id: 'poczta', nazwa: 'tostpoczta', url: 'https://poczta.tostprox.xyz', znak: '@', opis: 'Webmail do mojego serwera pocztowego: nowa poczta od razu (push), załączniki, zaufani nadawcy, panel admina.', stos: ['React', 'JMAP', 'Stalwart'] },
  { id: 'portfolio', nazwa: 'Portfolio', url: 'https://mrtost.tostprox.xyz', znak: 'M', opis: 'Moja strona z historią, projektami i stanem serwera na żywo: CPU, RAM i ping liczone w kontenerze, który ją serwuje.', stos: ['Vite', 'JavaScript', 'Nginx'] },
  { id: 'status', nazwa: 'Status usług', url: 'https://status.tostprox.xyz', znak: 'S', opis: 'Monitor sprawdzający co minutę wszystkie moje usługi, z historią awarii, dostępnością z 90 dni i kanałem RSS.', stos: ['React', 'Node.js', 'RSS'] },
]
const PRZYCISKI = [
  { id: 'portfolio', tekst: 'Portfolio', ikona: 'web' },
  { id: 'status', tekst: 'Status usług', ikona: 'puls' },
  { id: 'kick', tekst: 'Stream na Kicku', ikona: 'play' },
  { id: 'kontakt', tekst: 'Napisz do mnie', ikona: 'list' },
]
const WARSZTAT = [
  ['Aplikacje', ['JavaScript', 'Node.js', 'React', 'Vite', 'PHP', 'SQL', 'HTML i CSS']],
  ['Serwery', ['Proxmox VE', 'Debian 13', 'Nginx', 'systemd', 'Docker', 'Stalwart', 'Pi-hole']],
  ['Sieci', ['MikroTik', 'VLAN', 'WireGuard', 'Cloudflare Tunnel', 'DNS', 'NAT']],
  ['Szkoła', ['INF.02: systemy i sieci', 'INF.03: aplikacje i bazy', 'Windows Server', 'Cisco IOS']],
]

/* ================= wygląd ================= */
const MOTYWY = {
  ciemny: { bg: '#0c0a09', raise: '#14110f', raise2: '#1b1714', linia: '#2a241f', text: '#f6f0e9', text2: '#b3a99e', text3: '#877c71', accent: '#f39a3d', accentHi: '#f8b366', accentInk: '#1c0d02', live: '#5ad08f', off: '#f27c6e', brak: '#241f1b', srednio: '#e2a84a', kick: '#53fc18', chleb: '#e9b46d', skorka: '#a8642a', metal: '#3a322b' },
  jasny: { bg: '#faf6f1', raise: '#ffffff', raise2: '#f3ece4', linia: '#e4d9cc', text: '#1f1712', text2: '#5c5047', text3: '#857669', accent: '#c96a12', accentHi: '#e07f1f', accentInk: '#ffffff', live: '#1f8f55', off: '#c8473a', brak: '#ece3d8', srednio: '#b7791f', kick: '#2c9b0b', chleb: '#e2a65a', skorka: '#9a5a22', metal: '#d8cdbf' },
}
const SANS = "'Segoe UI', Inter, -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif"
const MONO = "ui-monospace, SFMono-Regular, 'Cascadia Mono', Consolas, Menlo, monospace"
const ANIM_OFF = '@media (prefers-reduced-motion: reduce) { * { animation: none !important } }'
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const TZ = 'Europe/Warsaw'
const czasPL = (d) => new Intl.DateTimeFormat('pl-PL', { timeZone: TZ, day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(d)
const lp = (n, a, b, c) => (n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c)
const proc = (x) => (x >= 99.95 ? '100' : x.toFixed(2).replace('.', ',')) + '%'

// Ramka karty: zaokrąglony prostokąt z cienką linią, opcjonalny tytuł i podtytuł.
function karta(k, W, H, etykieta, tresc, { tytul, podtytul, styl = '' } = {}) {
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
function lam(tekst, maks) {
  const linie = []; let l = ''
  for (const s of tekst.split(' ')) { if ((l + ' ' + s).trim().length > maks) { linie.push(l); l = s } else l = (l + ' ' + s).trim() }
  if (l) linie.push(l)
  return linie
}
async function pobierz(url, opcje = {}) {
  const r = await fetch(url, { ...opcje, headers: { 'user-agent': 'MrTost920-profile', ...(opcje.headers || {}) }, signal: AbortSignal.timeout(15000) })
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`)
  return r.json()
}
async function zmierz(url) {
  const t = performance.now()
  try { const r = await fetch(url, { headers: { 'user-agent': 'MrTost920-profile' }, signal: AbortSignal.timeout(10000) }); await r.arrayBuffer(); return { ok: r.status < 500, ms: Math.round(performance.now() - t) } } catch { return { ok: false, ms: null } }
}

/* ================= nagłówek: neofetch z tosterem ================= */
// Pikselowy toster (własny rysunek). K korpus, D szczelina, H odblask, L dźwignia, F nóżki.
const TOSTER = [
  '.KKKKKKKKKKKKKK.',
  'KKDDDDDKKDDDDDKK',
  'KKKKKKKKKKKKKKKK',
  'KHKKKKKKKKKKKKKK',
  'KHKKKKKKKKKKKLKK',
  'KHKKKKKKKKKKKLKK',
  'KKKKKKKKKKKKKKKK',
  'KKKKKKKKKKKKKKKK',
  '.KKKKKKKKKKKKKK.',
  '..FF........FF..',
]
const KROMKA = ['.SSS.', 'SCCCS', 'SCCCS', 'SCCCS', 'SCCCS', 'SCCCS']
function piksele(wzor, kolory, c, x0, y0) {
  let o = ''
  wzor.forEach((w, y) => [...w].forEach((z, x) => { if (kolory[z]) o += `<rect x="${x0 + x * c}" y="${y0 + y * c}" width="${c}" height="${c}" fill="${kolory[z]}"/>` }))
  return o
}
function naglowek(k, d) {
  const W = 1200, H = 520, c = 12, tx = 66, ty = 250
  const kromki = [2, 9].map((kol) => piksele(KROMKA, { S: k.skorka, C: k.chleb }, c, tx + kol * c, ty - 5 * c)).join('')
  const toster = piksele(TOSTER, { K: k.accent, D: k.metal, H: k.accentHi, L: k.text, F: k.text3 }, c, tx, ty)
  const dziala = d.uslugi ? d.uslugi.filter((s) => s.status === 'up').length : null
  const monitorDni = d.since ? Math.max(1, Math.floor((Date.now() - new Date(d.since)) / 864e5)) : null
  const live = d.live
  const linie = [
    ['Kto', 'Maciej Nowakowski (MrTost)'],
    ['Szkoła', 'technik informatyk · ZS1 Mława'],
    ['Motto', 'Piszę aplikacje i sam je hostuję.', true],
    ['Host', 'Proxmox VE 9.2 · Ryzen 7 5700G · 32 GB'],
    ['Kontenery', `${KONTENERY.length} × LXC · Debian 13`],
    ['Usługi', dziala == null ? 'status.tostprox.xyz' : `${dziala}/${d.uslugi.length} działa${monitorDni ? ` · monitor od ${monitorDni} ${lp(monitorDni, 'dnia', 'dni', 'dni')}` : ''}`, false, dziala != null && dziala === d.uslugi.length ? k.live : null],
    ['Stream', live ? (live.live ? `NA ŻYWO · ${live.viewers ?? 0} ${lp(live.viewers ?? 0, 'widz', 'widzów', 'widzów')}` : `kick.com/${live.slug} · offline · ${live.followers} ${lp(live.followers, 'obserwujący', 'obserwujących', 'obserwujących')}`) : 'kick.com/mrtost1', false, live && live.live ? k.off : null],
    ['ti-tp', `${TITP_PYTANIA} pytania na INF.02 i INF.03`],
    ['Warsztat', 'Node.js · React · PHP · SQL · Linux · sieci'],
  ]
  const x = 330, y0 = 132, dy = 31
  const info = linie.map(([e, w, wyr, kolor], i) => `<g class="wl" style="animation-delay:${0.35 + i * 0.09}s"><text x="${x}" y="${y0 + 56 + i * dy}" font-family="${MONO}" font-size="19"><tspan font-weight="700" fill="${k.accent}">${e}</tspan><tspan fill="${k.text3}">: </tspan><tspan fill="${kolor || (wyr ? k.text : k.text2)}" ${wyr ? 'font-weight="700"' : ''}>${esc(w)}</tspan></text></g>`).join('')
  const paleta = [k.off, k.accent, k.srednio, k.live, k.kick, k.chleb, k.text2, k.text].map((f, i) => `<rect x="${x + i * 34}" y="${y0 + 56 + linie.length * dy - 6}" width="30" height="18" rx="3" fill="${f}"/>`).join('')
  return karta(k, W, H, 'Maciej Nowakowski (MrTost). Piszę aplikacje i sam je hostuję.', `
  <rect x="1" y="1" width="${W - 2}" height="44" rx="21" fill="${k.raise}"/><rect x="1" y="24" width="${W - 2}" height="22" fill="${k.raise}"/>
  <line x1="0" x2="${W}" y1="45.5" y2="45.5" stroke="${k.linia}"/>
  <circle cx="30" cy="23" r="7" fill="${k.off}"/><circle cx="54" cy="23" r="7" fill="${k.srednio}"/><circle cx="78" cy="23" r="7" fill="${k.live}"/>
  <text x="${W / 2}" y="29" text-anchor="middle" font-family="${MONO}" font-size="15" fill="${k.text3}">maciej@tostprox: ~ — neofetch</text>
  <text x="48" y="92" font-family="${MONO}" font-size="19"><tspan fill="${k.live}" font-weight="700">maciej@tostprox</tspan><tspan fill="${k.text3}">:~$ </tspan><tspan fill="${k.text}">neofetch</tspan></text>
  <g class="tost">${kromki}</g>
  ${toster}
  <text x="${tx + 8 * c}" y="${ty + 12 * c + 22}" text-anchor="middle" font-family="${MONO}" font-size="14" fill="${k.text3}">tostprox</text>
  <text x="${x}" y="${y0 + 12}" font-family="${MONO}" font-size="24" font-weight="700"><tspan fill="${k.accent}">maciej</tspan><tspan fill="${k.text3}">@</tspan><tspan fill="${k.accent}">tostprox</tspan></text>
  <text x="${x}" y="${y0 + 26}" font-family="${MONO}" font-size="19" fill="${k.text3}">${'─'.repeat(15)}</text>
  ${info}
  <g class="wl" style="animation-delay:${0.35 + linie.length * 0.09}s">${paleta}</g>
  <text x="48" y="${H - 34}" font-family="${MONO}" font-size="19"><tspan fill="${k.live}" font-weight="700">maciej@tostprox</tspan><tspan fill="${k.text3}">:~$ </tspan></text>
  <rect class="kursor" x="258" y="${H - 52}" width="11" height="22" fill="${k.accent}"/>
  <text x="${W - 48}" y="${H - 34}" text-anchor="end" font-family="${MONO}" font-size="14" fill="${k.text3}">odświeżone ${esc(czasPL(new Date()))}</text>`, {
    styl: `.kursor { animation: miga 1.1s steps(1) infinite } @keyframes miga { 50% { opacity: 0 } }
      .tost { animation: tost 5s cubic-bezier(.3,1.4,.5,1) infinite } @keyframes tost { 0%, 18% { transform: translateY(60px) } 30%, 70% { transform: translateY(0) } 82%, 100% { transform: translateY(60px) } }
      .wl { animation: wl .6s cubic-bezier(.23,1,.32,1) both } @keyframes wl { from { opacity: 0; transform: translateX(-8px) } }`,
  })
}

/* ================= przyciski ================= */
const IKONY = {
  web: (k) => `<circle cx="0" cy="0" r="8.5" fill="none" stroke="${k}" stroke-width="2"/><path d="M-8.5 0h17M0-8.5c3 3 3 14 0 17M0-8.5c-3 3-3 14 0 17" fill="none" stroke="${k}" stroke-width="1.6"/>`,
  puls: (k) => `<path d="M-10 0h5l3-7 4 14 3-7h5" fill="none" stroke="${k}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  play: (k) => `<path d="M-5-8 8 0-5 8z" fill="${k}"/>`,
  list: (k) => `<rect x="-9" y="-6.5" width="18" height="13" rx="2" fill="none" stroke="${k}" stroke-width="2"/><path d="M-8-5 0 1l8-6" fill="none" stroke="${k}" stroke-width="2"/>`,
}
function przycisk(k, p, glowny) {
  const W = 270, H = 64, kol = glowny ? k.accentInk : k.text
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(p.tekst)}">
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16" fill="${glowny ? k.accent : k.raise}" stroke="${glowny ? k.accent : k.linia}" stroke-width="1.5"/>
  <g transform="translate(40 ${H / 2})">${IKONY[p.ikona](glowny ? k.accentInk : k.accent)}</g>
  <text x="64" y="${H / 2 + 7}" font-family="${SANS}" font-size="20" font-weight="650" fill="${kol}">${esc(p.tekst)}</text>
</svg>`
}

/* ================= stream ================= */
function stream(k, live) {
  const W = 1200, H = 190
  const naZywo = live && live.live
  const lewo = naZywo
    ? `<g transform="translate(48 50)"><rect width="150" height="36" rx="18" fill="${k.off}"/><circle class="pul" cx="22" cy="18" r="6" fill="#fff"/><text x="38" y="24.5" font-family="${SANS}" font-size="16" font-weight="800" letter-spacing="1" fill="#fff">NA ŻYWO</text></g>
       <text x="48" y="122" font-family="${SANS}" font-size="27" font-weight="700" fill="${k.text}">${esc(lam(live.title || 'Stream', 60)[0])}</text>
       <text x="48" y="154" font-family="${SANS}" font-size="17" fill="${k.text2}">${esc(live.category || '')}${live.category ? ' · ' : ''}${live.viewers ?? 0} ${lp(live.viewers ?? 0, 'widz', 'widzów', 'widzów')} teraz</text>`
    : `<g transform="translate(48 50)"><rect width="128" height="36" rx="18" fill="${k.raise2}" stroke="${k.linia}"/><circle cx="22" cy="18" r="6" fill="${k.text3}"/><text x="38" y="24.5" font-family="${SANS}" font-size="16" font-weight="700" fill="${k.text2}">offline</text></g>
       <text x="48" y="122" font-family="${SANS}" font-size="27" font-weight="700" fill="${k.text}">Streamuję na Kicku jako MrTost</text>
       <text x="48" y="154" font-family="${SANS}" font-size="17" fill="${k.text2}">${live && live.recent && live.recent.length ? 'Ostatnio: ' + esc(live.recent.slice(0, 4).join(' · ')) : 'CS2, Minecraft, Roblox, GTA RP i rozmowy z czatem'}</text>`
  const obs = live ? live.followers : null
  return karta(k, W, H, naZywo ? 'MrTost nadaje teraz na Kicku' : 'Stream MrTosta na Kicku: offline', `
  ${lewo}
  ${obs != null ? `<text x="${W - 300}" y="96" font-family="${SANS}" font-size="44" font-weight="700" fill="${k.text}">${obs}</text><text x="${W - 300}" y="124" font-family="${SANS}" font-size="15" fill="${k.text3}">${lp(obs, 'obserwujący', 'obserwujących', 'obserwujących')}</text>` : ''}
  <g transform="translate(${W - 160} 70)"><rect width="112" height="48" rx="14" fill="${k.kick}"/><text x="56" y="31" text-anchor="middle" font-family="${SANS}" font-size="18" font-weight="800" fill="#0b0b0b">Oglądaj</text></g>
  <text x="${W - 48}" y="154" text-anchor="end" font-family="${MONO}" font-size="14" fill="${k.text3}">kick.com/${esc(live ? live.slug : 'mrtost1')}</text>`, { styl: '.pul { animation: pul 1.2s ease-in-out infinite } @keyframes pul { 50% { opacity: .3 } }' })
}

/* ================= schemat sieci ================= */
function siec(k, uslugi) {
  const W = 1200, H = 640
  const st = (id) => (id && uslugi ? (uslugi.find((s) => s.id === id) || {}).status : null)
  const boxX = 760, boxY = 120, boxW = 392, rowH = 56, top = boxY + 54
  const yCT = (i) => top + i * rowH + 22
  const chipy = KONTENERY.map(([id, nazwa, rola, usl, wej], i) => {
    const s = st(usl), kol = s === 'up' ? k.live : s ? k.off : k.text3
    return `<g transform="translate(${boxX + 18} ${top + i * rowH})">
      <rect width="${boxW - 36}" height="44" rx="10" fill="${k.raise2}" stroke="${k.linia}"/>
      <circle cx="20" cy="22" r="5.5" fill="${kol}">${s === 'up' ? '<animate attributeName="opacity" values="1;.4;1" dur="2.4s" repeatCount="indefinite"/>' : ''}</circle>
      <text x="38" y="20" font-family="${MONO}" font-size="14" font-weight="700" fill="${k.text}">CT ${id} · ${esc(nazwa)}</text>
      <text x="38" y="36" font-family="${SANS}" font-size="13" fill="${k.text3}">${esc(rola)}</text>
      <text x="${boxW - 52}" y="27" text-anchor="end" font-family="${MONO}" font-size="11" fill="${wej === 'cf' ? k.accent : wej === 'wg' ? k.live : k.text3}">${wej === 'cf' ? 'tunel CF' : wej === 'wg' ? 'WireGuard' : 'tylko LAN'}</text>
    </g>`
  }).join('')
  const wezel = (x, y, w, t1, t2, kol) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="66" rx="14" fill="${k.raise}" stroke="${kol}" stroke-width="1.5"/><text x="18" y="29" font-family="${SANS}" font-size="18" font-weight="700" fill="${k.text}">${t1}</text><text x="18" y="50" font-family="${MONO}" font-size="13" fill="${k.text3}">${t2}</text></g>`
  // ścieżki: przeglądarka → Cloudflare → kontenery „cf”; poczta i gracze → Mathost → MikroTik → kontenery „wg”
  const cf = KONTENERY.map((c, i) => [c, i]).filter(([c]) => c[4] === 'cf'), wg = KONTENERY.map((c, i) => [c, i]).filter(([c]) => c[4] === 'wg')
  const sCF = cf.map(([, i]) => `M 520 223 C 640 223, 660 ${yCT(i)}, ${boxX + 18} ${yCT(i)}`)
  const sWG = wg.map(([, i]) => `M 720 487 C 740 487, 740 ${yCT(i)}, ${boxX + 18} ${yCT(i)}`)
  const sciezka = (d, kol, id, czas, op) => `<path id="${id}" d="${d}" fill="none" stroke="${kol}" stroke-opacity=".45" stroke-width="2" stroke-dasharray="6 6"/>
    <circle r="5" fill="${kol}"><animateMotion dur="${czas}s" begin="${op}s" repeatCount="indefinite"><mpath href="#${id}"/></animateMotion></circle>`
  const prosta = (x1, y1, x2, y2, kol, id, czas, op = 0) => sciezka(`M ${x1} ${y1} L ${x2} ${y2}`, kol, id, czas, op)
  return karta(k, W, H, 'Schemat: jak ruch z internetu trafia do moich kontenerów na Proxmoxie', `
  ${prosta(250, 223, 300, 223, k.accent, 'a1', 1.4)}
  ${prosta(250, 487, 300, 487, k.live, 'b1', 1.4, 0.5)}
  ${prosta(520, 487, 560, 487, k.live, 'b2', 1.2, 0.2)}
  ${sCF.map((d, i) => sciezka(d, k.accent, `c${i}`, (2.2 + i * 0.25).toFixed(2), (i * 0.7).toFixed(1))).join('')}
  ${sWG.map((d, i) => sciezka(d, k.live, `w${i}`, (2.4 + i * 0.3).toFixed(2), (i * 0.9).toFixed(1))).join('')}
  ${wezel(48, 190, 202, 'Przeglądarka', 'HTTPS · TLS 1.3', k.linia)}
  ${wezel(300, 190, 220, 'Cloudflare', 'WAF + tunel', k.accent)}
  ${wezel(48, 454, 202, 'Poczta i gracze', 'SMTP · IMAP · gry', k.linia)}
  ${wezel(300, 454, 220, 'Mathost', 'publiczne IP', k.live)}
  ${wezel(560, 454, 160, 'MikroTik', 'WireGuard', k.live)}
  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${54 + KONTENERY.length * rowH + 8}" rx="18" fill="${k.raise}" stroke="${k.linia}"/>
  <text x="${boxX + 20}" y="${boxY + 34}" font-family="${SANS}" font-size="18" font-weight="700" fill="${k.text}">tostprox · Proxmox VE 9.2</text>
  <text x="${boxX + boxW - 20}" y="${boxY + 34}" text-anchor="end" font-family="${MONO}" font-size="13" fill="${k.text3}">Ryzen 7 · 32 GB</text>
  ${chipy}
  <text x="48" y="320" font-family="${SANS}" font-size="16" fill="${k.text2}">Strony, komunikator i panele idą przez tunel Cloudflare,</text>
  <text x="48" y="344" font-family="${SANS}" font-size="16" fill="${k.text2}">więc w domowym routerze nie ma ani jednego otwartego portu.</text>
  <text x="48" y="380" font-family="${SANS}" font-size="16" fill="${k.text2}">Poczta i serwery gier dostają publiczne IP tunelem WireGuard.</text>
  <text x="48" y="404" font-family="${SANS}" font-size="16" fill="${k.text2}">Kropka przy kontenerze to jego stan z monitora.</text>
  <g font-family="${MONO}" font-size="13" fill="${k.text3}"><circle cx="54" cy="${H - 42}" r="5" fill="${k.accent}"/><text x="66" y="${H - 38}">ruch WWW przez Cloudflare</text><circle cx="300" cy="${H - 42}" r="5" fill="${k.live}"/><text x="312" y="${H - 38}">poczta i gry przez WireGuard</text><circle cx="560" cy="${H - 42}" r="5" fill="${k.text3}"/><text x="572" y="${H - 38}">bez monitora</text></g>`, { tytul: 'Jak to jest zbudowane', podtytul: 'Drogi pakietów z internetu do kontenerów na moim serwerze' })
}

/* ================= homelab: dostępność ================= */
function homelab(k, dane) {
  const W = 1200, wiersz = 76, gora = 124
  const uslugi = USLUGI.map((id) => dane.services.find((s) => s.id === id)).filter(Boolean)
  const H = gora + uslugi.length * wiersz + 56
  const pasekX = 610, pasekW = 400, dni = 30, przerwa = 3, sztabka = (pasekW - przerwa * (dni - 1)) / dni
  const kolor = (h) => (!h.total ? k.brak : h.ok / h.total >= 0.99 ? k.live : h.ok / h.total >= 0.9 ? k.srednio : k.off)
  const wiersze = uslugi.map((s, i) => {
    const y = gora + i * wiersz
    const hist = s.history.slice(-dni).map((h) => (LICZ_OD[s.id] && h.day < LICZ_OD[s.id] ? { day: h.day, ok: 0, total: 0 } : h))
    const zd = hist.filter((h) => h.total), p = zd.length ? (zd.reduce((a, h) => a + h.ok, 0) / zd.reduce((a, h) => a + h.total, 0)) * 100 : null
    const ok = s.status === 'up'
    const bars = hist.map((h, j) => `<rect x="${(pasekX + j * (sztabka + przerwa)).toFixed(1)}" y="${y + 14}" width="${sztabka.toFixed(1)}" height="30" rx="2.5" fill="${kolor(h)}"><title>${esc(h.day)}: ${h.total ? ((h.ok / h.total) * 100).toFixed(1) + '%' : 'brak danych'}</title></rect>`).join('')
    return `${i ? `<line x1="48" x2="${W - 48}" y1="${y - 8}" y2="${y - 8}" stroke="${k.linia}"/>` : ''}
      <circle cx="58" cy="${y + 22}" r="7" fill="${ok ? k.live : k.off}"/>
      ${ok ? `<circle cx="58" cy="${y + 22}" r="7" fill="none" stroke="${k.live}" stroke-width="2"><animate attributeName="r" values="7;15" dur="2.2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;0" dur="2.2s" repeatCount="indefinite"/></circle>` : ''}
      <text x="82" y="${y + 29}" font-family="${SANS}" font-size="23" font-weight="600" fill="${k.text}">${esc(s.name)}</text>
      <text x="82" y="${y + 54}" font-family="${MONO}" font-size="15" fill="${k.text3}">${esc(s.address)} · ${ok ? (s.ms != null ? s.ms + ' ms' : 'działa') : 'nie odpowiada'}</text>
      ${bars}
      <text x="${W - 48}" y="${y + 33}" text-anchor="end" font-family="${SANS}" font-size="24" font-weight="700" fill="${p == null ? k.text3 : p >= 99 ? k.live : p >= 90 ? k.srednio : k.off}">${p == null ? '—' : proc(p)}</text>
      <text x="${W - 48}" y="${y + 54}" text-anchor="end" font-family="${MONO}" font-size="13" fill="${k.text3}">30 dni</text>`
  }).join('')
  const ile = uslugi.filter((s) => s.status === 'up').length
  return karta(k, W, H, `Homelab na żywo: działa ${ile} z ${uslugi.length} usług`, `
  <text x="${pasekX}" y="98" font-family="${MONO}" font-size="13" fill="${k.text3}">ostatnie 30 dni →</text>
  ${wiersze}
  <text x="48" y="${H - 24}" font-family="${MONO}" font-size="13" fill="${k.text3}">stan z ${esc(czasPL(new Date(dane.checkedAt)))} · status.tostprox.xyz</text>
  <g transform="translate(${W - 48} ${H - 28})" font-family="${MONO}" font-size="12" fill="${k.text3}" text-anchor="end">
    <text x="0" y="4">brak danych</text><rect x="-104" y="-6" width="12" height="12" rx="2" fill="${k.brak}"/>
    <text x="-116" y="4">awaria</text><rect x="-176" y="-6" width="12" height="12" rx="2" fill="${k.off}"/>
    <text x="-188" y="4">przerwy</text><rect x="-256" y="-6" width="12" height="12" rx="2" fill="${k.srednio}"/>
    <text x="-268" y="4">działa</text><rect x="-326" y="-6" width="12" height="12" rx="2" fill="${k.live}"/>
  </g>`, { tytul: 'Dostępność usług', podtytul: `Działa <tspan font-weight="700" fill="${ile === uslugi.length ? k.live : k.srednio}">${ile} z ${uslugi.length}</tspan> · sprawdzane co minutę z mojego monitora` })
}

/* ================= karty projektów ================= */
function projekt(k, p, pomiar) {
  const W = 590, H = 300
  const linie = lam(p.opis, 46).slice(0, 4)
  let x = 32
  const chipy = p.stos.map((s) => { const w = s.length * 9.2 + 26; const r = `<g transform="translate(${x} ${H - 58})"><rect width="${w}" height="30" rx="15" fill="${k.raise2}" stroke="${k.linia}"/><text x="${w / 2}" y="20" text-anchor="middle" font-family="${MONO}" font-size="14" fill="${k.text2}">${esc(s)}</text></g>`; x += w + 8; return r }).join('')
  const ok = pomiar && pomiar.ok
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(p.nazwa)}: ${esc(p.opis)}">
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22" fill="${k.bg}" stroke="${k.linia}" stroke-width="1.5"/>
  <rect x="32" y="32" width="56" height="56" rx="16" fill="${k.accent}"/>
  <text x="60" y="${p.znak === '@' ? 70 : 72}" text-anchor="middle" font-family="${SANS}" font-size="30" font-weight="800" fill="${k.accentInk}">${esc(p.znak)}</text>
  <text x="106" y="58" font-family="${SANS}" font-size="27" font-weight="700" letter-spacing="-.4" fill="${k.text}">${esc(p.nazwa)}</text>
  <text x="106" y="82" font-family="${MONO}" font-size="14" fill="${k.text3}">${esc(p.url.replace('https://', ''))}</text>
  <g transform="translate(${W - 32} 48)" text-anchor="end">
    <circle cx="-8" cy="-5" r="6" fill="${pomiar == null ? k.text3 : ok ? k.live : k.off}">${ok ? '<animate attributeName="opacity" values="1;.35;1" dur="2.4s" repeatCount="indefinite"/>' : ''}</circle>
    <text x="-22" y="0" font-family="${MONO}" font-size="14" fill="${k.text2}">${pomiar == null ? 'nie sprawdzono' : ok ? `${pomiar.ms} ms` : 'nie odpowiada'}</text>
  </g>
  ${linie.map((l, i) => `<text x="32" y="${132 + i * 27}" font-family="${SANS}" font-size="18" fill="${k.text2}">${esc(l)}</text>`).join('')}
  ${chipy}
  <path d="M ${W - 48} ${H - 43} h 12 m -5 -5 l 5 5 -5 5" fill="none" stroke="${k.accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`
}

/* ================= warsztat ================= */
function warsztat(k) {
  const W = 1200, kolW = (W - 96 - 3 * 24) / 4
  let H = 0
  const kolumny = WARSZTAT.map(([nazwa, rzeczy], i) => {
    const x0 = 48 + i * (kolW + 24)
    const el = rzeczy.map((r, j) => `<g transform="translate(${x0} ${140 + j * 44})"><rect width="${kolW}" height="36" rx="10" fill="${k.raise}" stroke="${k.linia}"/><circle cx="18" cy="18" r="4" fill="${k.accent}"/><text x="32" y="23" font-family="${SANS}" font-size="15.5" fill="${k.text}">${esc(r)}</text></g>`).join('')
    H = Math.max(H, 140 + rzeczy.length * 44 + 32)
    return `<text x="${x0}" y="124" font-family="${MONO}" font-size="14" font-weight="700" letter-spacing="1" fill="${k.accent}">${esc(nazwa.toUpperCase())}</text>${el}`
  }).join('')
  return karta(k, W, H, 'Warsztat: technologie, których używam', kolumny, { tytul: 'Warsztat', podtytul: 'To, czym naprawdę pracuję na co dzień' })
}

/* ================= GitHub: kod i aktywność ================= */
async function daneGitHub(login, token) {
  const q = `query($login: String!) { user(login: $login) {
    repositories(ownerAffiliations: OWNER, isFork: false, first: 100, privacy: PUBLIC) { totalCount nodes { stargazerCount languages(first: 8, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name color } } } } }
    contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { contributionCount date } } } }
  } }`
  const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'MrTost920-profile' }, body: JSON.stringify({ query: q, variables: { login } }) })
  const j = await r.json()
  if (!r.ok || j.errors) throw new Error('GraphQL: ' + JSON.stringify(j.errors || r.status))
  return j.data.user
}
const MIESIACE = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru']
function kod(k, u) {
  const W = 1200
  if (!u) return karta(k, W, 150, 'Aktywność na GitHubie', `<text x="48" y="86" font-family="${SANS}" font-size="20" fill="${k.text2}">Statystyki pojawią się po pierwszym uruchomieniu workflow „Odśwież profil”.</text>`)
  const repo = u.repositories, kal = u.contributionsCollection.contributionCalendar
  const dniWszystkie = kal.weeks.flatMap((w) => w.contributionDays)
  // serie: najdłuższa i obecna (dzisiejszy dzień bez kontrybucji nie przerywa serii z wczoraj)
  let naj = 0, b = 0
  for (const d of dniWszystkie) { b = d.contributionCount ? b + 1 : 0; naj = Math.max(naj, b) }
  let obecna = 0
  for (let i = dniWszystkie.length - 1; i >= 0; i--) { if (dniWszystkie[i].contributionCount) obecna++; else if (i === dniWszystkie.length - 1) continue; else break }
  const najDzien = dniWszystkie.reduce((a, d) => (d.contributionCount > a.contributionCount ? d : a), { contributionCount: 0, date: '' })
  const gwiazdki = repo.nodes.reduce((a, r) => a + r.stargazerCount, 0)
  const jezyki = {}
  for (const r of repo.nodes) for (const e of r.languages.edges) { const j = (jezyki[e.node.name] ||= { size: 0, color: e.node.color || k.text3 }); j.size += e.size }
  const top = Object.entries(jezyki).sort((a, b) => b[1].size - a[1].size).slice(0, 6), suma = top.reduce((a, [, v]) => a + v.size, 0) || 1
  const max = Math.max(1, ...dniWszystkie.map((d) => d.contributionCount))
  const pole = 15, odst = 4, mx = 48, my = 236
  const wypel = (n) => (n === 0 ? `fill="${k.brak}"` : `fill="${k.live}" fill-opacity="${(0.28 + (n / max) * 0.72).toFixed(2)}"`)
  const tyg = kal.weeks.slice(-53)
  let ostM = -1
  const mies = tyg.map((w, x) => { const m = new Date(w.contributionDays[0].date).getUTCMonth(); if (m !== ostM) { ostM = m; return x > 50 ? '' : `<text x="${mx + x * (pole + odst)}" y="${my - 10}" font-family="${MONO}" font-size="12" fill="${k.text3}">${MIESIACE[m]}</text>` } return '' }).join('')
  const mapa = tyg.map((w, x) => w.contributionDays.map((d) => { const y = (new Date(d.date).getUTCDay() + 6) % 7; return `<rect x="${mx + x * (pole + odst)}" y="${my + y * (pole + odst)}" width="${pole}" height="${pole}" rx="3.5" ${wypel(d.contributionCount)}><title>${d.date}: ${d.contributionCount}</title></rect>` }).join('')).join('')
  const H = my + 7 * (pole + odst) + 120
  let lx = 48
  const pasek = top.map(([, v]) => { const w = (v.size / suma) * (W - 96); const r = `<rect x="${lx.toFixed(1)}" y="${H - 86}" width="${Math.max(2, w - 3).toFixed(1)}" height="12" rx="4" fill="${v.color}"/>`; lx += w; return r }).join('')
  const legenda = top.map(([n, v], i) => `<g transform="translate(${48 + i * 184} ${H - 42})"><circle cx="5" cy="-4" r="5" fill="${v.color}"/><text x="16" y="0" font-family="${MONO}" font-size="13" fill="${k.text2}">${esc(n)} ${Math.round((v.size / suma) * 100)}%</text></g>`).join('')
  const liczba = (v, opis, x, kol = k.text) => `<text x="${x}" y="152" font-family="${SANS}" font-size="40" font-weight="700" fill="${kol}">${v}</text><text x="${x}" y="178" font-family="${SANS}" font-size="15" fill="${k.text3}">${opis}</text>`
  const dz = najDzien.date ? new Date(najDzien.date) : null
  return karta(k, W, H, `Aktywność na GitHubie: ${kal.totalContributions} kontrybucji w roku`, `
  ${liczba(kal.totalContributions, 'kontrybucji w roku', 48)}
  ${liczba(obecna, `${lp(obecna, 'dzień', 'dni', 'dni')} obecnej serii`, 290, obecna ? k.accent : k.text)}
  ${liczba(naj, `${lp(naj, 'dzień', 'dni', 'dni')} najdłuższej serii`, 510)}
  ${liczba(najDzien.contributionCount, dz ? `najlepszy dzień (${dz.getUTCDate()} ${MIESIACE[dz.getUTCMonth()]})` : 'najlepszy dzień', 740)}
  ${liczba(repo.totalCount, `${lp(repo.totalCount, 'repozytorium', 'repozytoria', 'repozytoriów')} · ${gwiazdki} ★`, 980)}
  ${mies}${mapa}
  <text x="48" y="${H - 100}" font-family="${MONO}" font-size="13" fill="${k.text3}">języki w moich repozytoriach</text>
  ${pasek}${legenda}`, { tytul: 'Kod', podtytul: 'Ostatni rok na GitHubie' })
}
async function zdarzenia(login, token) {
  return pobierz(`https://api.github.com/users/${login}/events/public?per_page=40`, { headers: token ? { authorization: `bearer ${token}` } : {} })
}
function temu(d) {
  const m = Math.round((Date.now() - new Date(d)) / 60000)
  if (m < 60) return `${Math.max(1, m)} min temu`
  const g = Math.round(m / 60); if (g < 24) return `${g} godz. temu`
  const dd = Math.round(g / 24); return dd === 1 ? 'wczoraj' : `${dd} ${lp(dd, 'dzień', 'dni', 'dni')} temu`
}
function aktywnosc(k, ev, login, repa) {
  const W = 1200
  const wpisy = []
  for (const e of ev || []) {
    if (e.repo.name === `${login}/${login}`) continue
    const repo = e.repo.name.replace(`${login}/`, '')
    if (e.type === 'PushEvent') for (const c of (e.payload.commits || []).slice(-2).reverse()) wpisy.push(['commit', repo, c.message.split('\n')[0], e.created_at])
    else if (e.type === 'CreateEvent') wpisy.push(['nowe', repo, e.payload.ref_type === 'repository' ? 'nowe repozytorium' : `nowa gałąź ${e.payload.ref || ''}`, e.created_at])
    else if (e.type === 'PullRequestEvent') wpisy.push(['pr', repo, `pull request: ${e.payload.pull_request.title}`, e.created_at])
    else if (e.type === 'ReleaseEvent') wpisy.push(['wydanie', repo, `wydanie ${e.payload.release.tag_name}`, e.created_at])
    if (wpisy.length >= 6) break
  }
  // Brak publicznych zdarzeń z 90 dni: zamiast pustej karty lista repozytoriów z ich ostatnią zmianą.
  if (!wpisy.length && repa) for (const r of repa.filter((r) => !r.fork && r.name !== login).slice(0, 6)) wpisy.push(['repo', r.name, r.description || (r.language ? `projekt w ${r.language}` : 'repozytorium'), r.pushed_at, r.language])
  const lista = wpisy.slice(0, 6)
  const tylkoRepa = lista.length && lista.every((w) => w[0] === 'repo')
  const H = 120 + Math.max(1, lista.length) * 52 + 24
  const kolor = { commit: k.accent, nowe: k.live, pr: k.srednio, wydanie: k.live, repo: k.accent }
  const wiersze = lista.length ? lista.map(([typ, repo, opis, kiedy], i) => { const y = 120 + i * 52; const rx = 80 + Math.min(260, repo.length * 10.5 + 16); return `${i ? `<line x1="48" x2="${W - 48}" y1="${y - 14}" y2="${y - 14}" stroke="${k.linia}"/>` : ''}
    <circle cx="58" cy="${y + 8}" r="6" fill="${kolor[typ]}"/>
    <text x="80" y="${y + 14}" font-family="${MONO}" font-size="16" font-weight="700" fill="${k.text}">${esc(repo.length > 24 ? repo.slice(0, 23) + '…' : repo)}</text>
    <text x="${rx}" y="${y + 14}" font-family="${SANS}" font-size="17" fill="${k.text2}">${esc((() => { const l = lam(opis, 62); return l[0] + (l.length > 1 ? '…' : '') })())}</text>
    <text x="${W - 48}" y="${y + 14}" text-anchor="end" font-family="${MONO}" font-size="14" fill="${k.text3}">${esc(temu(kiedy))}</text>` }).join('')
    : `<text x="48" y="132" font-family="${SANS}" font-size="18" fill="${k.text3}">Na razie nic publicznego. Większość pracy siedzi na moim serwerze.</text>`
  return karta(k, W, H, tylkoRepa ? 'Moje repozytoria na GitHubie' : 'Ostatnia aktywność na GitHubie', wiersze, tylkoRepa ? { tytul: 'Repozytoria', podtytul: 'Publiczne projekty; większość kodu działa na moim serwerze' } : { tytul: 'Ostatnio', podtytul: 'Publiczne commity i repozytoria' })
}

/* ================= o mnie ================= */
function oMnie(k) {
  const W = 1200
  const akapity = [
    'Uczę się na technika informatyka w ZS1 w Mławie. Po lekcjach piszę aplikacje i stawiam pod nie całą infrastrukturę: od routera MikroTik i tuneli, przez kontenery na Proxmoxie, po interfejs w przeglądarce.',
    'Nic tu nie stoi na cudzym hostingu. Każda usługa niżej działa na serwerze u mnie w domu, a liczby na tym profilu są prawdziwe i odświeżają się same.',
  ]
  let y = 128
  const tekst = akapity.map((a) => { const l = lam(a, 100); const o = l.map((x, i) => `<text x="48" y="${y + i * 30}" font-family="${SANS}" font-size="20" fill="${k.text2}">${esc(x)}</text>`).join(''); y += l.length * 30 + 16; return o }).join('')
  const fakty = [['od 2016', 'przy komputerze'], [`${KONTENERY.length}`, 'kontenerów LXC'], [`${PROJEKTY.length}`, 'projektów na żywo'], [`${TITP_PYTANIA}`, 'pytań w ti-tp']]
  const fy = y + 20, fw = (W - 96 - 3 * 16) / 4
  const kafle = fakty.map(([v, o], i) => `<g transform="translate(${48 + i * (fw + 16)} ${fy})"><rect width="${fw}" height="88" rx="16" fill="${k.raise}" stroke="${k.linia}"/><text x="22" y="46" font-family="${SANS}" font-size="30" font-weight="700" fill="${k.accent}">${esc(v)}</text><text x="22" y="70" font-family="${SANS}" font-size="15" fill="${k.text3}">${esc(o)}</text></g>`).join('')
  return karta(k, W, fy + 88 + 40, 'O mnie: uczę się na technika informatyka i sam hostuję swoje aplikacje', tekst + kafle, { tytul: 'O mnie', podtytul: 'Maciej, w sieci MrTost · Mława' })
}

/* ================= quiz dnia ================= */
const LITERY = ['A', 'B', 'C', 'D']
function quizKarta(k, nr, dane) {
  const W = 1200, p = QUIZ[nr]
  const odp = Object.entries((dane.quiz || {})[nr] || {}), dobrze = odp.filter(([, x]) => x.ok).length
  const linie = lam(p.q, 62)
  const ostatni = (dane.ostatnie || []).filter((x) => x.typ === 'quiz').slice(0, 5)
  const yS = 140 + linie.length * 40
  const H = yS + (ostatni.length ? 92 : 44)
  let cx = 48
  const chipy = ostatni.map((o) => { const t = '@' + o.login, w = t.length * 9 + 44; const r = `<g transform="translate(${cx} ${yS + 26})"><rect width="${w}" height="32" rx="16" fill="${k.raise}" stroke="${k.linia}"/><circle cx="18" cy="16" r="5" fill="${o.ok ? k.live : k.off}"/><text x="30" y="21" font-family="${MONO}" font-size="14" fill="${k.text2}">${esc(t)}</text></g>`; cx += w + 8; return cx > W - 300 ? '' : r }).join('')
  return karta(k, W, H, `Quiz INF dnia: ${p.q}`, `
  <text x="${W - 48}" y="60" text-anchor="end" font-family="${MONO}" font-size="14" fill="${k.text3}">pytanie ${nr + 1} z ${QUIZ.length} · nowe o północy</text>
  ${linie.map((l, i) => `<text x="48" y="${146 + i * 40}" font-family="${SANS}" font-size="31" font-weight="700" letter-spacing="-.4" fill="${k.text}">${esc(l)}</text>`).join('')}
  <text x="48" y="${yS + 6}" font-family="${SANS}" font-size="16" fill="${k.text3}">${odp.length ? `Odpowiedziało ${odp.length} ${lp(odp.length, 'osoba', 'osoby', 'osób')} · dobrze ${Math.round((dobrze / odp.length) * 100)}%${ostatni.length ? ' · ostatnio:' : ''}` : 'Bądź pierwszą osobą, która odpowie.'}</text>
  ${chipy}`, { tytul: 'Quiz INF dnia', podtytul: 'Kliknij odpowiedź: otworzy się gotowe zgłoszenie, a bot od razu odpisze, czy dobrze' })
}
function odpowiedzPrzycisk(k, p, i) {
  const W = 590, H = 96
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Odpowiedź ${LITERY[i]}: ${esc(p.a[i])}">
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="${k.bg}" stroke="${k.linia}" stroke-width="1.5"/>
  <rect x="22" y="22" width="52" height="52" rx="14" fill="${k.raise2}" stroke="${k.accent}" stroke-width="1.5"/>
  <text x="48" y="57" text-anchor="middle" font-family="${MONO}" font-size="24" font-weight="800" fill="${k.accent}">${LITERY[i]}</text>
  <text x="94" y="56" font-family="${p.a[i].length < 28 && /[<{/.-]|^\d/.test(p.a[i]) ? MONO : SANS}" font-size="21" font-weight="600" fill="${k.text}">${esc(p.a[i])}</text>
  <path d="M ${W - 46} ${H / 2} h 14 m -6 -6 l 6 6 -6 6" fill="none" stroke="${k.text3}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`
}

/* ================= głosowanie ================= */
function glosowanie(k, dane) {
  const W = 1200, glosy = Object.values(dane.glosy || {}), suma = glosy.length
  const liczby = GLOS_OPCJE.map((o) => [o, glosy.filter((g) => g.opcja === o).length])
  const max = Math.max(0, ...liczby.map(([, n]) => n))
  const H = 120 + GLOS_OPCJE.length * 54 + 44
  const paski = liczby.map(([o, n], i) => {
    const y = 122 + i * 54, prowadzi = n > 0 && n === max, w = suma ? (n / suma) * 760 : 0
    return `<text x="48" y="${y + 25}" font-family="${SANS}" font-size="20" font-weight="${prowadzi ? 700 : 500}" fill="${k.text}">${esc(o)}</text>
      <rect x="230" y="${y + 6}" width="760" height="28" rx="9" fill="${k.raise}"/>
      ${w ? `<rect class="pas" style="animation-delay:${i * 0.08}s" x="230" y="${y + 6}" width="${Math.max(12, w).toFixed(1)}" height="28" rx="9" fill="${prowadzi ? k.accent : k.metal}"/>` : ''}
      <text x="${W - 48}" y="${y + 26}" text-anchor="end" font-family="${MONO}" font-size="17" font-weight="${prowadzi ? 700 : 500}" fill="${prowadzi ? k.accent : k.text2}">${suma ? Math.round((n / suma) * 100) : 0}% · ${n}</text>`
  }).join('')
  return karta(k, W, H, `${GLOS_PYTANIE} ${liczby.map(([o, n]) => `${o}: ${n}`).join(', ')}`, `
  <text x="${W - 48}" y="60" text-anchor="end" font-family="${MONO}" font-size="14" fill="${k.text3}">${suma} ${lp(suma, 'głos', 'głosy', 'głosów')} · jeden na konto</text>
  ${paski}`, { tytul: GLOS_PYTANIE, podtytul: 'Zagłosuj przyciskiem pod spodem. Swój głos możesz zmienić w każdej chwili', styl: '.pas { transform-origin: 230px 0; animation: pas 1s cubic-bezier(.23,1,.32,1) both } @keyframes pas { from { transform: scaleX(0) } }' })
}
function glosPrzycisk(k, o) {
  const W = 228, H = 64
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Głosuj na ${esc(o)}">
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16" fill="${k.raise}" stroke="${k.linia}" stroke-width="1.5"/>
  <text x="${W / 2}" y="${H / 2 + 7}" text-anchor="middle" font-family="${SANS}" font-size="19" font-weight="650" fill="${k.text}"><tspan fill="${k.accent}">+1 </tspan>${esc(o)}</text>
</svg>`
}

/* ================= README ================= */
// Cały README składany z jednego szablonu, bo linki quizu zmieniają się codziennie.
function readme(login, nr) {
  const repo = `${login}/${login}`
  const obraz = (plik, alt, szer = '100%') => `<picture><source media="(prefers-color-scheme: light)" srcset="assets/${plik}-jasny.svg"><img src="assets/${plik}-ciemny.svg" width="${szer}" alt="${esc(alt)}"></picture>`
  const blok = (plik, alt, link) => (link ? `<a href="${link}">${obraz(plik, alt)}</a>` : obraz(plik, alt))
  const p = QUIZ[nr]
  const trescQuiz = 'Kliknij zielony przycisk „Create” (Utwórz zgłoszenie) na dole. Bot w kilka sekund odpisze, czy to dobra odpowiedź, i doda Cię do statystyk na profilu.'
  const trescGlos = 'Kliknij zielony przycisk „Create” (Utwórz zgłoszenie) na dole, żeby oddać głos. Bot go policzy i zamknie zgłoszenie.'
  return `<!-- Ten plik generuje skrypty/generuj.mjs: zmiany wprowadzaj w skrypcie, nie tutaj. -->
${blok('naglowek', 'Maciej Nowakowski (MrTost). Piszę aplikacje i sam je hostuję.', 'https://mrtost.tostprox.xyz')}

<p align="center">
  ${[['portfolio', 'Portfolio', 'https://mrtost.tostprox.xyz'], ['status', 'Status usług', 'https://status.tostprox.xyz'], ['kick', 'Stream na Kicku', 'https://kick.com/mrtost1'], ['kontakt', 'Napisz do mnie', 'https://mrtost.tostprox.xyz/#contact']].map(([id, alt, h]) => `<a href="${h}">${obraz('przycisk-' + id, alt, '24%')}</a>`).join('\n  ')}
</p>

${blok('o-mnie', 'O mnie: uczę się na technika informatyka w ZS1 w Mławie, piszę aplikacje i sam je hostuję na swoim serwerze.')}

${blok('stream', 'Mój stream na Kicku', 'https://kick.com/mrtost1')}

${blok('siec', 'Schemat: jak ruch z internetu trafia do moich kontenerów na Proxmoxie', 'https://mrtost.tostprox.xyz/#lab')}

${blok('homelab', 'Dostępność moich usług z ostatnich 30 dni', 'https://status.tostprox.xyz')}

<p align="center">
  ${PROJEKTY.map((x) => `<a href="${x.url}">${obraz('projekt-' + x.id, `${x.nazwa}: ${x.opis}`, '49%')}</a>`).join('\n  ')}
</p>

${blok('quiz', `Quiz INF dnia: ${p.q}`)}

<p align="center">
  ${p.a.map((_, i) => `<a href="${linkZgloszenia(repo, tytulQuiz(nr, LITERY[i]), trescQuiz)}">${obraz(`odpowiedz-${LITERY[i].toLowerCase()}`, `Odpowiedź ${LITERY[i]}: ${p.a[i]}`, '49%')}</a>`).join('\n  ')}
</p>

${blok('glosowanie', GLOS_PYTANIE)}

<p align="center">
  ${GLOS_OPCJE.map((o) => `<a href="${linkZgloszenia(repo, tytulGlos(o), trescGlos)}">${obraz('glos-' + o.toLowerCase().replace(/[^a-z0-9]+/g, '-'), `Głosuj na ${o}`, '19%')}</a>`).join('\n  ')}
</p>

${blok('warsztat', 'Warsztat: JavaScript, Node.js, React, PHP, SQL, Proxmox, Debian, Nginx, MikroTik, WireGuard')}

${blok('kod', 'Moja aktywność na GitHubie z ostatniego roku')}

${blok('aktywnosc', 'Moja ostatnia aktywność i repozytoria na GitHubie')}

<details>
<summary><b>Jak działa ten profil?</b></summary>
<br>

Każdą grafikę rysuje skrypt z tego repozytorium ([\`skrypty/generuj.mjs\`](skrypty/generuj.mjs)), bez zewnętrznych widgetów. GitHub Actions uruchamia go co godzinę i dane biorą się z:

- **mojego monitora usług** ([status.tostprox.xyz](https://status.tostprox.xyz)): kropki przy kontenerach i paski dostępności,
- **API mojego streamu** ([live.tostprox.xyz](https://live.tostprox.xyz)): karta Kicka i liczba obserwujących,
- **pingu z serwera GitHuba** do każdego projektu przy odświeżeniu,
- **GitHuba**: kalendarz kontrybucji, serie i języki.

Quiz i głosowanie działają na zgłoszeniach (Issues): przycisk otwiera gotowe zgłoszenie, a bot ([\`skrypty/bot.mjs\`](skrypty/bot.mjs)) liczy odpowiedź, odpisuje, zamyka zgłoszenie i przerysowuje karty. Liczy się tytuł zgłoszenia, jeden głos na konto.

</details>
`
}

/* ================= start ================= */
await mkdir(KATALOG, { recursive: true })
const zapisz = (nazwa, svg) => writeFile(path.join(KATALOG, nazwa), svg.replace(/\n\s*\n/g, '\n'))
const dlaMotywow = async (nazwa, fn) => { for (const [m, k] of Object.entries(MOTYWY)) await zapisz(`${nazwa}-${m}.svg`, fn(k)) }
const proba = async (opis, fn) => { try { return await fn() } catch (e) { console.error(`${opis}: ${e.message}`); return null } }

const [status, live] = await Promise.all([proba('status', () => pobierz(STATUS_API)), proba('live', () => pobierz(LIVE_API))])
const uslugi = status ? USLUGI.map((id) => status.services.find((s) => s.id === id)).filter(Boolean) : null
const pomiary = Object.fromEntries(await Promise.all(PROJEKTY.map(async (p) => [p.id, await zmierz(p.url)])))

await dlaMotywow('naglowek', (k) => naglowek(k, { uslugi, since: status && status.since, live }))
for (const [i, p] of PRZYCISKI.entries()) await dlaMotywow(`przycisk-${p.id}`, (k) => przycisk(k, p, i === 0))
await dlaMotywow('stream', (k) => stream(k, live))
await dlaMotywow('siec', (k) => siec(k, status && status.services))
if (status) await dlaMotywow('homelab', (k) => homelab(k, status))
for (const p of PROJEKTY) await dlaMotywow(`projekt-${p.id}`, (k) => projekt(k, p, pomiary[p.id]))
await dlaMotywow('warsztat', (k) => warsztat(k))
await dlaMotywow('o-mnie', (k) => oMnie(k))

// interakcje: quiz dnia i głosowanie (dane zapisuje bot zgłoszeń)
const interakcje = await wczytajDane(), nr = pytanieDnia()
await dlaMotywow('quiz', (k) => quizKarta(k, nr, interakcje))
for (const [i, l] of LITERY.entries()) await dlaMotywow(`odpowiedz-${l.toLowerCase()}`, (k) => odpowiedzPrzycisk(k, QUIZ[nr], i))
await dlaMotywow('glosowanie', (k) => glosowanie(k, interakcje))
for (const o of GLOS_OPCJE) await dlaMotywow(`glos-${o.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, (k) => glosPrzycisk(k, o))

const token = process.env.GITHUB_TOKEN, login = process.env.GITHUB_REPOSITORY_OWNER || process.env.LOGIN || 'MrTost920'
const gh = token ? await proba('kod', () => daneGitHub(login, token)) : null
if (gh || !token) await dlaMotywow('kod', (k) => kod(k, gh))
const ev = await proba('aktywność', () => zdarzenia(login, token))
const repa = await proba('repozytoria', () => pobierz(`https://api.github.com/users/${login}/repos?sort=pushed&per_page=30`, { headers: token ? { authorization: `bearer ${token}` } : {} }))
if (ev || repa) await dlaMotywow('aktywnosc', (k) => aktywnosc(k, ev, login, repa))
await writeFile(path.join(KATALOG, '..', 'README.md'), readme(login, nr))
console.log(`gotowe: status ${status ? 'ok' : 'brak'}, live ${live ? 'ok' : 'brak'}, kod ${gh ? 'ok' : 'zaślepka'}, aktywność ${ev ? ev.length : 'brak'}`)
