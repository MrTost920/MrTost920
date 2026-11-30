// Dane wspólne dla generatora grafik i serwera profil.tostprox.xyz: pytania quizu i opcje głosowania.
// Serwer importuje ten plik, więc nic tu nie może sięgać do dysku ani sieci.

// Adres serwera, który rysuje karty quizu i głosowania na żywo i zapisuje kliknięcia.
export const ADRES = 'https://profil.tostprox.xyz'

// Pytania quizu: własne, krótkie. NIE zmieniaj kolejności ani nie usuwaj (wyniki są zapisane pod numerem pytania);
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
  // od 1.12.2026
  { q: 'Która maska odpowiada prefiksowi /27?', a: ['255.255.255.192', '255.255.255.240', '255.255.255.224', '255.255.255.248'], c: 2, e: '/27 to 27 jedynek w masce: ostatni oktet 11100000 daje 224.' },
  { q: 'Który adres IPv4 należy do puli prywatnej?', a: ['10.20.30.40', '172.32.0.1', '192.169.1.1', '11.0.0.1'], c: 0, e: 'Pule prywatne to 10.0.0.0/8, 172.16.0.0/12 i 192.168.0.0/16. Adres 172.32.0.1 jest już poza nimi.' },
  { q: 'Na którym porcie domyślnie działa HTTPS?', a: ['80', '22', '8080', '443'], c: 3, e: '80 to zwykłe HTTP, 443 to HTTPS, czyli HTTP szyfrowane przez TLS.' },
  { q: 'Który protokół automatycznie przydziela komputerom adresy IP?', a: ['DNS', 'DHCP', 'ARP', 'SNMP'], c: 1, e: 'DHCP przydziela adres, maskę, bramę domyślną i serwery DNS.' },
  { q: 'W której warstwie modelu OSI pracuje zwykły przełącznik (switch)?', a: ['Fizycznej', 'Sieci', 'Łącza danych', 'Transportowej'], c: 2, e: 'Switch przełącza ramki po adresach MAC, czyli w warstwie 2: łącza danych.' },
  { q: 'Na podstawie czego router kieruje pakiety?', a: ['Adresów IP', 'Adresów MAC', 'Numerów portów', 'Nazw komputerów'], c: 0, e: 'Router działa w warstwie sieci i wybiera trasę z tablicy routingu według adresu IP celu.' },
  { q: 'Które polecenie Windows pokaże pełną konfigurację kart sieciowych?', a: ['ping -t', 'netstat -r', 'tracert', 'ipconfig /all'], c: 3, e: 'ipconfig /all pokazuje m.in. adres MAC, IP, maskę, bramę, serwery DNS i dzierżawę DHCP.' },
  { q: 'Do czego służy polecenie tracert (w Linuksie traceroute)?', a: ['Sprawdza wolne miejsce na dysku', 'Pokazuje trasę pakietów do celu', 'Zmienia adres IP karty', 'Czyści pamięć podręczną DNS'], c: 1, e: 'tracert wypisuje kolejne routery na drodze do celu i czas odpowiedzi każdego z nich.' },
  { q: 'Który protokół transportowy nie potwierdza dostarczenia danych?', a: ['TCP', 'HTTP', 'UDP', 'SSH'], c: 2, e: 'UDP wysyła datagramy bez nawiązywania połączenia i bez potwierdzeń, dlatego używają go gry, rozmowy głosowe i DNS.' },
  { q: 'Ilu hostom można przydzielić adresy przy masce 255.255.255.0?', a: ['254', '255', '256', '252'], c: 0, e: 'Maska /24 to 256 adresów, minus adres sieci i rozgłoszeniowy: 254 dla hostów.' },
  { q: 'Która skrętka ma oplot na całym kablu i folię na każdej parze?', a: ['U/UTP', 'F/UTP', 'U/FTP', 'S/FTP'], c: 3, e: 'Przed ukośnikiem jest ekran całego kabla (S = oplot), po nim ekran par (FTP = folia na każdej parze).' },
  { q: 'Jaka jest maksymalna długość kabla kat. 5e w sieci Ethernet?', a: ['50 m', '100 m', '185 m', '500 m'], c: 1, e: 'Dla skrętki w Ethernecie segment może mieć najwyżej 100 m.' },
  { q: 'Który rekord DNS wskazuje adres IPv6 dla nazwy?', a: ['A', 'MX', 'AAAA', 'TXT'], c: 2, e: 'Rekord A przechowuje adres IPv4, a AAAA adres IPv6.' },
  { q: 'Który rekord DNS zamienia adres IP z powrotem na nazwę?', a: ['PTR', 'CNAME', 'NS', 'SOA'], c: 0, e: 'PTR służy do odwrotnego wyszukiwania. Serwery pocztowe sprawdzają go, żeby odsiać spam.' },
  { q: 'Na którym porcie działa DNS?', a: ['143', '67', '110', '53'], c: 3, e: '53 to DNS, 67 serwer DHCP, 110 POP3, a 143 IMAP.' },
  { q: 'Który protokół odbiera pocztę, zostawiając ją na serwerze?', a: ['SMTP', 'IMAP', 'POP3', 'FTP'], c: 1, e: 'IMAP synchronizuje skrzynkę i foldery z serwerem. POP3 zwykle pobiera i usuwa, a SMTP tylko wysyła.' },
  { q: 'Co robi NAT na domowym routerze?', a: ['Szyfruje ruch w sieci Wi-Fi', 'Rejestruje nazwy domen', 'Tłumaczy adresy prywatne na publiczny', 'Blokuje reklamy na stronach'], c: 2, e: 'Dzięki NAT wiele urządzeń z adresami prywatnymi wychodzi do internetu przez jeden adres publiczny.' },
  { q: 'Który standard sieci bezprzewodowej to Wi-Fi 6?', a: ['802.11ax', '802.11ac', '802.11n', '802.11g'], c: 0, e: '802.11n to Wi-Fi 4, 802.11ac to Wi-Fi 5, a 802.11ax to Wi-Fi 6.' },
  { q: 'Które zabezpieczenie sieci Wi-Fi jest najnowsze?', a: ['WEP', 'WPA', 'WPA2', 'WPA3'], c: 3, e: 'WPA3 zastępuje WPA2. WEP łamie się w kilka minut i nie powinien być używany.' },
  { q: 'Ile bitów ma adres MAC?', a: ['32', '48', '64', '128'], c: 1, e: 'Adres MAC ma 48 bitów, zapisywanych jako 6 par cyfr szesnastkowych.' },
  { q: 'Jak skrócić adres IPv6 2001:0db8:0000:0000:0000:0000:0000:0001?', a: ['2001::db8::1', '2001:db8:0:1', '2001:db8::1', '2001:db8:1::'], c: 2, e: 'Zera wiodące w grupie można pominąć, a jeden ciąg zerowych grup zastąpić raz znakami ::.' },
  { q: 'Które polecenie Cisco IOS zapisuje konfigurację na stałe?', a: ['copy running-config startup-config', 'show running-config', 'reload', 'enable secret'], c: 0, e: 'Bieżąca konfiguracja jest w RAM-ie. Kopia do startup-config przetrwa restart urządzenia.' },
  { q: 'Który protokół zapobiega pętlom w sieci przełączników?', a: ['NTP', 'OSPF', 'VRRP', 'STP'], c: 3, e: 'STP (Spanning Tree) wyłącza nadmiarowe łącza, żeby ramki nie krążyły w kółko.' },
  { q: 'Który system plików nie zapisze pliku większego niż 4 GB?', a: ['NTFS', 'FAT32', 'exFAT', 'ext4'], c: 1, e: 'W FAT32 rozmiar pliku jest zapisany na 32 bitach, więc limit to 4 GB minus 1 bajt.' },
  { q: 'Które polecenie Linuksa zmienia właściciela pliku?', a: ['chmod', 'chgrp', 'chown', 'umask'], c: 2, e: 'chown zmienia właściciela (i opcjonalnie grupę), chmod prawa dostępu, a chgrp tylko grupę.' },
  { q: 'W którym pliku Linuksa jest lista kont użytkowników?', a: ['/etc/passwd', '/etc/hosts', '/etc/fstab', '/var/log/auth.log'], c: 0, e: '/etc/passwd zawiera konta, a skróty haseł leżą osobno w /etc/shadow.' },
  { q: 'Które polecenie Linuksa pokaże wolne miejsce na dyskach?', a: ['du -sh', 'uptime', 'free -m', 'df -h'], c: 3, e: 'df pokazuje zajęte i wolne miejsce na systemach plików, a du liczy rozmiar katalogów.' },
  { q: 'Co oznacza znak ~ w ścieżce w powłoce Linuksa?', a: ['Katalog główny /', 'Katalog domowy użytkownika', 'Katalog bieżący', 'Katalog /tmp'], c: 1, e: '~ to skrót do katalogu domowego, np. /home/maciej. Katalog bieżący to kropka.' },
  { q: 'Która rola Windows Server zarządza domeną, kontami i grupami?', a: ['IIS', 'Hyper-V', 'Active Directory', 'WSUS'], c: 2, e: 'AD DS przechowuje konta, grupy i komputery domeny. IIS to serwer WWW, a WSUS rozsyła aktualizacje.' },
  { q: 'Kopia przyrostowa zapisuje pliki zmienione od…', a: ['ostatniej kopii dowolnego typu', 'ostatniej kopii pełnej', 'instalacji systemu', 'zawsze zapisuje wszystkie pliki'], c: 0, e: 'Przyrostowa: od ostatniej kopii, pełnej albo przyrostowej. Różnicowa: zawsze od ostatniej pełnej.' },
  { q: 'Ile dysków potrzeba co najmniej do RAID 5?', a: ['2', '5', '4', '3'], c: 3, e: 'RAID 5 rozkłada dane i sumy kontrolne na co najmniej trzy dyski i przetrwa awarię jednego.' },
  { q: 'Które polecenie Windows sprawdza i naprawia pliki systemowe?', a: ['chkdsk /f', 'sfc /scannow', 'diskpart', 'gpupdate /force'], c: 1, e: 'sfc sprawdza pliki systemu Windows. chkdsk szuka błędów systemu plików na dysku.' },
  { q: 'Którą wtyczkę USB można włożyć dowolną stroną?', a: ['USB-A', 'USB-B', 'USB-C', 'Micro-USB'], c: 2, e: 'USB-C jest symetryczne, więc nie ma „złej strony”.' },
  { q: 'Co robi UEFI (następca BIOS-u)?', a: ['Uruchamia sprzęt i system przy starcie', 'Przechowuje pliki użytkownika', 'Steruje chłodzeniem wodnym', 'Udostępnia drukarki w sieci'], c: 0, e: 'UEFI testuje i inicjuje sprzęt, a potem uruchamia program rozruchowy systemu.' },
  { q: 'Ile bajtów to 1 KiB?', a: ['1000', '8', '1048', '1024'], c: 3, e: 'Przedrostki binarne (KiB, MiB) to potęgi dwójki: 1 KiB = 2^10 = 1024 bajty. 1 kB to 1000 bajtów.' },
  { q: 'Jak zapisać dziesiętne 10 w systemie szesnastkowym?', a: ['10', 'A', 'F', '1010'], c: 1, e: 'Po cyfrze 9 w systemie szesnastkowym są litery A–F, więc 10 to A. 1010 to zapis dwójkowy.' },
  { q: 'Ile wynosi dwójkowe 11111111 w systemie dziesiętnym?', a: ['127', '256', '255', '511'], c: 2, e: 'Osiem jedynek to 2^8 − 1 = 255, czyli największa wartość jednego oktetu.' },
  { q: 'Która właściwość CSS ustawia odstęp między treścią a ramką?', a: ['padding', 'margin', 'border', 'outline'], c: 0, e: 'padding to odstęp wewnątrz ramki, a margin na zewnątrz, od innych elementów.' },
  { q: 'Który selektor CSS wybierze element o id „menu”?', a: ['.menu', '*menu', 'menu', '#menu'], c: 3, e: 'Krzyżyk # wybiera po id, kropka po klasie, a sama nazwa po znaczniku.' },
  { q: 'Który znacznik HTML tworzy odnośnik do innej strony?', a: ['<link>', '<a>', '<href>', '<nav>'], c: 1, e: 'Odnośnik to <a href="…">. Znacznik <link> w nagłówku podpina np. arkusz CSS.' },
  { q: 'Która metoda HTTP wysyła dane formularza w treści żądania?', a: ['GET', 'HEAD', 'POST', 'OPTIONS'], c: 2, e: 'GET dokleja dane do adresu, a POST wysyła je w treści żądania, np. hasła i duże formularze.' },
  { q: 'Który kod HTTP oznacza, że strony nie znaleziono?', a: ['404', '301', '200', '500'], c: 0, e: '200 to sukces, 301 stałe przekierowanie, 404 brak strony, a 500 błąd serwera.' },
  { q: 'Jakim znakiem zaczyna się nazwa zmiennej w PHP?', a: ['@', '&', '#', '$'], c: 3, e: 'Każda zmienna w PHP zaczyna się od $, np. $imie.' },
  { q: 'Która klauzula SQL filtruje grupy po GROUP BY?', a: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], c: 1, e: 'WHERE filtruje wiersze przed grupowaniem, a HAVING grupy po nim, np. HAVING COUNT(*) > 2.' },
  { q: 'Która funkcja SQL policzy wiersze?', a: ['SUM()', 'AVG()', 'COUNT()', 'MAX()'], c: 2, e: 'COUNT liczy wiersze, SUM dodaje wartości, AVG liczy średnią, a MAX szuka największej.' },
  { q: 'Co gwarantuje klucz główny (PRIMARY KEY)?', a: ['Unikalne wartości bez NULL', 'Szyfrowanie danych', 'Szybszą kopię zapasową', 'Sortowanie wyników'], c: 0, e: 'Klucz główny jednoznacznie wskazuje wiersz, więc wartość nie może się powtórzyć ani być pusta.' },
  { q: 'Które polecenie SQL zmienia dane w istniejących wierszach?', a: ['INSERT', 'SELECT', 'ALTER', 'UPDATE'], c: 3, e: 'UPDATE zmienia wartości w wierszach, a ALTER zmienia strukturę tabeli.' },
  { q: 'Co zwróci w JavaScript wyrażenie typeof []?', a: ['"array"', '"object"', '"list"', '"undefined"'], c: 1, e: 'Tablica jest w JavaScript obiektem. Żeby sprawdzić, czy coś jest tablicą, użyj Array.isArray().' },
  { q: 'Który operator JavaScript porównuje wartość i typ?', a: ['==', '=', '===', '!='], c: 2, e: '=== nie zamienia typów: 1 === "1" daje false, a 1 == "1" daje true.' },
  { q: 'Która metoda JavaScript znajdzie element po id?', a: ['getElementById()', 'querySelectorAll()', 'getElementsByName()', 'createElement()'], c: 0, e: 'document.getElementById("menu") zwraca jeden element o tym id albo null.' },
  { q: 'Co oznacza skrót CRUD?', a: ['Create, Remove, Undo, Deploy', 'Copy, Run, Upload, Download', 'Code, Review, Upload, Deploy', 'Create, Read, Update, Delete'], c: 3, e: 'CRUD to cztery podstawowe operacje na danych: dodanie, odczyt, zmiana i usunięcie.' },
  { q: 'Który format zapisuje zdjęcia z kompresją stratną?', a: ['PNG', 'JPG', 'BMP', 'SVG'], c: 1, e: 'JPG gubi część szczegółów, żeby plik był mały. PNG i BMP są bezstratne, a SVG to grafika wektorowa.' },
  { q: 'Która jednostka CSS zależy od czcionki elementu html?', a: ['px', 'em', 'rem', 'vh'], c: 2, e: 'rem liczy się od rozmiaru czcionki elementu html, em od rodzica, a vh od wysokości okna.' },
  { q: 'Do czego służy atrybut alt w znaczniku <img>?', a: ['Tekst zastępczy obrazu', 'Szerokość obrazu', 'Adres pliku obrazu', 'Tytuł całej strony'], c: 0, e: 'alt czytają czytniki ekranu i widać go, gdy obraz się nie wczyta.' },
]

// Głosowanie na stream. Identyfikatory w adresach (slug) nie mogą się zmieniać.
export const GLOS_PYTANIE = 'W co mam zagrać na następnym streamie?'
export const GLOS_OPCJE = ['CS2', 'Minecraft', 'Roblox', 'VALORANT', 'GTA RP']
export const slug = (o) => o.toLowerCase().replace(/[^a-z0-9]+/g, '-')

// Numer dnia (dzień w Polsce), z którego wynika pytanie quizu.
export function dzisPL(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d).map((x) => [x.type, x.value]))
  return Math.floor(Date.UTC(+p.year, +p.month - 1, +p.day) / 864e5)
}
// Pytania idą po kolei od 19.11.2026 (dzień pytania 1). Dopisanie nowych na końcu nie zmienia dzisiejszego.
const START = Date.UTC(2026, 10, 19) / 864e5
export const pytanieDnia = (d) => (((dzisPL(d) - START) % QUIZ.length) + QUIZ.length) % QUIZ.length
