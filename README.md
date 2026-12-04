# Sound-Psycho's – Label-Website (Demo)

Erste Idee für die Website des HipHop-Labels **Sound-Psycho's – Cause we sound psycho**.
Das Design übernimmt den Stil des Adobe-Express-Logos: schwarzer Splatter mit rotem Versatz und weiße, breite Schrift (Audiowide).

- Eine einzige Datei: `index.html` (kein Build nötig, einfach im Browser öffnen)
- Comic-Porträts der Artists und die Track-Cover sind SVG-Grafiken im Code
- Artists, Releases und Zahlen sind Beispielinhalte
- Play-Buttons ohne Audio, Demo-Formular ohne Backend

## Icons

- `icon.svg` – Haupt-Icon: Vinyl mit Spiralrillen, Tonarm und SP-Label (auch Favicon der Website)
- `icon-light.svg`, `icon-red.svg` – Farbvarianten
- `icon-graphite.svg` – Graphit-Variante
- `icon-mono-black.svg`, `icon-mono-white.svg` – einfarbig, transparenter Hintergrund (Merch, Stempel)
- `icon-mic.svg`, `icon-eye.svg`, `icon-wave.svg` – alternative Ideen (Schrift dort noch nicht als Pfade)

Schrift in den Vinyl-Icons: Audiowide (SIL Open Font License), in Pfade umgewandelt.

Übergabe-Doku mit Themes, Aufbau und offenen Punkten: siehe `HANDOFF.md`.

## Visitenkarten

`card-*.svg` – Visitenkarten 85×55 mm (+3 mm Beschnitt) in allen 5 Themes, dazu Version 2 für Hell (`card-light-front-v2*.svg`). Erzeugt mit `tools/make-card.js`, Details in `HANDOFF.md`.
