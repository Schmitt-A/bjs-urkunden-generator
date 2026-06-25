import { FileX } from 'lucide-react';
import type { Participant, EventInfo } from '../../shared/types';
import CertificateTemplate from './CertificateTemplate';

interface CertificateGridProps {
  participants: Participant[];
  eventInfo: EventInfo;
  onSelect: (participant: Participant) => void;
}

function getUrkundeBadgeColor(urkunde: string): string {
  switch (urkunde) {
    case 'Ehrenurkunde':
      return 'text-gold';
    case 'Siegerurkunde':
      return 'text-silver';
    case 'Teilnahmeurkunde':
      return 'text-bronze';
    default:
      return 'text-text-muted';
  }
}

export default function CertificateGrid({
  participants,
  eventInfo,
  onSelect,
}: CertificateGridProps) {
  if (participants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="rounded-2xl bg-dark-elevated/50 p-6 backdrop-blur-sm">
          <FileX className="mx-auto mb-4 h-12 w-12 text-text-muted" />
          <h3 className="mb-2 text-lg font-semibold text-text-primary">
            Keine Teilnehmer gefunden
          </h3>
          <p className="max-w-sm text-sm text-text-secondary">
            Es gibt keine Teilnehmer, die den aktuellen Filterkriterien
            entsprechen. Passe die Filter an, um Ergebnisse zu sehen.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {participants.map((participant, index) => (
        <button
          key={participant.id}
          type="button"
          onClick={() => onSelect(participant)}
          className="group cursor-pointer rounded-xl border border-dark-border bg-dark-surface/60 p-3 text-left backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-dark-bg"
          style={{
            animationName: 'fadeInUp',
            animationDuration: '0.5s',
            animationTimingFunction: 'ease-out',
            animationFillMode: 'both',
            animationDelay: `${Math.min(index * 60, 600)}ms`,
          }}
        >
          {/* Certificate thumbnail */}
          <div className="overflow-hidden rounded-lg">
            <CertificateTemplate
              participant={participant}
              eventInfo={eventInfo}
              compact
            />
          </div>

          {/* Label below card */}
          <div className="mt-3 px-1">
            <div className="truncate text-sm font-medium text-text-primary transition-colors group-hover:text-primary-light">
              {participant.vorname} {participant.nachname}
            </div>
            <div className="mt-0.5 flex items-center justify-between">
              <span className={`text-xs font-medium ${getUrkundeBadgeColor(participant.urkunde)}`}>
                {participant.urkunde}
              </span>
              {participant.gesamtpunkte !== null && (
                <span className="text-xs text-text-muted">
                  {participant.gesamtpunkte} Pkt
                </span>
              )}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
