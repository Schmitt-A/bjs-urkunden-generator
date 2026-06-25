import { useState, useMemo, useCallback } from 'react';
import { Trophy, Upload, Eye, FileDown, X } from 'lucide-react';
import type { AppData, Participant, FilterState } from './shared/types';
import FileUploadZone from './features/file-upload/FileUploadZone';
import StatsDashboard from './features/participant-overview/StatsDashboard';
import FilterBar from './features/participant-overview/FilterBar';
import ParticipantTable from './features/participant-overview/ParticipantTable';
import CertificateTemplate from './features/certificate-preview/CertificateTemplate';
import CertificateGrid from './features/certificate-preview/CertificateGrid';
import PdfGenerator from './features/pdf-export/PdfGenerator';

type Tab = 'overview' | 'preview' | 'export';

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    urkundenTyp: 'alle',
    klassen: [],
    geschlecht: 'alle',
    sortField: 'name',
    sortDirection: 'asc',
  });

  const availableKlassen = useMemo(() => {
    if (!data) return [];
    const klassen = new Set(data.participants.map((p) => p.klasse));
    return Array.from(klassen).sort((a, b) => a.localeCompare(b, 'de'));
  }, [data]);

  const filteredParticipants = useMemo(() => {
    if (!data) return [];
    let result = [...data.participants];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.vorname.toLowerCase().includes(q) ||
          p.nachname.toLowerCase().includes(q)
      );
    }
    if (filters.urkundenTyp !== 'alle') {
      result = result.filter((p) => p.urkunde === filters.urkundenTyp);
    }
    if (filters.klassen.length > 0) {
      result = result.filter((p) => filters.klassen.includes(p.klasse));
    }
    if (filters.geschlecht !== 'alle') {
      result = result.filter((p) => p.geschlecht === filters.geschlecht);
    }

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
  }, [data, filters]);

  const certificateParticipants = useMemo(() => {
    return filteredParticipants.filter((p) => p.urkunde !== 'nicht ermittelbar');
  }, [filteredParticipants]);

  const handleDataLoaded = useCallback((loadedData: AppData) => {
    setData(loadedData);
    setActiveTab('overview');
    setFilters({
      search: '',
      urkundenTyp: 'alle',
      klassen: [],
      geschlecht: 'alle',
      sortField: 'name',
      sortDirection: 'asc',
    });
  }, []);

  const handleReset = useCallback(() => {
    setData(null);
    setSelectedParticipant(null);
    setActiveTab('overview');
  }, []);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Übersicht', icon: <Trophy className="w-4 h-4" /> },
    { id: 'preview', label: 'Urkunden', icon: <Eye className="w-4 h-4" /> },
    { id: 'export', label: 'PDF Export', icon: <FileDown className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-dark-border bg-dark-bg/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-base font-bold text-text-primary leading-tight">
                  BJS Urkunden
                </h1>
                <p className="text-xs text-text-muted leading-tight">
                  Georg-Forster-Gesamtschule
                </p>
              </div>
            </div>

            {data && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-text-muted hidden sm:block">
                  {data.event.name}
                </span>
                <button
                  onClick={handleReset}
                  className="p-2 rounded-lg hover:bg-dark-elevated text-text-muted hover:text-text-primary transition-colors"
                  title="Neue Datei laden"
                >
                  <Upload className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Tab Navigation */}
          {data && (
            <nav className="flex gap-1 -mb-px">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-text-muted hover:text-text-secondary hover:border-dark-border'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {!data ? (
            <div className="flex items-center justify-center min-h-[60vh]">
              <FileUploadZone onDataLoaded={handleDataLoaded} />
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <StatsDashboard participants={data.participants} />
                  <FilterBar
                    filters={filters}
                    onFiltersChange={setFilters}
                    availableKlassen={availableKlassen}
                  />
                  <ParticipantTable
                    participants={data.participants}
                    filters={filters}
                    onFiltersChange={setFilters}
                    onSelectParticipant={(p) => {
                      setSelectedParticipant(p);
                    }}
                  />
                </div>
              )}

              {activeTab === 'preview' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold">Urkunden-Vorschau</h2>
                      <p className="text-sm text-text-muted mt-1">
                        {certificateParticipants.length} Urkunden
                      </p>
                    </div>
                    <FilterBar
                      filters={filters}
                      onFiltersChange={setFilters}
                      availableKlassen={availableKlassen}
                    />
                  </div>
                  <CertificateGrid
                    participants={certificateParticipants}
                    eventInfo={data.event}
                    onSelect={setSelectedParticipant}
                  />
                </div>
              )}

              {activeTab === 'export' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold">PDF Export</h2>
                    <p className="text-sm text-text-muted mt-1">
                      Generiere eine PDF-Datei mit allen Urkunden
                    </p>
                  </div>
                  <PdfGenerator
                    participants={certificateParticipants}
                    eventInfo={data.event}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Certificate Modal */}
      {selectedParticipant && selectedParticipant.urkunde !== 'nicht ermittelbar' && data && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setSelectedParticipant(null)}
        >
          <div
            className="relative animate-scale-in max-w-[90vw] max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedParticipant(null)}
              className="absolute -top-3 -right-3 z-10 w-8 h-8 rounded-full bg-dark-elevated border border-dark-border flex items-center justify-center text-text-muted hover:text-text-primary transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <CertificateTemplate
              participant={selectedParticipant}
              eventInfo={data.event}
              compact={false}
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-dark-border py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs text-text-muted">
            Georg-Forster-Gesamtschule · Humboldtstraße 1 · 55286 Wörrstadt
          </p>
        </div>
      </footer>
    </div>
  );
}
