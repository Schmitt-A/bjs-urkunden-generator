# Architektur-Regeln (VSA)

## Tech-Stack
- Vite + React + TypeScript (strict mode)
- Tailwind CSS v4 + @tailwindcss/vite
- lucide-react Icons
- @fontsource/inter Typografie
- SheetJS (xlsx) für XLSX-Parsing
- jsPDF für PDF-Generierung
- vite-plugin-singlefile für Single-File Build

## Prinzipien
- **Vertical Slice Architecture:** Strukturierung nach Feature (`src/features/[name]`), nicht nach Layer
- **Shared Nothing:** Querschnittslogik in `src/shared/`
- **Single-File Output:** Die gebaute `index.html` ist vollständig autark (kein CDN, kein Server)
- **Local-First:** Alle Abhängigkeiten über npm, keine externen URLs

## Projektstruktur
```
src/
├── features/
│   ├── file-upload/       # XLSX Upload & Parsing
│   ├── participant-overview/  # Tabelle, Filter, Stats
│   ├── certificate-preview/   # Urkunden-Templates & Vorschau
│   └── pdf-export/            # PDF-Generierung
├── shared/
│   ├── assets/            # Logos (buju.svg, gfg.jpg)
│   └── types.ts           # TypeScript Interfaces
├── App.tsx
├── main.tsx
└── index.css
```
