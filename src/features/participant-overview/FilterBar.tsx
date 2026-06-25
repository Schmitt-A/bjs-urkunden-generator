import { useCallback } from 'react';
import { Search, ArrowUpDown, X } from 'lucide-react';
import type { FilterState, UrkundenTyp, Geschlecht, SortField, SortDirection } from '../../shared/types';

interface FilterBarProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  availableKlassen: string[];
}

const URKUNDEN_OPTIONS: Array<{ value: UrkundenTyp | 'alle'; label: string }> = [
  { value: 'alle', label: 'Alle Urkunden' },
  { value: 'Ehrenurkunde', label: 'Ehrenurkunde' },
  { value: 'Siegerurkunde', label: 'Siegerurkunde' },
  { value: 'Teilnahmeurkunde', label: 'Teilnahmeurkunde' },
];

const GESCHLECHT_OPTIONS: Array<{ value: Geschlecht | 'alle'; label: string }> = [
  { value: 'alle', label: 'Alle' },
  { value: 'männlich', label: 'Männlich' },
  { value: 'weiblich', label: 'Weiblich' },
];

const SORT_OPTIONS: Array<{ value: SortField; label: string }> = [
  { value: 'name', label: 'Name' },
  { value: 'klasse', label: 'Klasse' },
  { value: 'urkunde', label: 'Urkundentyp' },
  { value: 'punkte', label: 'Punkte' },
];

const selectBaseClass = `
  appearance-none rounded-lg border border-dark-border bg-dark-elevated
  px-3 py-2 pr-8 text-sm text-text-primary
  transition-all duration-200
  hover:border-primary/40
  focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
  cursor-pointer
  bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='12'%20height='12'%20viewBox='0%200%2024%2024'%20fill='none'%20stroke='%239CA3AF'%20stroke-width='2'%20stroke-linecap='round'%20stroke-linejoin='round'%3E%3Cpolyline%20points='6%209%2012%2015%2018%209'%3E%3C/polyline%3E%3C/svg%3E")]
  bg-[position:right_0.5rem_center] bg-no-repeat
`.trim();

export default function FilterBar({
  filters,
  onFiltersChange,
  availableKlassen,
}: FilterBarProps) {
  const update = useCallback(
    (patch: Partial<FilterState>) => {
      onFiltersChange({ ...filters, ...patch });
    },
    [filters, onFiltersChange],
  );

  const toggleKlasse = useCallback(
    (klasse: string) => {
      const next = filters.klassen.includes(klasse)
        ? filters.klassen.filter((k) => k !== klasse)
        : [...filters.klassen, klasse];
      update({ klassen: next });
    },
    [filters.klassen, update],
  );

  const clearAllKlassen = useCallback(() => {
    update({ klassen: [] });
  }, [update]);

  const toggleSortDirection = useCallback(() => {
    const next: SortDirection = filters.sortDirection === 'asc' ? 'desc' : 'asc';
    update({ sortDirection: next });
  }, [filters.sortDirection, update]);

  const hasActiveFilters =
    filters.search !== '' ||
    filters.urkundenTyp !== 'alle' ||
    filters.geschlecht !== 'alle' ||
    filters.klassen.length > 0;

  return (
    <div className="space-y-4">
      {/* Row 1: Search + Dropdowns + Sort */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            placeholder="Name suchen…"
            className="
              w-full rounded-lg border border-dark-border bg-dark-elevated
              py-2 pl-9 pr-3 text-sm text-text-primary
              placeholder:text-text-muted
              transition-all duration-200
              hover:border-primary/40
              focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
            "
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => update({ search: '' })}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-text-muted hover:text-text-secondary transition-colors rounded"
              aria-label="Suche zurücksetzen"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Urkundentyp */}
        <select
          value={filters.urkundenTyp}
          onChange={(e) =>
            update({ urkundenTyp: e.target.value as UrkundenTyp | 'alle' })
          }
          className={selectBaseClass}
          aria-label="Urkundentyp filtern"
        >
          {URKUNDEN_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Geschlecht */}
        <select
          value={filters.geschlecht}
          onChange={(e) =>
            update({ geschlecht: e.target.value as Geschlecht | 'alle' })
          }
          className={selectBaseClass}
          aria-label="Geschlecht filtern"
        >
          {GESCHLECHT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Divider */}
        <div className="hidden sm:block h-8 w-px bg-dark-border" />

        {/* Sort field */}
        <select
          value={filters.sortField}
          onChange={(e) => update({ sortField: e.target.value as SortField })}
          className={selectBaseClass}
          aria-label="Sortieren nach"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Sort direction */}
        <button
          type="button"
          onClick={toggleSortDirection}
          className={`
            flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg
            border border-dark-border bg-dark-elevated
            text-text-secondary transition-all duration-200
            hover:border-primary/40 hover:text-primary-light
            focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
          `}
          aria-label={`Sortierung: ${filters.sortDirection === 'asc' ? 'Aufsteigend' : 'Absteigend'}`}
          title={filters.sortDirection === 'asc' ? 'Aufsteigend' : 'Absteigend'}
        >
          <ArrowUpDown
            className={`h-4 w-4 transition-transform duration-200 ${
              filters.sortDirection === 'desc' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Clear filters */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() =>
              update({
                search: '',
                urkundenTyp: 'alle',
                geschlecht: 'alle',
                klassen: [],
              })
            }
            className="
              flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium
              text-text-muted hover:text-danger transition-colors
            "
            aria-label="Alle Filter zurücksetzen"
          >
            <X className="h-3.5 w-3.5" />
            Filter zurücksetzen
          </button>
        )}
      </div>

      {/* Row 2: Klassen chips */}
      {availableKlassen.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-text-muted mr-1">
            Klassen:
          </span>

          {availableKlassen.map((klasse) => {
            const isActive = filters.klassen.includes(klasse);
            return (
              <button
                key={klasse}
                type="button"
                onClick={() => toggleKlasse(klasse)}
                className={`
                  rounded-lg px-3 py-1.5 text-xs font-medium
                  border transition-all duration-200
                  ${
                    isActive
                      ? 'border-primary bg-primary/15 text-primary-light shadow-sm shadow-primary/10'
                      : 'border-dark-border bg-dark-elevated text-text-secondary hover:border-primary/30 hover:text-text-primary'
                  }
                `}
              >
                {klasse}
              </button>
            );
          })}

          {filters.klassen.length > 0 && (
            <button
              type="button"
              onClick={clearAllKlassen}
              className="ml-1 text-xs text-text-muted hover:text-text-secondary transition-colors underline underline-offset-2"
            >
              Alle abwählen
            </button>
          )}
        </div>
      )}
    </div>
  );
}
