# BJS Urkunden Generator

Eine moderne, autarke (Offline-) Web-Applikation zur automatisierten Generierung von Urkunden für die Bundesjugendspiele (Leichtathletik).

## Features

- **Offline-First:** Die Anwendung baut dank des `vite-plugin-singlefile` zu einer einzigen `index.html`-Datei. Diese benötigt keine Internetverbindung, da alle Skripte, Styles, Fonts und Logos direkt integriert (inline) sind.
- **XLSX-Upload:** Automatisches Auslesen von Teilnehmerdaten, Klassen, Ergebnissen und errechneten Punkten aus einer Excel-Auswertungsdatei (über SheetJS).
- **Minimalistisches, modernes Design:** Ein fokussiertes, linksbündiges "Clean-Design" für die Urkunden (Ehren-, Sieger- und Teilnahmeurkunden) mit viel Freiraum, zarten Farbakzenten (Gold, Silber, Bronze) und einer modernen serifenlosen Schrift (Inter / Helvetica).
- **Integrierter PDF-Export:** Schnelle und native PDF-Erstellung vollständig im Browser über `jsPDF` im A4-Hochformat. Sortierung nach Klassen, Namen oder Urkundentyp ist per Knopfdruck möglich.
- **Live-Vorschau:** Filter-, Sortier- und Suchfunktionen in der Web-Oberfläche ermöglichen die direkte Kontrolle der Daten vor dem Druck.

## Technologie-Stack

- **Framework:** React + TypeScript + Vite
- **Styling:** Tailwind CSS (v4)
- **Logik & Parsing:** SheetJS (`xlsx`) für Excel-Dateien
- **PDF-Generierung:** `jspdf`
- **Icons:** `lucide-react`

## Entwicklung (Development)

1. Abhängigkeiten installieren:
   ```bash
   npm install
   ```

2. Lokalen Entwicklungsserver starten:
   ```bash
   npm run dev
   ```

3. Produktions-Build erstellen:
   ```bash
   npm run build
   ```
   *Das Ergebnis liegt danach unter `dist/index.html` und kann als eigenständige Datei verteilt und genutzt werden.*

## Nutzung

1. Öffne die generierte `dist/index.html` im Browser.
2. Lade eine Auswertungs-Tabelle (.xlsx) der Bundesjugendspiele hoch.
3. Überprüfe die generierten Urkunden in der Vorschau.
4. Nutze den Bereich "PDF Export" am Ende der Seite, wähle eine Sortierung und klicke auf "PDF generieren".
5. Die PDF-Datei mit allen Urkunden wird lokal erzeugt und heruntergeladen.
