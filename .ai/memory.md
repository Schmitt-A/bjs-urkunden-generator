# Langzeitgedächtnis

## ADRs (Architecture Decision Records)

### ADR-001: Direkte jsPDF-Zeichnung statt html2canvas
- **Entscheidung:** Urkunden werden direkt mit jsPDF gezeichnet, nicht über HTML→Canvas→PDF
- **Begründung:** Schärfere Texte, kleinere Dateien, bessere Performance
- **Datum:** 2026-06-25

### ADR-002: Urkunden-Template als Inline-Styles
- **Entscheidung:** CertificateTemplate verwendet inline-styles statt Tailwind
- **Begründung:** Template muss sowohl im Browser-Preview als auch im PDF korrekt rendern
- **Datum:** 2026-06-25

## Konventionen
- Alle Farben über Tailwind @theme Tokens definiert
- Animations-Klassen: animate-fade-in-up, animate-scale-in, animate-pulse-border
- Stagger-Klassen: stagger-1 bis stagger-4
