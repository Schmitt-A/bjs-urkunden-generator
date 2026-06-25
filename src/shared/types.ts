export interface Disziplin {
  name: string;
  punkte: number | null;
  ergebnis: string;
}

export type UrkundenTyp = 'Ehrenurkunde' | 'Siegerurkunde' | 'Teilnahmeurkunde' | 'nicht ermittelbar';
export type Geschlecht = 'männlich' | 'weiblich';

export interface Participant {
  id: number;
  vorname: string;
  nachname: string;
  alter: number;
  klasse: string;
  riege: string;
  geschlecht: Geschlecht;
  urkunde: UrkundenTyp;
  gesamtpunkte: number | null;
  disziplinen: Disziplin[];
}

export interface RiegeInfo {
  name: string;
  anzahl: number;
}

export interface EventInfo {
  name: string;
  typ: string;
  riegen: RiegeInfo[];
}

export interface AppData {
  event: EventInfo;
  participants: Participant[];
}

export type SortField = 'name' | 'klasse' | 'urkunde' | 'punkte';
export type SortDirection = 'asc' | 'desc';

export interface FilterState {
  search: string;
  urkundenTyp: UrkundenTyp | 'alle';
  klassen: string[];
  geschlecht: Geschlecht | 'alle';
  sortField: SortField;
  sortDirection: SortDirection;
}

export type PdfSortMode = 'klasse' | 'urkunde' | 'name';
