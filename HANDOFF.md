# Handoff – Sound-Psycho's Label-Website

Stand: 06.12.2026. Erste Demo, kein Produktivsystem. Website, Icons und Visitenkarten.

## Was es ist

Eine statische Website für das HipHop-Label **Sound-Psycho's – Cause we sound psycho**.
Der Stil kommt vom Logo aus Adobe Express: schwarzer Splatter mit rotem Versatz, weiße, breite Schrift (Audiowide) mit schwarzer Kontur und rotem Schatten.

- Vorschau (privat, Claude-Artifact): https://claude.ai/artifact/U1tqyTxfSytf55W2Emqngj
- Repo (privat): https://github.com/RexOnStage/sound-psychos-website

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Die ganze Website: HTML, CSS und JS in einer Datei, kein Build |
| `icon.svg` | Haupt-Icon (Vinyl, dunkel), Standard-Favicon |
| `icon-light.svg`, `icon-red.svg`, `icon-graphite.svg`, `icon-mono-black.svg` | Icon-Varianten, je eine pro Theme |
| `icon-mono-white.svg` | Weiß auf transparent, für dunkle Shirts und Merch (kein Theme) |
| `icon-mic.svg`, `icon-eye.svg`, `icon-wave.svg` | Verworfene Alternativ-Ideen, Schrift dort noch als `<text>` statt als Pfade |
| `tools/make-icons.js` | Erzeugt alle Vinyl-Icons neu |
| `card-*.svg` | Visitenkarten, siehe Abschnitt „Visitenkarten“ |
| `tools/make-card.js` | Erzeugt alle Visitenkarten neu |

## Seitenaufbau (`index.html`)

Kopfzeile mit Logo, Theme-Umschalter und MENU-Button (Vollbild-Menü) → Startbereich mit Splatter und Logo → Artists (Comic-Porträts) → Releases (Cover und Play-Buttons) → Label-Text mit Zahlen → Demo-Formular → Footer.

Bilder sind SVG, im JS erzeugt:
- **Splatter:** zufällige Kreisgruppen mit festem Seed. Jedes `<svg class="splat">` steuert sie über `data-n` (Anzahl) und `data-r` (Größe).
- **Comic-Porträts:** `rapper(o, i)`. Die Optionen stehen im Array `artists`: Hautfarbe, Kopfbedeckung, Brille, Kette, Kopfhörer usw.
- **Cover:** `cover(i, t)`, ein Motiv pro Release in der Reihenfolge des Arrays `rel`.

## Themes

Fünf Themes. Der Umschalter oben besteht aus den Icon-Varianten selbst.

| Key | Icon | Look |
|---|---|---|
| `dark` | `icon.svg` | Standard: schwarz und rot |
| `light` | `icon-light.svg` | Creme, schwarz und rot |
| `red` | `icon-red.svg` | Rot mit schwarzen Akzenten |
| `graphite` | `icon-graphite.svg` | Anthrazit, schwarz und weiß |
| `mono` | `icon-mono-black.svg` | Weiß und schwarz |

So funktioniert es:
- Alle Farben sind CSS-Variablen in `:root` (`--bg`, `--ink`, `--red` als Akzent, `--out` als Kontur, `--bA/--bB/--bC` für die Splatter-Schichten, `--art` als Bildfilter usw.).
- Jedes Theme ist ein Block `:root[data-skin=…]`.
- Der Script-Teil `setSkin()` setzt `data-skin` auf `<html>`, tauscht Menü-Logo und Favicon und speichert die Wahl in `localStorage` (`sp-skin`).

**Neues Theme anlegen:**
1. CSS-Block `:root[data-skin=neu]{…}` anlegen.
2. Button in `.skins` einfügen.
3. Eintrag in `icons` im Script ergänzen.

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

**Absprache:** Änderungen am Layout zuerst nur an einer Kopie für ein Theme machen. Auf andere Themes oder das Original erst übertragen, wenn ausdrücklich gewünscht.

## Offen / Platzhalter

- Visitenkarten: Name, Funktion und Kontaktdaten sind **Platzhalter**. Version 2 gibt es bisher nur für Hell. PNGs (RGB) gibt es nur für Hell V2 ohne Kleckse und die helle Rückseite. Für die Druckerei fehlt noch ein PDF in CMYK.

- Artists, Releases und Zahlen sind **Beispielinhalte**. Sie sind auf der Seite so markiert.
- Play-Buttons spielen **kein Audio**, sie schalten nur die Anzeige um.
- Das Demo-Formular prüft nur die Eingaben und **verschickt nichts**, weil es kein Backend gibt. Möglich wären z. B. Formspree oder Netlify Forms.
- Social-Links zeigen auf die Startseiten von Instagram, YouTube, SoundCloud und Spotify, nicht auf Label-Profile.
- Comic-Porträts und Cover sind Code-Grafiken. Für echte Fotos oder Artworks müssen sie gegen Bilddateien getauscht werden.
- Bei LXR sind die Goldzähne im Porträt kaum zu sehen.
- In 32 px Größe ist die Ringschrift im Favicon nicht lesbar. Besser wäre eine eigene reduzierte Favicon-Version (nur Platte und „SP“).
- In `icon-mono-black/-white` sind die Rillen halbtransparent. Für Siebdruck oder Stempel müssen sie vereinfacht werden.
- Kein Hosting eingerichtet. GitHub Pages würde direkt funktionieren (Settings → Pages → Branch `main`).
- Ungeprüft: Darstellung mit geladener Google-Schrift. In der lokalen Vorschau fehlte die Netzverbindung, dort lief eine Ersatzschrift. Mit ihr bricht auf dem Handy „SOUND-PSYCHO'S“ im Startbereich in zwei Zeilen um.
