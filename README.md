# chrüzwiis 🧩

## Kurzbeschreibung

Eine tägliche Kreuzworträtsel-Webanwendung auf Deutsch. Jeden Tag erscheint ein neues Rätsel mit vier verschiedenen Kategorien. Die App bietet Echtzeit-Validierung, lokale Fortschrittsspeicherung und vollständige Tastaturnavigation – alles ohne Login oder externe Abhängigkeiten. Es ist eine Desktop App.

## Ressourcen

**Tech Stack:**
- **React** 18.3 + **TypeScript** 5.5 (strict mode)
- **Vite** 5.4
- **React Router** 6.26
- **CSS Modules** mit CSS Variables
- **localStorage** für clientseitige Persistenz

**Features:**
- Deterministische Rätselgenerierung (gleiches Datum → gleiches Rätsel)
- 4 Kategorien: Allgemein, Kunst & Kultur, Natur & Umwelt, Technologie & Medien (ist einfach erweiterbar)
- Live-Validierung mit visueller Rückmeldung (grün/rot)
- Automatisches Speichern des Fortschritts
- Tastaturnavigation (Pfeiltasten, Backspace)
- Deep Linking für Kategorien (`/?category=kunst-kultur`)

## Design

![Desktop Design](mockup/desktop.png)

## Learnings

- **Deterministische Zufallszahlen:** Implementierung eines PRNG (Pseudo-Random Number Generator) mit Datum als Seed für reproduzierbare Rätsel
- **Kreuzworträtsel-Algorithmus:** Platzierung von Wörtern mit Kreuzungen und Validierung eines zusammenhängenden Gitters
- **State Management ohne Library:** Effiziente Verwaltung von Puzzle-, Validierungs- und Persistierungszustand mit React Hooks
- **localStorage Patterns:** Debounced Auto-Save, strukturierte Datenhaltung und automatisches Cleanup alter Einträge
- **TypeScript Strict Mode:** Konsequente Typisierung für robuste und wartbare Codebasis
- **Performance:** Optimierung von Validierungs-Checks und Re-Renders bei größeren Grids

## Schwierigkeiten

- **Grid-Generierung:** Sicherstellen, dass genügend Wörter mit passenden Kreuzungen platziert werden können – erforderte Retry-Logik und Fallback-Mechanismen
- **Validierungs-Timing:** Balance zwischen sofortiger Rückmeldung und Performance bei jedem Tastendruck
- **localStorage Sync:** Race Conditions beim gleichzeitigen Speichern von Validierungs- und Grid-State vermeiden

---

## Installation & Development

```bash
# Installation
npm install

# Development Server
npm run dev
# → http://localhost:5173

# Production Build
npm run build
```

---

## Lizenz

All rights reserved © 2025
