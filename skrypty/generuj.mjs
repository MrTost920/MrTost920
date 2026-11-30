// Generuje grafiki profilu GitHub (każda w wersji ciemnej i jasnej) do katalogu assets/:
//   naglowek-*.svg  – nagłówek z animowaną konsolą i „szafą” kontenerów Proxmoxa
//   homelab-*.svg   – stan usług na żywo z https://status.tostprox.xyz/api/services (ostatnie 30 dni)
//   kod-*.svg       – aktywność na GitHubie (GraphQL); tylko gdy jest GITHUB_TOKEN, inaczej karta-zaślepka
// Bez zależności: Node 20+ (fetch i Intl są wbudowane). Uruchamia go workflow .github/workflows/odswiez.yml.
import { writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const KATALOG = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets')
const STATUS_API = 'https://status.tostprox.xyz/api/services'
// Usługi pokazywane na profilu (identyfikatory z monitora). Kolejność = kolejność wierszy.
const USLUGI = ['poczta', 'stream', 'duckcord', 'panel', 'minecraft']
// Dni sprzed tej daty pokazujemy jako „brak danych” (np. monitor Minecrafta działał źle do 29.11.2026).
const LICZ_OD = { minecraft: '2026-11-30' }
// Kontenery w „szafie” na nagłówku (stan z `pct list`). Zmień, gdy dojdzie albo zniknie kontener.
const KONTENERY = [[100, 'pi-hole'], [102, 'strony'], [103, 'gamepanel'], [104, 'duckcord'], [106, 'poczta'], [107, 'pulpit'], [108, 'linux'], [111, 'calagopus']]

const MOTYWY = {
  ciemny: { bg: '#0c0a09', raise: '#14110f', raise2: '#1b1714', linia: '#2a241f', text: '#f6f0e9', text2: '#b3a99e', text3: '#877c71', accent: '#f39a3d', accentHi: '#f8b366', live: '#5ad08f', off: '#f27c6e', brak: '#241f1b', srednio: '#e2a84a' },
  jasny: { bg: '#faf6f1', raise: '#ffffff', raise2: '#f3ece4', linia: '#e4d9cc', text: '#1f1712', text2: '#5c5047', text3: '#857669', accent: '#c96a12', accentHi: '#e07f1f', live: '#1f8f55', off: '#c8473a', brak: '#ece3d8', srednio: '#b7791f' },
}
const SANS = "'Segoe UI', Inter, -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif"
const MONO = "ui-monospace, SFMono-Regular, 'Cascadia Mono', Consolas, Menlo, monospace"
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const czasPL = (d) => new Intl.DateTimeFormat('pl-PL', { timeZone: 'Europe/Warsaw', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(d)

/* ---------------- nagłówek ---------------- */
function naglowek(k) {
  const W = 1200, H = 360
  const rackX = 832, rackY = 30, rackW = 320, slotH = 24, gap = 6
  const sloty = KONTENERY.map(([id, nazwa], i) => {
    const y = rackY + 44 + i * (slotH + gap)
    return `<g transform="translate(${rackX + 18} ${y})">
      <rect width="${rackW - 36}" height="${slotH}" rx="5" fill="${k.raise2}" stroke="${k.linia}"/>
      <text x="12" y="16.5" font-family="${MONO}" font-size="13" fill="${k.text3}">CT ${id}</text>
      <text x="72" y="16.5" font-family="${MONO}" font-size="13" fill="${k.text2}">${esc(nazwa)}</text>
      <circle class="led" style="animation-delay:${(i * 0.37) % 2.2}s" cx="${rackW - 64}" cy="12" r="3.5" fill="${k.live}"/>
      <circle class="led2" style="animation-delay:${(i * 0.61) % 1.7}s" cx="${rackW - 50}" cy="12" r="3.5" fill="${k.accent}"/>
    </g>`
  }).join('')
  const rackH = 44 + KONTENERY.length * (slotH + gap) + 30
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Maciej Nowakowski (MrTost). Piszę aplikacje i sam je hostuję.">
  <style>
    .kursor { animation: miga 1.1s steps(1) infinite }
    @keyframes miga { 50% { opacity: 0 } }
    .pisz { animation: pisz .9s steps(6) .4s both }
    @keyframes pisz { from { width: 0 } to { width: 76px } }
    .wjedz { animation: wjedz .9s cubic-bezier(.23,1,.32,1) both }
    .w1 { animation-delay: 1.5s } .w2 { animation-delay: 1.7s } .w3 { animation-delay: 1.9s }
    @keyframes wjedz { from { opacity: 0; transform: translateY(10px) } }
    .led { animation: led 2.2s ease-in-out infinite }
    .led2 { animation: led 1.7s steps(2) infinite }
    @keyframes led { 50% { opacity: .25 } }
    @media (prefers-reduced-motion: reduce) { .kursor, .pisz, .wjedz, .led, .led2 { animation: none } }
  </style>
  <rect width="${W}" height="${H}" rx="22" fill="${k.bg}"/>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="none" stroke="${k.linia}"/>
  <defs><clipPath id="klip"><rect class="pisz" x="222" y="60" width="76" height="30"/></clipPath></defs>
  <text x="48" y="82" font-family="${MONO}" font-size="18" fill="${k.text3}"><tspan fill="${k.live}">maciej@tostprox</tspan>:~$</text>
  <g clip-path="url(#klip)"><text x="222" y="82" font-family="${MONO}" font-size="18" fill="${k.text}">whoami</text></g>
  <rect class="kursor" x="292" y="67" width="10" height="19" fill="${k.accent}"/>
  <g class="wjedz w1"><text x="46" y="158" font-family="${SANS}" font-size="56" font-weight="700" letter-spacing="-1.5" fill="${k.text}">Maciej Nowakowski</text></g>
  <g class="wjedz w2"><text x="48" y="200" font-family="${SANS}" font-size="24" fill="${k.text2}">MrTost · technik informatyk, ZS1 Mława</text></g>
  <g class="wjedz w3">
    <text x="48" y="268" font-family="${SANS}" font-size="30" font-weight="600" letter-spacing="-.5" fill="${k.text}">Piszę aplikacje i <tspan fill="${k.accent}">sam je hostuję.</tspan></text>
    <text x="48" y="302" font-family="${MONO}" font-size="15" fill="${k.text3}">Node.js · React · PHP · SQL · Linux · Proxmox · sieci</text>
  </g>
  <g>
    <rect x="${rackX}" y="${rackY}" width="${rackW}" height="${rackH}" rx="14" fill="${k.raise}" stroke="${k.linia}"/>
    <text x="${rackX + 18}" y="${rackY + 28}" font-family="${MONO}" font-size="13" font-weight="600" fill="${k.text2}">tostprox · Proxmox VE 9.2</text>
    <circle cx="${rackX + rackW - 26}" cy="${rackY + 24}" r="5" fill="${k.live}"><animate attributeName="opacity" values="1;.35;1" dur="2.4s" repeatCount="indefinite"/></circle>
    ${sloty}
    <text x="${rackX + 18}" y="${rackY + rackH - 12}" font-family="${MONO}" font-size="12" fill="${k.text3}">Ryzen 7 5700G · 32 GB · ${KONTENERY.length} × LXC</text>
  </g>
</svg>`
}

/* ---------------- homelab na żywo ---------------- */
async function stanUslug() {
  const r = await fetch(STATUS_API, { headers: { 'user-agent': 'github-profile-card' }, signal: AbortSignal.timeout(15000) })
  if (!r.ok) throw new Error(`status API: HTTP ${r.status}`)
  return r.json()
}
function homelab(k, dane) {
  const W = 1200, wiersz = 76, gora = 112
  const uslugi = USLUGI.map((id) => dane.services.find((s) => s.id === id)).filter(Boolean)
  const H = gora + uslugi.length * wiersz + 56
  const pasekX = 610, pasekW = 400, dni = 30, przerwa = 3, sztabka = (pasekW - przerwa * (dni - 1)) / dni
  const kolor = (h) => (!h.total ? k.brak : h.ok / h.total >= 0.99 ? k.live : h.ok / h.total >= 0.9 ? k.srednio : k.off)
  const wiersze = uslugi.map((s, i) => {
    const y = gora + i * wiersz
    const hist = s.history.slice(-dni).map((h) => (LICZ_OD[s.id] && h.day < LICZ_OD[s.id] ? { day: h.day, ok: 0, total: 0 } : h))
    const zDanymi = hist.filter((h) => h.total)
    const proc = zDanymi.length ? (zDanymi.reduce((a, h) => a + h.ok, 0) / zDanymi.reduce((a, h) => a + h.total, 0)) * 100 : null
    const dziala = s.status === 'up'
    const bars = hist.map((h, j) => `<rect x="${(pasekX + j * (sztabka + przerwa)).toFixed(1)}" y="${y + 14}" width="${sztabka.toFixed(1)}" height="30" rx="2.5" fill="${kolor(h)}"><title>${esc(h.day)}: ${h.total ? ((h.ok / h.total) * 100).toFixed(1) + '%' : 'brak danych'}</title></rect>`).join('')
    return `<g>
      ${i ? `<line x1="48" x2="${W - 48}" y1="${y - 8}" y2="${y - 8}" stroke="${k.linia}"/>` : ''}
      <circle cx="58" cy="${y + 22}" r="7" fill="${dziala ? k.live : k.off}"/>
      ${dziala ? `<circle cx="58" cy="${y + 22}" r="7" fill="none" stroke="${k.live}" stroke-width="2"><animate attributeName="r" values="7;15" dur="2.2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;0" dur="2.2s" repeatCount="indefinite"/></circle>` : ''}
      <text x="82" y="${y + 29}" font-family="${SANS}" font-size="23" font-weight="600" fill="${k.text}">${esc(s.name)}</text>
      <text x="82" y="${y + 54}" font-family="${MONO}" font-size="15" fill="${k.text3}">${esc(s.address)} · ${dziala ? (s.ms != null ? s.ms + ' ms' : 'działa') : 'nie odpowiada'}</text>
      ${bars}
      <text x="${W - 48}" y="${y + 33}" text-anchor="end" font-family="${SANS}" font-size="24" font-weight="700" fill="${proc == null ? k.text3 : proc >= 99 ? k.live : proc >= 90 ? k.srednio : k.off}">${proc == null ? '—' : proc.toFixed(proc >= 99.95 ? 0 : 2).replace('.', ',') + '%'}</text>
      <text x="${W - 48}" y="${y + 54}" text-anchor="end" font-family="${MONO}" font-size="13" fill="${k.text3}">30 dni</text>
    </g>`
  }).join('')
  const ileDziala = uslugi.filter((s) => s.status === 'up').length
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Homelab na żywo: działa ${ileDziala} z ${uslugi.length} usług">
  <rect width="${W}" height="${H}" rx="22" fill="${k.bg}"/>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="none" stroke="${k.linia}"/>
  <text x="48" y="58" font-family="${SANS}" font-size="30" font-weight="700" letter-spacing="-.5" fill="${k.text}">Homelab na żywo</text>
  <text x="48" y="86" font-family="${SANS}" font-size="17" fill="${k.text2}">Działa <tspan font-weight="700" fill="${ileDziala === uslugi.length ? k.live : k.srednio}">${ileDziala} z ${uslugi.length}</tspan> usług · sprawdzane co minutę z mojego monitora</text>
  <text x="${pasekX}" y="86" font-family="${MONO}" font-size="13" fill="${k.text3}">ostatnie 30 dni →</text>
  ${wiersze}
  <text x="48" y="${H - 24}" font-family="${MONO}" font-size="13" fill="${k.text3}">stan z ${esc(czasPL(new Date(dane.checkedAt)))} · status.tostprox.xyz</text>
  <g transform="translate(${W - 48} ${H - 28})" font-family="${MONO}" font-size="12" fill="${k.text3}" text-anchor="end">
    <text x="0" y="4">brak danych</text><rect x="-104" y="-6" width="12" height="12" rx="2" fill="${k.brak}"/>
    <text x="-116" y="4">awaria</text><rect x="-176" y="-6" width="12" height="12" rx="2" fill="${k.off}"/>
    <text x="-188" y="4">przerwy</text><rect x="-256" y="-6" width="12" height="12" rx="2" fill="${k.srednio}"/>
    <text x="-268" y="4">działa</text><rect x="-326" y="-6" width="12" height="12" rx="2" fill="${k.live}"/>
  </g>
</svg>`
}

/* ---------------- aktywność na GitHubie ---------------- */
async function daneGitHub(login, token) {
  const zapytanie = `query($login: String!) { user(login: $login) {
    repositories(ownerAffiliations: OWNER, isFork: false, first: 100, privacy: PUBLIC) { totalCount nodes { stargazerCount languages(first: 8, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name color } } } } }
    contributionsCollection { totalCommitContributions contributionCalendar { totalContributions weeks { contributionDays { contributionCount date } } } }
  } }`
  const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'github-profile-card' }, body: JSON.stringify({ query: zapytanie, variables: { login } }) })
  const j = await r.json()
  if (!r.ok || j.errors) throw new Error('GraphQL: ' + JSON.stringify(j.errors || r.status))
  return j.data.user
}
function kod(k, u) {
  const W = 1200, H = 300
  if (!u) return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="140" viewBox="0 0 ${W} 140"><rect width="${W}" height="140" rx="22" fill="${k.bg}" stroke="${k.linia}"/><text x="48" y="78" font-family="${SANS}" font-size="20" fill="${k.text2}">Aktywność na GitHubie pojawi się po pierwszym uruchomieniu workflow „Odśwież profil”.</text></svg>`
  const repo = u.repositories, kal = u.contributionsCollection.contributionCalendar
  const gwiazdki = repo.nodes.reduce((a, r) => a + r.stargazerCount, 0)
  const jezyki = {}
  for (const r of repo.nodes) for (const e of r.languages.edges) { const j = (jezyki[e.node.name] ||= { size: 0, color: e.node.color || k.text3 }); j.size += e.size }
  const top = Object.entries(jezyki).sort((a, b) => b[1].size - a[1].size).slice(0, 6), suma = top.reduce((a, [, v]) => a + v.size, 0) || 1
  // mapa ostatnich 26 tygodni
  const tyg = kal.weeks.slice(-26), max = Math.max(1, ...tyg.flatMap((w) => w.contributionDays.map((d) => d.contributionCount)))
  const pole = 13, odst = 4, mapaX = 560, mapaY = 92
  const poziom = (n) => (n === 0 ? `fill="${k.brak}"` : `fill="${k.live}" fill-opacity="${(0.3 + (n / max) * 0.7).toFixed(2)}"`)
  const mapa = tyg.map((w, x) => w.contributionDays.map((d) => { const y = new Date(d.date).getUTCDay(); return `<rect x="${mapaX + x * (pole + odst)}" y="${mapaY + ((y + 6) % 7) * (pole + odst)}" width="${pole}" height="${pole}" rx="3" ${poziom(d.contributionCount)}><title>${d.date}: ${d.contributionCount}</title></rect>` }).join('')).join('')
  let x = 48
  const pasek = top.map(([n, v]) => { const w = (v.size / suma) * 440; const r = `<rect x="${x.toFixed(1)}" y="214" width="${Math.max(2, w - 3).toFixed(1)}" height="12" rx="3" fill="${v.color}"/>`; x += w; return r }).join('')
  const legenda = top.map(([n, v], i) => `<g transform="translate(${48 + (i % 3) * 150} ${248 + Math.floor(i / 3) * 24})"><circle cx="5" cy="-4" r="5" fill="${v.color}"/><text x="16" y="0" font-family="${MONO}" font-size="13" fill="${k.text2}">${esc(n)} ${Math.round((v.size / suma) * 100)}%</text></g>`).join('')
  const liczba = (v, opis, xx) => `<text x="${xx}" y="118" font-family="${SANS}" font-size="40" font-weight="700" fill="${k.text}">${v}</text><text x="${xx}" y="144" font-family="${SANS}" font-size="15" fill="${k.text3}">${opis}</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Aktywność na GitHubie: ${kal.totalContributions} kontrybucji w roku">
  <rect width="${W}" height="${H}" rx="22" fill="${k.bg}"/>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="none" stroke="${k.linia}"/>
  <text x="48" y="58" font-family="${SANS}" font-size="30" font-weight="700" letter-spacing="-.5" fill="${k.text}">Kod</text>
  ${liczba(kal.totalContributions, 'kontrybucji w roku', 48)}
  ${liczba(repo.totalCount, 'repozytoriów', 250)}
  ${liczba(gwiazdki, 'gwiazdek', 420)}
  <text x="48" y="200" font-family="${MONO}" font-size="13" fill="${k.text3}">języki w moich repozytoriach</text>
  ${pasek}${legenda}
  <text x="${mapaX}" y="72" font-family="${MONO}" font-size="13" fill="${k.text3}">ostatnie pół roku</text>
  ${mapa}
</svg>`
}

/* ---------------- start ---------------- */
await mkdir(KATALOG, { recursive: true })
const zapisz = (nazwa, svg) => writeFile(path.join(KATALOG, nazwa), svg.replace(/\n\s*\n/g, '\n'))
for (const [m, k] of Object.entries(MOTYWY)) await zapisz(`naglowek-${m}.svg`, naglowek(k))

try {
  const dane = await stanUslug()
  for (const [m, k] of Object.entries(MOTYWY)) await zapisz(`homelab-${m}.svg`, homelab(k, dane))
  console.log('homelab: ok')
} catch (e) { console.error('homelab pominięty (zostaje poprzednia grafika):', e.message) }

const token = process.env.GITHUB_TOKEN, login = process.env.GITHUB_REPOSITORY_OWNER || process.env.LOGIN
let u = null
if (token && login) { try { u = await daneGitHub(login, token); console.log('kod: ok') } catch (e) { console.error('kod pominięty:', e.message) } }
if (u || !token) for (const [m, k] of Object.entries(MOTYWY)) await zapisz(`kod-${m}.svg`, kod(k, u))
