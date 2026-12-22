# Changelog

## Unreleased

## 26.12.5 – 22.12.2026

- Symbol set 27.3: 199 new symbols, among them wall-mounted home displays (`sf:homeview.wall.mounted`), an EV charging plug, a windsock, fitness equipment and iPhone Duo. No name is gone; Apple redrew about 90 symbols slightly, and five (e.g. `sf:airplane.ticket`) no longer have variants and stay in one color. Browsers load the symbol data once again after this update.
- Search finds far more everyday smart-home words, in the icon picker and in the symbol browser: German ones such as "Küche", "Haustür", "Kaffeemaschine", "Lichterkette", "Kamin", "Urlaub", "Wärmepumpe", and English ones Apple does not have, such as "roller shutter", "heat pump", "presence", "smoke detector", "leak". "Lichtleiste" no longer finds the power strip.
- Symbol browser: whole words come first. "Mond" shows the moon instead of "diamond", "Bad" the shower instead of hundreds of badges.
- Symbol browser: symbols that start with a number are at the end, so it no longer opens with screens full of digits.

## 26.12.4 – 22.12.2026

- Icons that could not be loaded right away now appear by themselves: when Home Assistant restarts or the connection drops, the module asks again for about four minutes. Before, they stayed blank until the page was reloaded.
- Icons no longer stay blank when the page is faster than the SF Symbols module (slow connection, first visit after an update). Icons drawn too early are loaded again.
- Faster after updates: the symbol data has its own address that only changes with a new symbol set. An update of the integration no longer makes every browser download it again (about 670 KB for a view with 60 icons).
- Icons shown before come straight from memory, also on dashboards with more than about 50 different icons.
- Symbol browser with the keyboard: arrow keys, Page Up/Down, Home and End move through the symbols, arrow down leads from the search into them and arrow up back again. Copying keeps the focus on the symbol; before, it was lost on plain http.
- Symbol browser: when the symbol data is not reachable, it tries again every five seconds instead of asking for a page reload.
- Symbol browser in French, Dutch, Spanish, Italian and Chinese: when nothing is found, the message says that the search understands English and German words.

## 26.12.3 – 20.12.2026

- Symbol browser on phones: the line with the count and the hint wraps instead of running off the screen (cut off since 26.12.1, when the hint got longer).
- Symbol browser with the keyboard: symbols, the `sf:`/`ios:` and variant buttons and the header buttons show a clear focus ring; before, a focused symbol only had the faint hover background.
- Symbol browser with a screen reader: every symbol is announced with the full name a click copies, including icon set and variant (e.g. `ios:lamp-floor#multicolor`).
- Docs: README and project page explain why the browser shows 8,091 and not 9,524 symbols (the rest are language versions such as `sf:character.ja`, usable by name). New screenshots of the symbol browser with the current hint. `docs/ha-annahmen.md`: the search link checked live with Home Assistant 2026.12.0.

## 26.12.2 – 20.12.2026

- Symbol browser: the search term is part of the address (`/sf-symbols?q=lamp`), so a search can be bookmarked or shared as a link. Typing updates the address after a short pause without adding history entries; opening a link with `?q=` starts with that search.
- New languages for setup, options, repair notice and symbol browser: French, Dutch, Spanish, Italian and simplified Chinese (traditional Chinese keeps English in the browser).
- Repair notice in English and German says "Marketplace" instead of "HACS".
- Docs: README and project page list the languages and the search link.

## 26.12.1 – 20.12.2026

- Symbol browser: when copying is blocked (plain http without clipboard access), the message with the name now stays for 10 seconds and its text can be selected and copied by hand; before it vanished after under 2 seconds.
- Symbol browser: Enter in the search field copies the first hit, Escape clears the search. The search field has a label for screen readers.
- German setup message: no longer says "reload twice" twice.
- Docs: the README no longer calls the whole changelog German (entries since 26.11.2 are English); `docs/ha-annahmen.md` notes the tests pass against HA 2026.12.0.

## 26.11.4 – 10.11.2026

- Fix: multicolor symbols whose layers are all coloured (640 symbols, e.g. `cloud.fill`, `cloud.rain.fill`, `cloud.sun.fill`, `cloud.moon.fill`) could show the wrong symbol when several of them were on screen, such as in a weather forecast. They all shared one internal key, so the symbol loaded last replaced the others. Every layered drawing now carries its own fingerprint (#2, thanks @yyx0725).

## 26.11.3 – 05.11.2026

- README and project page: the install steps lead with the Marketplace search, the custom repository stays as a fallback. New title picture.
- CI: HACS validation on every push.
- LICENSE is plain MIT again so GitHub recognises it; the note on Apple's symbol data moved to `NOTICE`.

## 26.11.2 – 05.11.2026

- README and project page: new layout, shorter and easier to scan, with one table at the core.

## 26.11.1 – 02.11.2026

- **Symbol-Browser** in der Seitenleiste („SF Symbols“, nur für Administratoren): Suche über alle Symbole (Apples englische Begriffe und die deutschen Suchwörter, Mehrwort in beliebiger Reihenfolge, auch `sf:…`/`ios:…` einfügbar), Umschalter `sf:`/`ios:` und einfarbig/hierarchisch/mehrfarbig (zeigt dann nur Symbole mit dieser Variante), Klick kopiert den Namen samt Variante (z. B. `sf:cloud.sun.fill#multicolor`) mit kurzer Bestätigung. Hell/dunkel nach dem HA-Design, Handy-tauglich (Menüknopf), Oberfläche deutsch/englisch nach Nutzersprache. Nur sichtbare Zeilen werden gezeichnet (über 8000 Symbole), solange der Browser offen ist, bleiben alle Datenstücke (Umrisse und Ebenen) im Speicher, damit beim Scrollen nichts doppelt geladen wird; danach gilt wieder das normale Limit, die Daten kommen aus den Symboldateien der Integration.
- Option „Symbol-Browser in der Seitenleiste anzeigen“ (Integration → Konfigurieren), Standard an; Ausschalten nimmt den Eintrag sofort aus der Seitenleiste, die Symbole bleiben. Ist der Pfad `/sf-symbols` schon belegt (z. B. ein Dashboard), bleibt der Browser weg (Warnung im Log), die Symbole laden trotzdem.
- Neue Datendatei `variants.json` (nur mit Anmeldung): welche Symbole hierarchisch/mehrfarbig können, beim ersten Abruf aus den Ebenen-Stücken gebildet. Die Versionskennung in den URLs umfasst jetzt beide Frontend-Module. Diagnose zeigt, ob das Panel an ist.
- Intern: Kommentare der geänderten Dateien englisch, `docs/ha-annahmen.md` um Panel-Registrierung, Options-Neuladen, Panel-Properties, Menü-Event und `ha-icon` ergänzt, Tests für Panel, Option, `variants.json` und die Browser-Logik (Suche, virtuelles Raster, Kopieren).

## 26.10.5 – 24.10.2026

- Repo öffentlich: Code unter MIT-Lizenz, Symboldaten bleiben Apples Eigentum (Hinweis in LICENSE und README). README mit HACS-Installation (benutzerdefiniertes Repository) und Lizenzabschnitt, Privat-Hinweise entfernt.
- Intern: `docs/ha-annahmen.md` (worauf das Modul bei Home Assistant baut), Projektregeln angepasst, Testdaten-Kommentar neutral.

## 26.10.4 – 19.10.2026

- Lade-Modul kommt aus dem Inhalt, der beim Start für die Versionsnummer in der URL gehasht wurde (kein zweites Lesen der Datei, URL und Inhalt passen immer zusammen, auch wenn die Datei vor einem Neustart ersetzt wird).
- Unlesbare Symboldatei: 404 mit einer Warnung im Log statt eines Serverfehlers; der nächste Abruf versucht es erneut.
- Browser-Konsole: eine Warnung, wenn die Symboldaten nicht erreichbar sind (offline, Token abgelehnt), statt still leerer Symbole.
- Intern: CI-Prüfung aus der gemeinsamen Vorlage (Node-Tests, Übersetzungsprüfung, Frühwarnung gegen die neueste HA), Prüfabläufe ohne fremdes venv (`uv run`, `pythonpath` in `pytest.ini`), gemeinsame `tools/next-version` (nie Nummern überspringen), README-Installationshinweis neutral formuliert. Tests für die neuen Fehlerpfade.

## 26.10.3 – 16.10.2026

- **Neue Versionsnummer:** Ab jetzt zählt die Version nach **Jahr.Monat.Nummer des Releases im Monat**: `26.10.3` ist das dritte Release im Oktober 2026, im nächsten Monat geht es wieder bei `.1` los (z. B. `26.11.1`). Der Sprung von `1.1.0` auf `26.10.3` ist gewollt – Privat-Updates und Home Assistant erkennen `26.10.3` als neuer, das Update erscheint wie gewohnt.
- Test prüft die Lade-URL gegen die Version aus `manifest.json` statt gegen eine feste Nummer (brach sonst bei jedem Release).

## 1.1.0 – 16.10.2026
- Symboldaten (`index.json`, `m/`, `v/`) nur noch mit Home-Assistant-Anmeldung (sonst 401); öffentlich bleibt nur
  das Lade-Modul. Es holt die Daten mit dem Token des angemeldeten Nutzers (auch Companion-App), wartet auf der
  Login-Seite still und erneuert abgelaufene Token. Browser-Cache bleibt (versionierte URLs, `private`, ein Jahr).
- Suche: deutsche Suchbegriffe von 226 auf 328 Einträge (307 → 702 Begriffe) ausgebaut, u. a. Rollladen, Markise,
  Gewitter, Heizkörper, Steckdose, Saugroboter, Präsenz, Leck. Deutsche Begriffe nur noch aus dem Symbolnamen
  (keine Fehltreffer wie „Fernseher“ → `gear`, „Müll“ → `eject`, „Heizung“ → Autositz/Tasse). Mehrwort-Suche in
  natürlicher Reihenfolge („floor lamp“ → `lamp.floor`). Suchbegriffe hängen nur an `sf:`, damit jeder Treffer
  einmal erscheint; die `ios:`-Liste enthält weiter alle Cupertino-Namen.
- `sf:`: alle Symbole im selben Quadrat; die wenigen größeren (breite Text-, Auto-, Akku-Symbole) werden hineinverkleinert.
- Schneller: Hook an `ha-svg-icon` steigt bei einfarbigen/MDI-Symbolen sofort aus, Zwischenspeicher im Browser
  begrenzt, Server prüft den Speicher-Cache vor dem Executor.
- Unbekannte Namen: eine Warnung je Name in der Browser-Konsole. Hinweis „Browser neu laden (ggf. zweimal)“ beim
  Einrichten; README: Varianten erst nach dem Entfernen von Cupertino; Quality Scale um `docs-conditions`/`docs-triggers`.


## 1.0.0 – 16.10.2026
- Erste Fassung als Ersatz für Cupertino Icons 5.0.1: 9524 Symbole aus SF Symbols 27.0 (statt 6945), Präfixe
  `sf:` (Apple-Namen) und `ios:` (Cupertino-kompatibel, alle 6945 Namen lösen auf), umbenannte Symbole über Apples Aliase.
- Varianten `#hierarchical` und `#multicolor`; weiße Teile mehrfarbiger Symbole bekommen die Textfarbe
  (Apple-Weiß über `--sf-symbols-white: #ffffff`).
- Symbol-Picker mit Apples Suchbegriffen und deutschen Begriffen.
- Daten in 256 gzip-Stücken mit versionierten URLs und Jahres-Cache.
- Hinweis unter Reparaturen, solange Cupertino Icons noch installiert ist; Diagnose; Quality Scale (selbst geprüft) Platin.
