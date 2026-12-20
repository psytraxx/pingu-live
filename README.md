# Pingu Life

Ein kleines 3D-Browserspiel mit einem Pinguin in der Antarktis, gebaut mit [Three.js](https://threejs.org/).
Das Spiel ist eine rein **statische Seite**: kein Build-Schritt, keine Abhängigkeiten, keine Server-Logik.

**Spielen:** https://psytraxx.github.io/pingu-live/

## Steuerung

Das Spiel funktioniert mit Tastatur, Maus und Touchscreen.

| Aktion | Tastatur | Maus / Touch |
|---|---|---|
| Nach links | ← oder A | Knopf auf dem Bildschirm |
| Nach rechts | → oder D | Knopf auf dem Bildschirm |
| Springen | ↑, W oder Leertaste | Knopf oder Tippen/Klicken in die Szene |
| Ducken / runter | ↓ oder S | Knopf auf dem Bildschirm |
| Benutzen | E | Knopf auf dem Bildschirm |
| Spiel starten | Enter oder Leertaste | Startknopf |

## Lokal starten

Einen beliebigen statischen Webserver im Projektordner starten, zum Beispiel:

```sh
python3 -m http.server 8000
```

und dann http://localhost:8000 öffnen.

## Projektstruktur

```
index.html      Einstiegsseite
css/            Stile
js/             Spiellogik, Szenen, Zeichnungen und UI
vendor/         Three.js (mit Lizenz)
STYLE.md        Verbindlicher Zeichenstil
```

## Zeichenstil

Der Zeichenstil ("matte storybook, cold light") ist in [STYLE.md](STYLE.md) festgelegt und gilt für alle neuen Features. Bitte vor Änderungen an Grafik oder UI zuerst lesen.

## Veröffentlichung

Jeder Push auf `main` veröffentlicht die Seite automatisch über GitHub Actions auf GitHub Pages
(Workflow: [`.github/workflows/pages.yml`](.github/workflows/pages.yml)).
Alle Pfade sind relativ, deshalb läuft die Seite auch unter `/pingu-live/` und kann später unverändert auf Cloudflare Pages
(Build-Befehl leer, Ausgabeordner `/`) gehostet werden.

## Lizenz von Drittanbietern

Three.js steht unter der MIT-Lizenz, siehe [vendor/three-LICENSE.txt](vendor/three-LICENSE.txt).
