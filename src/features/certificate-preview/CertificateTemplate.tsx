import { useMemo } from 'react';
import type { Participant, EventInfo, UrkundenTyp } from '../../shared/types';
import bjsLogo from '../../shared/assets/buju.svg';
import gfgLogo from '../../shared/assets/gfg.jpg';

interface CertificateTemplateProps {
  participant: Participant;
  eventInfo: EventInfo;
  compact?: boolean;
}

interface CertificateTheme {
  accent: string;
  label: string;
}

function getTheme(urkunde: UrkundenTyp): CertificateTheme {
  switch (urkunde) {
    case 'Ehrenurkunde':
      return { accent: '#D4AF37', label: 'EHRENURKUNDE' };
    case 'Siegerurkunde':
      return { accent: '#9CA3AF', label: 'SIEGERURKUNDE' };
    case 'Teilnahmeurkunde':
      return { accent: '#CD7F32', label: 'TEILNAHMEURKUNDE' };
    default:
      return { accent: '#E5E7EB', label: urkunde.toUpperCase() };
  }
}

function formatDateGerman(): string {
  const now = new Date();
  return now.toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatErgebnis(disziplin: { name: string; ergebnis: string }): string {
  const name = disziplin.name.toLowerCase();
  const val = String(disziplin.ergebnis).trim();

  // If the result already contains letters, we assume a unit (or text like "n.a.") is already present
  if (/[a-zA-Z]/.test(val)) {
    return val;
  }

  if (name.includes('lauf') || name.includes('800') || name.includes('1000') || name.includes('sprint')) {
    if (val.includes(':')) return `${val} min`;
    return `${val} Sek.`;
  }
  if (name.includes('sprung') || name.includes('wurf') || name.includes('ball') || name.includes('stoß') || name.includes('kugel')) {
    return `${val} m`;
  }
  return val;
}

export default function CertificateTemplate({
  participant,
  eventInfo,
  compact = false,
}: CertificateTemplateProps) {
  const theme = useMemo(() => getTheme(participant.urkunde), [participant.urkunde]);
  const todayFormatted = useMemo(() => formatDateGerman(), []);

  const FULL_WIDTH = '210mm';
  const FULL_HEIGHT = '297mm';

  const compactOuterWidth = 320;
  const scaleFactor = compactOuterWidth / 794; // 210mm ≈ 794px at 96dpi

  const certificateContent = (
    <div
      id={`certificate-${participant.id}`}
      className="certificate-page"
      style={{
        width: FULL_WIDTH,
        height: FULL_HEIGHT,
        background: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
        color: '#111827',
        boxSizing: 'border-box',
      }}
    >
      {/* Minimalist vertical accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          width: '12px',
          backgroundColor: theme.accent,
        }}
      />

      {/* Main Content Container (left-aligned, with padding for the accent bar) */}
      <div
        style={{
          padding: '48px 48px 48px 60px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
      >
        {/* Header with Logos */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '40px',
          }}
        >
          <img
            src={bjsLogo}
            alt="Bundesjugendspiele"
            style={{ height: '48px', width: 'auto', objectFit: 'contain' }}
          />
          <img
            src={gfgLogo}
            alt="Georg-Forster-Gesamtschule"
            style={{ height: '48px', width: 'auto', objectFit: 'contain', borderRadius: '4px' }}
          />
        </div>

        {/* Event Subtitle */}
        <div
          style={{
            fontSize: '12px',
            fontWeight: 600,
            letterSpacing: '2px',
            textTransform: 'uppercase',
            color: '#6B7280',
            marginBottom: '16px',
          }}
        >
          Bundesjugendspiele · {eventInfo.typ || 'Leichtathletik'}
        </div>

        {/* Certificate Title */}
        <h1
          style={{
            fontSize: '42px',
            fontWeight: 800,
            letterSpacing: '-1px',
            color: theme.accent,
            margin: '0 0 48px 0',
            lineHeight: 1,
          }}
        >
          {theme.label}
        </h1>

        {/* Participant Info */}
        <div style={{ marginBottom: '16px' }}>
          <div
            style={{
              fontSize: '36px',
              fontWeight: 800,
              letterSpacing: '-0.5px',
              color: '#111827',
              lineHeight: 1.2,
              marginBottom: '8px',
            }}
          >
            {participant.vorname} {participant.nachname}
          </div>
          <div style={{ fontSize: '16px', color: '#6B7280', fontWeight: 500 }}>
            Klasse {participant.klasse} <span style={{ margin: '0 8px' }}>•</span> Alter: {participant.alter}
          </div>
        </div>

        {/* Points */}
        {participant.gesamtpunkte !== null && (
          <div
            style={{
              fontSize: '18px',
              color: '#374151',
              fontWeight: 400,
              marginBottom: '48px',
            }}
          >
            hat mit <strong style={{ color: '#111827', fontWeight: 700 }}>{participant.gesamtpunkte}</strong> Punkten teilgenommen.
          </div>
        )}

        {/* Disciplines Table */}
        {participant.disziplinen.length > 0 && (
          <div style={{ flex: 1 }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '14px',
              }}
            >
              <thead>
                <tr>
                  <th
                    style={{
                      textAlign: 'left',
                      padding: '12px 0',
                      borderBottom: '2px solid #E5E7EB',
                      color: '#9CA3AF',
                      fontWeight: 600,
                      fontSize: '11px',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                    }}
                  >
                    Disziplin
                  </th>
                  <th
                    style={{
                      textAlign: 'left',
                      padding: '12px 0',
                      borderBottom: '2px solid #E5E7EB',
                      color: '#9CA3AF',
                      fontWeight: 600,
                      fontSize: '11px',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                    }}
                  >
                    Ergebnis
                  </th>
                  <th
                    style={{
                      textAlign: 'right',
                      padding: '12px 0',
                      borderBottom: '2px solid #E5E7EB',
                      color: '#9CA3AF',
                      fontWeight: 600,
                      fontSize: '11px',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                    }}
                  >
                    Punkte
                  </th>
                </tr>
              </thead>
              <tbody>
                {participant.disziplinen.map((d, i) => (
                  <tr key={i}>
                    <td
                      style={{
                        padding: '12px 0',
                        color: '#111827',
                        borderBottom: '1px solid #F3F4F6',
                        fontWeight: 500,
                      }}
                    >
                      {d.name}
                    </td>
                    <td
                      style={{
                        padding: '12px 0',
                        color: '#6B7280',
                        borderBottom: '1px solid #F3F4F6',
                      }}
                    >
                      {formatErgebnis(d)}
                    </td>
                    <td
                      style={{
                        padding: '12px 0',
                        textAlign: 'right',
                        color: '#111827',
                        fontWeight: 600,
                        borderBottom: '1px solid #F3F4F6',
                      }}
                    >
                      {d.punkte !== null ? d.punkte : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop: 'auto', paddingTop: '40px' }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#374151' }}>
            Georg-Forster-Gesamtschule
          </div>
          <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '4px' }}>
            Humboldtstraße 1, 55286 Wörrstadt
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginTop: '32px',
            }}
          >
            <div style={{ fontSize: '12px', color: '#374151', fontWeight: 500 }}>
              Wörrstadt, den {todayFormatted}
            </div>
            <div style={{ width: '200px' }}>
              <div style={{ borderBottom: '1px solid #D1D5DB', marginBottom: '8px' }} />
              <div style={{ fontSize: '10px', color: '#9CA3AF', letterSpacing: '0.5px' }}>
                Schulleitung
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (compact) {
    const compactOuterHeight = Math.round((297 / 210) * compactOuterWidth);
    return (
      <div
        style={{
          width: `${compactOuterWidth}px`,
          height: `${compactOuterHeight}px`,
          overflow: 'hidden',
          borderRadius: '8px',
          position: 'relative',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        }}
      >
        <div
          style={{
            transform: `scale(${scaleFactor})`,
            transformOrigin: 'top left',
            width: FULL_WIDTH,
            height: FULL_HEIGHT,
          }}
        >
          {certificateContent}
        </div>
      </div>
    );
  }

  return certificateContent;
}
