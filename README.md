# Bootcamp Team F - Cookie Casino Clicker

Ein einfaches Browser-Game mit P5.js fuer das Bootcamp.

## Ziel

Wir bauen einen Cookie-Clicker mit kleinen Casino-Elementen:

- Cookie anklicken und Coins sammeln
- Upgrades kaufen, um mehr Coins pro Klick oder pro Sekunde zu bekommen
- Casino-Minispiele mit Risiko und Gewinnchance
- Laufbares Produkt und kurze Dokumentation

## Starten

Option 1: `index.html` direkt im Browser oeffnen.

Option 2: mit einem lokalen Server starten:

```bash
python -m http.server 8000
```

Dann im Browser oeffnen:

```text
http://localhost:8000
```

## Projektstruktur

```text
bootcampF/
├── index.html
├── README.md
├── .gitignore
├── assets/
│   ├── audio/
│   └── images/
├── docs/
│   ├── requirements.md
│   └── work-plan.md
└── src/
    ├── gameState.js
    ├── sketch.js
    └── ui.js
```

## Git Workflow

Die Hauptversion liegt auf `main`.

Jede Person arbeitet in einer eigenen Branch:

```bash
git checkout -b feature/mein-thema
```

Beispiele:

- `feature/clicker-core`
- `feature/casino-games`
- `feature/ui-docs`

Vor dem Push:

```bash
git status
git add .
git commit -m "Kurz beschreiben, was gemacht wurde"
git push -u origin feature/mein-thema
```

Danach Merge Request in GitLab erstellen.

## Team-Aufteilung

Siehe [docs/work-plan.md](docs/work-plan.md).

## Dokumentation

Siehe [docs/requirements.md](docs/requirements.md).
