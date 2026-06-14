# Arbeitsplan fuer 3 Personen

## Person 1 - Clicker Core und Game State

Ziel: Die Grundmechanik muss stabil laufen.

Aufgaben:

- Cookie-Klick verbessern
- Coins, Kosten und Upgrade-Werte balancen
- `localStorage` fuer Speichern/Laden einbauen
- Fehler testen, z. B. keine negativen Coins
- Kurze Notizen in der Dokumentation ergaenzen

Branch:

```bash
git checkout -b feature/clicker-core
```

## Person 2 - Casino Features

Ziel: Das Spiel bekommt Risiko, Gewinnchance und mehr Spannung.

Aufgaben:

- Casino Spin ausbauen
- Gewinnwahrscheinlichkeiten definieren
- Optional: zweites Minispiel, z. B. Slot Machine oder Double-or-Nothing
- Ergebnis-Anzeige verbessern
- Balancing mit Person 1 abstimmen

Branch:

```bash
git checkout -b feature/casino-games
```

## Person 3 - UI, Assets und Dokumentation

Ziel: Das Produkt sieht praesentierbar aus und ist gut erklaert.

Aufgaben:

- Layout und Farben verbessern
- Cookie/Casino-Grafiken oder einfache Assets erstellen
- Sounds optional vorbereiten
- README und `docs/requirements.md` pflegen
- Screenshots fuer Praesentation/Dokumentation sammeln

Branch:

```bash
git checkout -b feature/ui-docs
```

## Gemeinsame Meilensteine

1. Grundspiel laeuft lokal.
2. Jede Person arbeitet in eigener Branch.
3. Casino-Feature und Upgrades funktionieren zusammen.
4. Dokumentation wird mit Moodle-Anforderungen abgeglichen.
5. Finale Version wird in `main` gemerged.
