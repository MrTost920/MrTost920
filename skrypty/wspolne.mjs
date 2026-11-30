// Dane wspólne dla generatora grafik i bota zgłoszeń: pytania quizu, opcje głosowania, plik z wynikami.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

export const KORZEN = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const PLIK = path.join(KORZEN, 'dane', 'interakcje.json')

// Pytania quizu: własne, krótkie. NIE zmieniaj kolejności ani nie usuwaj (numer pytania jest w tytułach zgłoszeń);
// nowe dopisuj na końcu. c = indeks poprawnej odpowiedzi.
export const QUIZ = [
  { q: 'Jaki jest adres rozgłoszeniowy podsieci 192.168.88.0/26?', a: ['192.168.88.255', '192.168.88.63', '192.168.88.64', '192.168.88.127'], c: 1, e: 'Maska /26 daje bloki po 64 adresy: 0–63. Ostatni adres bloku, .63, to adres rozgłoszeniowy.' },
  { q: 'Które polecenie Linuksa pokaże nasłuchujące porty razem z procesami?', a: ['ss -tulpn', 'ip route show', 'chmod 755 -R', 'systemctl list-timers'], c: 0, e: 'ss zastąpiło netstat: t i u to TCP i UDP, l nasłuchujące, p procesy, n numery portów.' },
  { q: 'Które złączenie SQL zwróci wszystkie wiersze z lewej tabeli?', a: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'RIGHT JOIN'], c: 1, e: 'LEFT JOIN zachowuje każdy wiersz lewej tabeli; brak dopasowania po prawej daje NULL.' },
  { q: 'Który standard opisuje znakowanie ramek VLAN na łączach trunk?', a: ['IEEE 802.3af', 'IEEE 802.11ax', 'IEEE 802.1Q', 'IEEE 802.1X'], c: 2, e: '802.1Q dopisuje do ramki 4-bajtowy znacznik z numerem VLAN.' },
  { q: 'Co zwykle oznacza błąd HTTP 502 Bad Gateway na reverse proxy?', a: ['Klient nie ma internetu', 'Brak pliku CSS', 'Serwer za proxy nie odpowiada poprawnie', 'Za dużo zapytań od klienta'], c: 2, e: 'Proxy działa, ale usługa za nim nie odpowiedziała albo jest wyłączona.' },
  { q: 'Ilu hostom można przydzielić adresy w podsieci /28?', a: ['16', '14', '30', '12'], c: 1, e: '/28 to 16 adresów, minus adres sieci i rozgłoszeniowy: 14 dla hostów.' },
  { q: 'Na którym porcie domyślnie działa SSH?', a: ['21', '23', '22', '25'], c: 2, e: '21 to FTP, 23 Telnet, 25 SMTP, a SSH to port 22.' },
  { q: 'Który rekord DNS wskazuje serwer poczty dla domeny?', a: ['A', 'CNAME', 'PTR', 'MX'], c: 3, e: 'MX (mail exchanger) mówi, który serwer przyjmuje pocztę domeny.' },
  { q: 'Plik ma prawa 640. Co może z nim zrobić grupa?', a: ['Tylko czytać', 'Czytać i zapisywać', 'Nic', 'Wszystko'], c: 0, e: '6 = rw- dla właściciela, 4 = r-- dla grupy, 0 = --- dla pozostałych.' },
  { q: 'Który poziom RAID to lustrzane kopie na dwóch dyskach?', a: ['RAID 0', 'RAID 1', 'RAID 5', 'RAID 10'], c: 1, e: 'RAID 1 zapisuje to samo na obu dyskach. RAID 0 tylko dzieli dane i nie chroni przed awarią.' },
  { q: 'Ile bitów ma adres IPv4?', a: ['32', '48', '64', '128'], c: 0, e: 'IPv4 ma 32 bity (4 oktety), MAC 48 bitów, a IPv6 128 bitów.' },
  { q: 'Które polecenie SQL usuwa tabelę razem z jej strukturą?', a: ['DELETE FROM', 'TRUNCATE TABLE', 'DROP TABLE', 'ALTER TABLE'], c: 2, e: 'DELETE i TRUNCATE usuwają tylko wiersze, DROP TABLE usuwa całą tabelę.' },
  { q: 'Który protokół zamienia adres IP na adres MAC w sieci lokalnej?', a: ['DNS', 'ARP', 'DHCP', 'ICMP'], c: 1, e: 'ARP pyta w sieci lokalnej, kto ma dany adres IP, i zapamiętuje jego MAC.' },
  { q: 'Który znacznik HTML5 oznacza główną treść strony?', a: ['<main>', '<body>', '<section>', '<article>'], c: 0, e: '<main> występuje raz na stronie i zawiera jej główną treść.' },
]

// Głosowanie na stream: stałe identyfikatory (są w tytułach zgłoszeń).
export const GLOS_PYTANIE = 'W co mam zagrać na następnym streamie?'
export const GLOS_OPCJE = ['CS2', 'Minecraft', 'Roblox', 'VALORANT', 'GTA RP']

// Numer dnia (dzień w Polsce), z którego wynika pytanie quizu.
export function dzisPL() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map((x) => [x.type, x.value]))
  return Math.floor(Date.UTC(+p.year, +p.month - 1, +p.day) / 864e5)
}
export const pytanieDnia = () => dzisPL() % QUIZ.length

export async function wczytajDane() {
  try { return JSON.parse(await readFile(PLIK, 'utf8')) } catch { return { glosy: {}, quiz: {}, ostatnie: [] } }
}
export async function zapiszDane(d) {
  await mkdir(path.dirname(PLIK), { recursive: true })
  await writeFile(PLIK, JSON.stringify(d, null, 2) + '\n')
}

// Linki do gotowych zgłoszeń (tytuł w ustalonym formacie, który rozpoznaje bot).
export const linkZgloszenia = (repo, tytul, tresc) => `https://github.com/${repo}/issues/new?title=${encodeURIComponent(tytul)}&body=${encodeURIComponent(tresc)}`
export const tytulQuiz = (nr, litera) => `Quiz ${nr + 1}: ${litera}`
export const tytulGlos = (opcja) => `Głos: ${opcja}`
