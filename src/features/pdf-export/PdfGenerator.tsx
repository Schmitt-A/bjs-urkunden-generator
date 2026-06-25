import { useState } from 'react';
import { FileDown, CheckCircle, Loader2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import bjsLogo from '../../shared/assets/buju.svg';
import gfgLogo from '../../shared/assets/gfg.jpg';
import type { Participant, EventInfo, PdfSortMode, UrkundenTyp } from '../../shared/types';

interface PdfGeneratorProps {
  participants: Participant[];
  eventInfo: EventInfo;
}

// ---------------------------------------------------------------------------
// Image helpers
// ---------------------------------------------------------------------------

async function loadImageAsBase64(url: string): Promise<string> {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}

async function svgToBase64(svgUrl: string, width: number, height: number): Promise<string> {
  const response = await fetch(svgUrl);
  const svgText = await response.text();
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const img = new Image();
  const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  return new Promise((resolve) => {
    img.onload = () => {
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    img.src = url;
  });
}

// ---------------------------------------------------------------------------
// Certificate drawing constants
// ---------------------------------------------------------------------------

const PAGE_W = 210;
const PAGE_H = 297;

const ACCENT_COLORS: Record<Exclude<UrkundenTyp, 'nicht ermittelbar'>, [number, number, number]> = {
  Ehrenurkunde: [212, 175, 55], // #D4AF37
  Siegerurkunde: [156, 163, 175], // #9CA3AF
  Teilnahmeurkunde: [205, 127, 50], // #CD7F32
};

// ---------------------------------------------------------------------------
// Sorting helpers
// ---------------------------------------------------------------------------

const SORT_LABELS: Record<PdfSortMode, string> = {
  klasse: 'Nach Klasse',
  urkunde: 'Nach Urkundentyp',
  name: 'Nach Name',
};

const URKUNDEN_ORDER: Record<string, number> = {
  Ehrenurkunde: 0,
  Siegerurkunde: 1,
  Teilnahmeurkunde: 2,
};

function sortParticipants(list: Participant[], mode: PdfSortMode): Participant[] {
  const sorted = [...list];
  sorted.sort((a, b) => {
    switch (mode) {
      case 'klasse': {
        const cmp = a.klasse.localeCompare(b.klasse, 'de');
        if (cmp !== 0) return cmp;
        return a.nachname.localeCompare(b.nachname, 'de');
      }
      case 'urkunde': {
        const oa = URKUNDEN_ORDER[a.urkunde] ?? 9;
        const ob = URKUNDEN_ORDER[b.urkunde] ?? 9;
        if (oa !== ob) return oa - ob;
        return a.nachname.localeCompare(b.nachname, 'de');
      }
      case 'name': {
        const cmp = a.nachname.localeCompare(b.nachname, 'de');
        if (cmp !== 0) return cmp;
        return a.vorname.localeCompare(b.vorname, 'de');
      }
    }
  });
  return sorted;
}

// ---------------------------------------------------------------------------
// Certificate page renderer (Minimalist left-aligned)
// ---------------------------------------------------------------------------

function drawCertificatePage(
  doc: jsPDF,
  participant: Participant,
  bjsLogoBase64: string,
  gfgLogoBase64: string,
  eventInfo: EventInfo,
) {
  const typ = participant.urkunde as Exclude<UrkundenTyp, 'nicht ermittelbar'>;
  const accent = ACCENT_COLORS[typ] || [229, 231, 235];

  // White background
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

  // Vertical accent bar (left edge)
  doc.setFillColor(accent[0], accent[1], accent[2]);
  doc.rect(0, 0, 3, PAGE_H, 'F'); // 3mm width

  const leftMargin = 16;
  let currentY = 20;

  // --- Header with Logos ---
  try {
    doc.addImage(bjsLogoBase64, 'PNG', leftMargin, currentY, 20, 16);
  } catch {}
  
  try {
    // Right align the school logo
    doc.addImage(gfgLogoBase64, 'JPEG', PAGE_W - 16 - 20, currentY, 20, 20);
  } catch {}

  currentY += 28;

  // --- Subtitle ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor('#6B7280'); // Gray 500
  const eventTyp = eventInfo.typ || 'Leichtathletik';
  doc.text(`BUNDESJUGENDSPIELE · ${eventTyp.toUpperCase()}`, leftMargin, currentY);

  currentY += 12;

  // --- Title (Certificate Type) ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(accent[0], accent[1], accent[2]);
  doc.text(typ.toUpperCase(), leftMargin, currentY);

  currentY += 20;

  // --- Participant Name ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor('#111827'); // Gray 900
  doc.text(`${participant.vorname} ${participant.nachname}`, leftMargin, currentY);

  currentY += 8;

  // --- Class and Age ---
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor('#6B7280'); // Gray 500
  doc.text(`Klasse ${participant.klasse}  •  Alter: ${participant.alter}`, leftMargin, currentY);

  currentY += 16;

  // --- Points ---
  if (participant.gesamtpunkte !== null) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor('#374151'); // Gray 700
    
    // Mix of normal and bold text for "hat mit [punkte] Punkten teilgenommen."
    doc.text('hat mit ', leftMargin, currentY);
    const prefixW = doc.getTextWidth('hat mit ');
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor('#111827');
    doc.text(String(participant.gesamtpunkte), leftMargin + prefixW, currentY);
    const pointsW = doc.getTextWidth(String(participant.gesamtpunkte));
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor('#374151');
    doc.text(' Punkten teilgenommen.', leftMargin + prefixW + pointsW + 1, currentY);
    
    currentY += 20;
  }

  // --- Disciplines Table ---
  const disciplines = participant.disziplinen.filter((d) => d.ergebnis || d.punkte !== null);
  if (disciplines.length > 0) {
    const colNameX = leftMargin;
    const colResultX = leftMargin + 80;
    const colPointsX = PAGE_W - 16; // Right aligned

    // Table Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor('#9CA3AF'); // Gray 400
    doc.text('DISZIPLIN', colNameX, currentY);
    doc.text('ERGEBNIS', colResultX, currentY);
    doc.text('PUNKTE', colPointsX, currentY, { align: 'right' });

    currentY += 3;
    doc.setDrawColor('#E5E7EB'); // Gray 200
    doc.setLineWidth(0.4);
    doc.line(leftMargin, currentY, PAGE_W - 16, currentY);
    
    currentY += 8;

    // Table Rows
    doc.setFontSize(10);
    
    for (const disziplin of disciplines) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor('#111827'); // Gray 900
      doc.text(disziplin.name, colNameX, currentY);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor('#6B7280'); // Gray 500
      let resText = String(disziplin.ergebnis || '–').trim();
      
      if (!/[a-zA-Z]/.test(resText) && resText !== '–') {
        const nameLower = disziplin.name.toLowerCase();
        if (nameLower.includes('lauf') || nameLower.includes('800') || nameLower.includes('1000') || nameLower.includes('sprint')) {
          resText = resText.includes(':') ? `${resText} min` : `${resText} Sek.`;
        } else if (nameLower.includes('sprung') || nameLower.includes('wurf') || nameLower.includes('ball') || nameLower.includes('stoß') || nameLower.includes('kugel')) {
          resText = `${resText} m`;
        }
      }
      
      doc.text(resText, colResultX, currentY);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor('#111827'); // Gray 900
      doc.text(disziplin.punkte !== null ? String(disziplin.punkte) : '–', colPointsX, currentY, { align: 'right' });

      currentY += 4;
      
      // subtle separator line
      doc.setDrawColor('#F3F4F6'); // Gray 100
      doc.setLineWidth(0.2);
      doc.line(leftMargin, currentY, PAGE_W - 16, currentY);
      
      currentY += 8;
    }
  }

  // --- Footer ---
  const footerY = PAGE_H - 35;
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor('#374151');
  doc.text('Georg-Forster-Gesamtschule', leftMargin, footerY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor('#6B7280');
  doc.text('Humboldtstraße 1, 55286 Wörrstadt', leftMargin, footerY + 5);

  const today = new Date().toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor('#374151');
  doc.text(`Wörrstadt, den ${today}`, leftMargin, footerY + 20);

  // Signature line
  doc.setDrawColor('#D1D5DB'); // Gray 300
  doc.setLineWidth(0.3);
  doc.line(PAGE_W - 70, footerY + 16, PAGE_W - 16, footerY + 16);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor('#9CA3AF'); // Gray 400
  doc.text('Schulleitung', PAGE_W - 70, footerY + 20);
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function PdfGenerator({ participants, eventInfo }: PdfGeneratorProps) {
  const [sortMode, setSortMode] = useState<PdfSortMode>('klasse');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  const validParticipants = participants.filter((p) => p.urkunde !== 'nicht ermittelbar');
  const count = validParticipants.length;

  const handleGenerate = async () => {
    if (count === 0 || isGenerating) return;

    setIsGenerating(true);
    setShowSuccess(false);
    setProgress(0);
    setCurrentPage(0);

    const sorted = sortParticipants(validParticipants, sortMode);
    setTotalPages(sorted.length);

    try {
      const [bjsBase64, gfgBase64] = await Promise.all([
        svgToBase64(bjsLogo, 300, 250),
        loadImageAsBase64(gfgLogo),
      ]);

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      for (let i = 0; i < sorted.length; i++) {
        if (i > 0) doc.addPage();
        drawCertificatePage(doc, sorted[i], bjsBase64, gfgBase64, eventInfo);
        
        setCurrentPage(i + 1);
        setProgress(((i + 1) / sorted.length) * 100);
        await new Promise((r) => setTimeout(r, 10));
      }

      const dateStr = new Date().toISOString().slice(0, 10);
      const modeLabel = sortMode.charAt(0).toUpperCase() + sortMode.slice(1);
      const filename = `BJS_Urkunden_nach_${modeLabel}_${dateStr}.pdf`;

      doc.save(filename);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 4000);
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="rounded-xl border border-dark-border bg-dark-surface p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-text-primary">PDF Export</h3>
          <p className="mt-1 text-sm text-text-secondary">
            {count} {count === 1 ? 'Urkunde' : 'Urkunden'} zum Generieren
            {eventInfo.name && (
              <span className="text-text-muted"> · {eventInfo.name}</span>
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="pdf-sort-mode" className="mb-1.5 block text-sm font-medium text-text-secondary">
            Sortierung
          </label>
          <select
            id="pdf-sort-mode"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as PdfSortMode)}
            disabled={isGenerating}
            className="w-full rounded-lg border border-dark-border bg-dark-elevated px-4 py-2.5 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {(Object.entries(SORT_LABELS) as [PdfSortMode, string][]).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isGenerating || count === 0}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isGenerating ? (
            <><Loader2 size={18} className="animate-spin" /> Generiere…</>
          ) : (
            <><FileDown size={18} /> PDF generieren</>
          )}
        </button>
      </div>

      {isGenerating && (
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs text-text-secondary">
            <span>Seite {currentPage} von {totalPages}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-dark-elevated">
            <div className="h-full rounded-full bg-primary transition-all duration-200 ease-out" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {showSuccess && !isGenerating && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-success/20 bg-success/10 px-4 py-3 text-sm text-success">
          <CheckCircle size={16} />
          <span>{totalPages} {totalPages === 1 ? 'Urkunde' : 'Urkunden'} erfolgreich generiert und heruntergeladen!</span>
        </div>
      )}
    </div>
  );
}
