// Bot zgłoszeń profilu: liczy odpowiedzi w quizie i głosy na stream, odpisuje i zamyka zgłoszenie.
// Uruchamia go workflow .github/workflows/interakcja.yml przy każdym nowym zgłoszeniu.
// Treść od odwiedzających czytamy tylko z pliku zdarzenia (GITHUB_EVENT_PATH), nigdy nie trafia do powłoki.
// Zgłoszenia z innym tytułem zostawiamy w spokoju.
import { readFile } from 'node:fs/promises'
import { QUIZ, GLOS_OPCJE, wczytajDane, zapiszDane } from './wspolne.mjs'

const LITERY = ['A', 'B', 'C', 'D']
const zdarzenie = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, 'utf8'))
const zg = zdarzenie.issue, repo = zdarzenie.repository.full_name, token = process.env.GITHUB_TOKEN
if (!zg || zg.user.type === 'Bot') process.exit(0)
const login = zg.user.login, tytul = String(zg.title || '').trim().slice(0, 100)

async function api(sciezka, metoda, cialo) {
  const r = await fetch(`https://api.github.com/repos/${repo}/issues/${zg.number}${sciezka}`, { method: metoda, headers: { authorization: `bearer ${token}`, accept: 'application/vnd.github+json', 'content-type': 'application/json', 'user-agent': 'profil-bot' }, body: JSON.stringify(cialo) })
  if (!r.ok) console.error(`${metoda} ${sciezka}: HTTP ${r.status}`)
}
const odpisz = async (tekst) => { await api('/comments', 'POST', { body: tekst }); await api('', 'PATCH', { state: 'closed', state_reason: 'completed' }) }

const dane = await wczytajDane()
dane.glosy ||= {}; dane.quiz ||= {}; dane.ostatnie ||= []
const teraz = new Date().toISOString()
let m

if ((m = /^quiz\s*(\d{1,3})\s*[:\-]?\s*([abcd])$/i.exec(tytul))) {
  const nr = +m[1] - 1, i = LITERY.indexOf(m[2].toUpperCase()), p = QUIZ[nr]
  if (!p) { await odpisz('Nie znam takiego pytania. Kliknij odpowiedź prosto z [mojego profilu](https://github.com/' + repo.split('/')[0] + ').'); process.exit(0) }
  const odp = (dane.quiz[nr] ||= {})
  const powtorka = Boolean(odp[login])
  const ok = i === p.c
  if (!powtorka) odp[login] = { odp: LITERY[i], ok, t: teraz }
  dane.ostatnie = [{ login, typ: 'quiz', ok, t: teraz }, ...dane.ostatnie.filter((x) => !(x.login === login && x.typ === 'quiz'))].slice(0, 30)
  await zapiszDane(dane)
  const wszyscy = Object.values(odp), dobrze = wszyscy.filter((x) => x.ok).length
  await odpisz([
    ok ? `### Dobrze, @${login}! ✅` : `### Niestety, @${login}. Poprawna odpowiedź to ${LITERY[p.c]}.`,
    '',
    `> ${p.q}`,
    `> **${LITERY[p.c]}. ${p.a[p.c]}**`,
    '',
    p.e,
    '',
    powtorka ? '_To pytanie masz już za sobą, więc do statystyk liczy się Twoja pierwsza odpowiedź._' : `Na to pytanie ${wszyscy.length === 1 ? 'odpowiedziała już 1 osoba' : `odpowiedziało już ${wszyscy.length} ${wszyscy.length % 10 >= 2 && wszyscy.length % 10 <= 4 && (wszyscy.length % 100 < 12 || wszyscy.length % 100 > 14) ? 'osoby' : 'osób'}`}, dobrze ${Math.round((dobrze / wszyscy.length) * 100)}%.`,
    '',
    'Jutro nowe pytanie. Więcej takich (prawie tysiąc) jest na [ti-tp.tostprox.xyz](https://ti-tp.tostprox.xyz).',
  ].join('\n'))
} else if ((m = /^g[łl]os\s*[:\-]?\s*(.+)$/i.exec(tytul))) {
  const opcja = GLOS_OPCJE.find((o) => o.toLowerCase() === m[1].trim().toLowerCase())
  if (!opcja) { await odpisz(`Nie ma takiej opcji. Do wyboru: ${GLOS_OPCJE.join(', ')}.`); process.exit(0) }
  const poprzedni = dane.glosy[login]
  dane.glosy[login] = { opcja, t: teraz }
  dane.ostatnie = [{ login, typ: 'glos', opcja, t: teraz }, ...dane.ostatnie.filter((x) => !(x.login === login && x.typ === 'glos'))].slice(0, 30)
  await zapiszDane(dane)
  const ile = Object.values(dane.glosy).filter((g) => g.opcja === opcja).length
  await odpisz([
    poprzedni && poprzedni.opcja !== opcja ? `Zmieniłem Twój głos z **${poprzedni.opcja}** na **${opcja}**, @${login}. 🎮` : `Dzięki za głos na **${opcja}**, @${login}! 🎮`,
    '',
    `${opcja} ma teraz ${ile} ${ile === 1 ? 'głos' : ile % 10 >= 2 && ile % 10 <= 4 && (ile % 100 < 12 || ile % 100 > 14) ? 'głosy' : 'głosów'}. Wyniki zobaczysz na profilu za minutę.`,
    '',
    'Wpadnij na stream: [kick.com/mrtost1](https://kick.com/mrtost1).',
  ].join('\n'))
} else {
  console.log('To nie quiz ani głos, zostawiam zgłoszenie.')
}
