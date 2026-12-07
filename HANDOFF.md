# Handoff – Sound-Psycho's Label-Website

Stand: 07.12.2026. Website mit Merch-Shop, Icons und Visitenkarten. Live unter https://sound-psychos.com (Inhalte teils noch Beispiele).

## Was es ist

Eine statische Website für das HipHop-Label **Sound-Psycho's – Cause we sound psycho**.
Der Stil kommt vom Logo aus Adobe Express: schwarzer Splatter mit rotem Versatz, weiße, breite Schrift (Audiowide) mit schwarzer Kontur und rotem Schatten.

- Vorschau (privat, Claude-Artifact): https://claude.ai/artifact/U1tqyTxfSytf55W2Emqngj
- Repo (**öffentlich**, nötig für GitHub Pages im Free-Plan): https://github.com/RexOnStage/sound-psychos-website
- Live: https://sound-psychos.com

## Hosting

- **GitHub Pages** aus Branch `main`, Ordner `/` (Root). Jeder Push auf `main` geht nach ca. 1 Minute live. Kein Build.
- Custom Domain `sound-psychos.com`, HTTPS erzwungen (Zertifikat von GitHub, Let's Encrypt).
- **DNS** bei prepaid-host.com (Registrar, Domain registriert 07.12.2026 über InterNetX), Reiter DNS:
  - `A` `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
  - `CNAME` `www` → `rexonstage.github.io`
- Falls das Zertifikat hängt (Fehler „certificate not yet issued“): Custom Domain einmal entfernen und neu setzen, dann HTTPS erzwingen:
  ```
  gh api -X PUT repos/RexOnStage/sound-psychos-website/pages -F cname=null
  gh api -X PUT repos/RexOnStage/sound-psychos-website/pages -f cname=sound-psychos.com
  gh api -X PUT repos/RexOnStage/sound-psychos-website/pages -F https_enforced=true
  ```
- **Nameserver-Wechsel bei prepaid-host geht nicht:** Speichern scheitert mit „Die Domain wird beim Registrar nicht (mehr) über uns verwaltet…“. Nur über den prepaid-host-Support lösbar. Für GitHub Pages nicht nötig.
- **Cloudflare-Reste (ungenutzt, können gelöscht werden):** Pages-Projekt `sound-psychos-website`, inaktive Custom Domain `www.sound-psychos.com`, Zone `sound-psychos.com` im Status „Pending“.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Die ganze Website: HTML, CSS und JS in einer Datei, kein Build |
| `icon.svg` | Haupt-Icon (Vinyl, dunkel) |
| `icon-light.svg` | Icon-Variante Hell, Standard-Favicon |
| `icon-red.svg`, `icon-graphite.svg`, `icon-mono-black.svg` | Icon-Varianten, je eine pro Theme |
| `icon-mono-white.svg` | Weiß auf transparent, für dunkle Shirts und Merch (kein Theme) |
| `icon-mic.svg`, `icon-eye.svg`, `icon-wave.svg` | Verworfene Alternativ-Ideen, Schrift dort noch als `<text>` statt als Pfade |
| `tools/make-icons.js` | Erzeugt alle Vinyl-Icons neu |
| `card-*.svg` | Visitenkarten, siehe Abschnitt „Visitenkarten“ |
| `tools/make-card.js` | Erzeugt alle Visitenkarten neu |
| `shop/*.jpg` | Merch-Bilder: Set-Ansicht und 6 Produktzuschnitte je Stil und Farbe |
| `tools/make-shop-images.ps1` | Erzeugt `shop/` aus den ImageGen-Mockups neu |

## Seitenaufbau (`index.html`)

Kopfzeile mit Logo, Theme-Umschalter und MENU-Button (Vollbild-Menü) → Startbereich mit Splatter und Logo → Artists (Comic-Porträts) → Releases (Cover und Play-Buttons) → Merch-Shop → Label-Text mit Zahlen → Demo-Formular → Footer.

Bilder sind SVG, im JS erzeugt:
- **Splatter:** zufällige Kreisgruppen mit festem Seed. Jedes `<svg class="splat">` steuert sie über `data-n` (Anzahl) und `data-r` (Größe).
- **Comic-Porträts:** `rapper(o, i)`. Die Optionen stehen im Array `artists`: Hautfarbe, Kopfbedeckung, Brille, Kette, Kopfhörer usw.
- **Cover:** `cover(i, t)`, ein Motiv pro Release in der Reihenfolge des Arrays `rel`.

## Themes

Fünf Themes. Der Umschalter oben besteht aus den Icon-Varianten selbst.

| Key | Icon | Look |
|---|---|---|
| `dark` | `icon.svg` | Schwarz und rot |
| `light` | `icon-light.svg` | Standard: creme, schwarz und rot |
| `red` | `icon-red.svg` | Rot mit schwarzen Akzenten |
| `graphite` | `icon-graphite.svg` | Anthrazit, schwarz und weiß |
| `mono` | `icon-mono-black.svg` | Weiß und schwarz |

So funktioniert es:
- Alle Farben sind CSS-Variablen in `:root` (`--bg`, `--ink`, `--red` als Akzent, `--out` als Kontur, `--bA/--bB/--bC` für die Splatter-Schichten, `--art` als Bildfilter usw.).
- Jedes Theme ist ein Block `:root[data-skin=…]`.
- Der Script-Teil `setSkin()` setzt `data-skin` auf `<html>`, tauscht Menü-Logo und Favicon und speichert die Wahl in `localStorage` (`sp-skin`).
- Standard ist `light`: gesetzt in `<html data-skin="light">`, im Favicon-Link, im Kopfzeilen-Logo und in `setSkin()`. Ohne gespeicherte Wahl startet die Seite hell.

**Neues Theme anlegen:**
1. CSS-Block `:root[data-skin=neu]{…}` anlegen.
2. Button in `.skins` einfügen.
3. Eintrag in `icons` im Script ergänzen.

## Merch-Shop

Bereich `#shop` in `index.html`, im Menü als „Merch“. 4 Stile × 5 Farben = 20 Sets, je Set 6 Produkte.

| Stil-Key | Name | Vorlage |
|---|---|---|
| `vinyl` | Vinyl | Visitenkarte, Vorderseite |
| `badge` | SP-Badge | Visitenkarte, Rückseite |
| `hero` | Schriftzug | Website, Startbereich |
| `comic` | Comic | Website, Artist-Karten |

Farben nutzen die Theme-Keys (`dark`, `light`, `red`, `graphite`, `mono`). Produkte: `tee`, `hoodie`, `cap`, `shorts`, `socks`, `pad`.
Bildnamen: `shop/<stil>-<farbe>.jpg` (ganzes Set, 1400 px breit) und `shop/<stil>-<farbe>-<produkt>.jpg` (Zuschnitt, max. 640 px).

So funktioniert es:
- Script-Teil „merch shop“: Objekte `styles`, `colors` und Array `products` (Key, Name, Preis, Größen). `renderShop()` baut Set-Bild und Produktkarten neu.
- Die Shop-Farbe folgt dem Theme der Seite (`setSkin()` setzt sie). Danach lässt sie sich im Shop eigenständig wechseln.
- Warenkorb: nur ein Array im Speicher. Anzahl und Summe stehen in `#cartMsg`. Kein Checkout, nichts wird gespeichert.

Bilder neu erzeugen (Windows PowerShell, nutzt System.Drawing, keine Installation nötig):

```
powershell -File tools/make-shop-images.ps1 -Src "C:/Users/robin/Documents/ChatGPT/gadgetz-gaming/merch/sound-psychos"
```

Quelle sind die Mockups im Projekt `gadgetz-gaming` (`merch/sound-psychos/<farbe>-vinyl|badge.png` und `website/<farbe>-hero|comic.png`, Farbnamen dort deutsch: dunkel, creme, rot, graphit, mono; siehe dortiges `HANDOFF.md`).
Das Skript findet die 6 Produkte über Kanten: Es teilt bei der leersten Zeile in zwei Reihen, dann bei den leersten Spalten in je 3 Produkte. Das setzt das Layout T-Shirt, Hoodie, Cap oben und Shorts, Socken, Mousepad unten voraus. Neue Mockups mit anderem Aufbau danach ansehen.

## Icons neu erzeugen

```
npm i opentype.js@1.3.4
node tools/make-icons.js Audiowide-Regular.ttf .
```

Die Schrift gibt es bei Google Fonts bzw. github.com/google/fonts unter `ofl/audiowide` (SIL Open Font License). Sie liegt nicht im Repo.
Das Skript wandelt alle Texte in Pfade um, damit die Icons ohne installierte Schrift gleich aussehen.
Farben je Variante stehen im Objekt `variants`.

## Visitenkarten

Format: 85×55 mm plus 3 mm Beschnitt rundum (Datei 91×61 mm). Alle Texte sind Audiowide-Pfade.
Vorderseite: Plattenhülle, aus der rechts die Vinyl rutscht. Rückseite: Name, Funktion, Kontakt, Icon.

| Datei | Inhalt |
|---|---|
| `card-<theme>-front.svg` / `card-<theme>-back.svg` | Original-Layout für alle 5 Themes (`dark`, `light`, `red`, `graphite`, `mono`), Logo zweizeilig, „HIPHOP LABEL“ |
| `card-light-front-v2.svg` | **Version 2** (nur Hell): „MUSIC LABEL“, Logo einzeilig, Text auf gleiche Breite und mittig gesetzt, weicher Schatten an der Hülle |
| `card-light-front-v2-ohne-kleckse.svg` | Version 2 ohne Farbkleckse, Textblock mittig auf der Karte |
| `card-light-front-entwurf.svg`, `card-light-front-entwurf-2.svg` | ältere, verworfene Entwürfe |
| `card-light-front-v2-ohne-kleckse.png`, `card-light-back.png` | PNG-Export dieser Kombination, 1075×721 px (300 dpi), **inklusive** 3 mm Beschnitt |

PNG-Export (Windows, headless Edge): eine kleine HTML-Seite mit `<img src="karte.svg" style="width:1075px;height:721px">` anlegen, dann
`msedge --headless=new --hide-scrollbars --allow-file-access-from-files --window-size=1075,721 --screenshot=karte.png file:///…/seite.html`.

Neu erzeugen:

```
npm i opentype.js@1.3.4
node tools/make-card.js Audiowide-Regular.ttf .
```

Das Skript liest die Icon-SVGs aus dem Zielordner. Kontaktdaten stehen oben im Skript (`NAME`, `ROLE`, `LINES`).
Farben je Theme stehen im Objekt `themes`. Das Original-Layout erzeugt `front()`, Version 2 `frontWork()`.

**Bestellt (07.12.2026):** WirMachenDruck, Visitenkarten quer 85×55 mm, 4/4-farbig, 300 g Bilderdruck matt mit matter Folie, 100 Stück, 12,72 €, Lieferung bis 10.12.2026.
Kombination: Vorderseite `card-light-front-v2-ohne-kleckse.svg`, Rückseite `card-light-back.svg`, mit echten Daten (Name, Funktion „Label Head · A&R“, info@sound-psychos.com, Telefon, sound-psychos.com, Instagram-Handle).
Die Druckdatei (2 Seiten, 91×61 mm, reine Vektoren) wurde lokal per Edge erzeugt: `msedge --headless=new --print-to-pdf=karte.pdf seite.html` mit `@page { size: 91mm 61mm; margin: 0 }`.
Die ausgefüllten Daten sind bewusst **nicht** im Repo, weil es öffentlich ist. Im Repo bleiben die Platzhalter. Zum Nachbestellen in einer lokalen Kopie von `tools/make-card.js` `NAME`, `ROLE` und `LINES` setzen.

**Absprache:** Änderungen am Layout zuerst nur an einer Kopie für ein Theme machen. Auf andere Themes oder das Original erst übertragen, wenn ausdrücklich gewünscht.

## Offen / Platzhalter

- Merch-Shop: Preise sind **Beispielwerte** (T-Shirt 29,90 €, Hoodie 59,90 €, Cap 24,90 €, Shorts 34,90 €, Socken 12,90 €, Mousepad 29,90 €, Set 179,90 €). Kein Checkout und kein Shop-Anbieter angebunden (möglich z. B. Shopify, Spreadshirt oder ein Print-on-Demand-Dienst). Die Bilder sind ImageGen-Vorschauen, keine Produktfotos. Bei einigen T-Shirt-Zuschnitten ist der Ärmelrand knapp. Mousepad-Endmaß und Größentabellen fehlen.

- Visitenkarten: Im Repo sind Name, Funktion und Kontaktdaten **Platzhalter** (echte Daten nur in der Druckdatei, siehe oben). Version 2 gibt es bisher nur für Hell.
- **Postfach `info@sound-psychos.com` existiert noch nicht.** Es steht auf der Visitenkarte. Bei prepaid-host unter E-Mail anlegen, sonst gehen Mails verloren.
- Test-Merch: geplant, noch nicht begonnen.

- Artists, Releases und Zahlen sind **Beispielinhalte**. Sie sind auf der Seite so markiert.
- Play-Buttons spielen **kein Audio**, sie schalten nur die Anzeige um.
- Das Demo-Formular prüft nur die Eingaben und **verschickt nichts**, weil es kein Backend gibt. Möglich wären z. B. Formspree oder Netlify Forms.
- Social-Links zeigen auf die Startseiten von Instagram, YouTube, SoundCloud und Spotify, nicht auf Label-Profile.
- Comic-Porträts und Cover sind Code-Grafiken. Für echte Fotos oder Artworks müssen sie gegen Bilddateien getauscht werden.
- Bei LXR sind die Goldzähne im Porträt kaum zu sehen.
- In 32 px Größe ist die Ringschrift im Favicon nicht lesbar. Besser wäre eine eigene reduzierte Favicon-Version (nur Platte und „SP“).
- In `icon-mono-black/-white` sind die Rillen halbtransparent. Für Siebdruck oder Stempel müssen sie vereinfacht werden.
- Ungeprüft: Darstellung mit geladener Google-Schrift. In der lokalen Vorschau fehlte die Netzverbindung, dort lief eine Ersatzschrift. Mit ihr bricht auf dem Handy „SOUND-PSYCHO'S“ im Startbereich in zwei Zeilen um.
