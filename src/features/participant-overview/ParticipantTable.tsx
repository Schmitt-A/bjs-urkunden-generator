import { useMemo } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import type { Participant, FilterState, SortField } from '../../shared/types';

interface ParticipantTableProps {
  participants: Participant[];
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onSelectParticipant: (participant: Participant) => void;
}

const urkundeColors: Record<string, string> = {
  Ehrenurkunde: 'text-gold',
  Siegerurkunde: 'text-silver',
  Teilnahmeurkunde: 'text-bronze',
  'nicht ermittelbar': 'text-text-muted',
};

const urkundeBadgeColors: Record<string, string> = {
  Ehrenurkunde: 'bg-gold/15 text-gold border-gold/30',
  Siegerurkunde: 'bg-silver/15 text-silver border-silver/30',
  Teilnahmeurkunde: 'bg-bronze/15 text-bronze border-bronze/30',
  'nicht ermittelbar': 'bg-dark-elevated text-text-muted border-dark-border',
};

export default function ParticipantTable({
  participants,
  filters,
  onFiltersChange,
  onSelectParticipant,
}: ParticipantTableProps) {
  const filteredAndSorted = useMemo(() => {
    let result = [...participants];

    // Filter by search
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.vorname.toLowerCase().includes(q) ||
          p.nachname.toLowerCase().includes(q)
      );
    }

    // Filter by Urkundentyp
    if (filters.urkundenTyp !== 'alle') {
      result = result.filter((p) => p.urkunde === filters.urkundenTyp);
    }

    // Filter by Klassen
    if (filters.klassen.length > 0) {
      result = result.filter((p) => filters.klassen.includes(p.klasse));
    }

    // Filter by Geschlecht
    if (filters.geschlecht !== 'alle') {
      result = result.filter((p) => p.geschlecht === filters.geschlecht);
    }

    // Sort
    result.sort((a, b) => {
      let cmp = 0;
      switch (filters.sortField) {
        case 'name':
          cmp = `${a.nachname} ${a.vorname}`.localeCompare(`${b.nachname} ${b.vorname}`, 'de');
          break;
        case 'klasse':
          cmp = a.klasse.localeCompare(b.klasse, 'de');
          break;
        case 'urkunde': {
          const order = { Ehrenurkunde: 0, Siegerurkunde: 1, Teilnahmeurkunde: 2, 'nicht ermittelbar': 3 };
          cmp = (order[a.urkunde] ?? 4) - (order[b.urkunde] ?? 4);
          break;
        }
        case 'punkte':
          cmp = (a.gesamtpunkte ?? 0) - (b.gesamtpunkte ?? 0);
          break;
      }
      return filters.sortDirection === 'desc' ? -cmp : cmp;
    });

    return result;
  }, [participants, filters]);

  const handleSort = (field: SortField) => {
    if (filters.sortField === field) {
      onFiltersChange({
        ...filters,
        sortDirection: filters.sortDirection === 'asc' ? 'desc' : 'asc',
      });
    } else {
      onFiltersChange({ ...filters, sortField: field, sortDirection: 'asc' });
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (filters.sortField !== field) return null;
    return filters.sortDirection === 'asc' ? (
      <ChevronUp className="w-4 h-4 inline ml-1" />
    ) : (
      <ChevronDown className="w-4 h-4 inline ml-1" />
    );
  };

  const headerClass =
    'px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider cursor-pointer hover:text-text-primary transition-colors select-none';

  return (
    <div className="animate-fade-in-up">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-text-secondary">
          {filteredAndSorted.length} von {participants.length} Teilnehmern
        </p>
      </div>

      <div className="rounded-xl border border-dark-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-dark-elevated/60">
                <th className={headerClass} onClick={() => handleSort('name')}>
                  Name <SortIcon field="name" />
                </th>
                <th className={headerClass} onClick={() => handleSort('klasse')}>
                  Klasse <SortIcon field="klasse" />
                </th>
                <th className={`${headerClass} hidden sm:table-cell`}>Geschlecht</th>
                <th className={headerClass} onClick={() => handleSort('urkunde')}>
                  Urkunde <SortIcon field="urkunde" />
                </th>
                <th className={headerClass} onClick={() => handleSort('punkte')}>
                  Punkte <SortIcon field="punkte" />
                </th>
                <th className={`${headerClass} hidden lg:table-cell`}>Disziplinen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/50">
              {filteredAndSorted.map((p, idx) => (
                <tr
                  key={p.id}
                  onClick={() => onSelectParticipant(p)}
                  className="hover:bg-dark-elevated/40 cursor-pointer transition-colors group"
                  style={{ animationDelay: `${Math.min(idx * 20, 500)}ms` }}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          p.urkunde === 'Ehrenurkunde'
                            ? 'bg-gold'
                            : p.urkunde === 'Siegerurkunde'
                            ? 'bg-silver'
                            : p.urkunde === 'Teilnahmeurkunde'
                            ? 'bg-bronze'
                            : 'bg-dark-border'
                        }`}
                      />
                      <span className="font-medium text-text-primary group-hover:text-primary-light transition-colors">
                        {p.nachname}, {p.vorname}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-text-secondary text-sm">{p.klasse}</td>
                  <td className="px-4 py-3 text-text-secondary text-sm hidden sm:table-cell">
                    {p.geschlecht === 'männlich' ? '♂' : '♀'} {p.geschlecht}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2.5 py-1 text-xs font-medium rounded-full border ${
                        urkundeBadgeColors[p.urkunde] || ''
                      }`}
                    >
                      {p.urkunde}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold tabular-nums ${urkundeColors[p.urkunde] || ''}`}>
                      {p.gesamtpunkte ?? '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {p.disziplinen.map((d, i) => (
                        <span
                          key={i}
                          className="text-xs bg-dark-elevated px-2 py-0.5 rounded text-text-muted"
                        >
                          {d.name.replace(/.*:\s*/, '')}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredAndSorted.length === 0 && (
          <div className="text-center py-12 text-text-muted">
            <p className="text-lg">Keine Teilnehmer gefunden</p>
            <p className="text-sm mt-1">Passe die Filter an, um Ergebnisse zu sehen.</p>
          </div>
        )}
      </div>
    </div>
  );
}
