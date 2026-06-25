import { useState, useRef, useCallback, type DragEvent, type ChangeEvent } from 'react';
import { Upload, CheckCircle2, AlertCircle, FileSpreadsheet } from 'lucide-react';
import type { AppData } from '../../shared/types';
import { parseXlsx } from './xlsxParser';

interface FileUploadZoneProps {
  onDataLoaded: (data: AppData) => void;
}

type UploadState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; fileName: string; participantCount: number }
  | { status: 'error'; message: string };

export default function FileUploadZone({ onDataLoaded }: FileUploadZoneProps) {
  const [state, setState] = useState<UploadState>({ status: 'idle' });
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    async (file: File) => {
      if (!file.name.endsWith('.xlsx')) {
        setState({
          status: 'error',
          message: 'Bitte eine .xlsx-Datei auswählen.',
        });
        return;
      }

      setState({ status: 'loading' });

      try {
        const buffer = await file.arrayBuffer();
        const data = parseXlsx(buffer);

        setState({
          status: 'success',
          fileName: file.name,
          participantCount: data.participants.length,
        });

        onDataLoaded(data);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Fehler beim Lesen der Datei.';
        setState({ status: 'error', message });
      }
    },
    [onDataLoaded],
  );

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        processFile(file);
      }
    },
    [processFile],
  );

  const handleFileChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        processFile(file);
      }
      // Reset input so the same file can be selected again
      e.target.value = '';
    },
    [processFile],
  );

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleReset = useCallback(() => {
    setState({ status: 'idle' });
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Excel-Datei auswählen"
      />

      {/* Success state */}
      {state.status === 'success' && (
        <div className="animate-scale-in rounded-2xl border border-success/30 bg-dark-surface/80 backdrop-blur-sm p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
            <CheckCircle2 className="h-8 w-8 text-success" />
          </div>
          <h3 className="text-lg font-semibold text-text-primary mb-1">
            Datei erfolgreich geladen
          </h3>
          <div className="flex items-center justify-center gap-2 text-text-secondary mb-2">
            <FileSpreadsheet className="h-4 w-4" />
            <span className="text-sm">{state.fileName}</span>
          </div>
          <p className="text-2xl font-bold text-success mb-4">
            {state.participantCount}{' '}
            <span className="text-base font-medium text-text-secondary">
              Teilnehmer geladen
            </span>
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="text-sm text-text-muted hover:text-text-secondary transition-colors underline underline-offset-2"
          >
            Andere Datei laden
          </button>
        </div>
      )}

      {/* Error state */}
      {state.status === 'error' && (
        <div className="animate-scale-in rounded-2xl border border-danger/30 bg-dark-surface/80 backdrop-blur-sm p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-danger/10">
            <AlertCircle className="h-8 w-8 text-danger" />
          </div>
          <h3 className="text-lg font-semibold text-text-primary mb-1">
            Fehler beim Laden
          </h3>
          <p className="text-sm text-text-secondary mb-4">{state.message}</p>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-lg bg-dark-elevated px-4 py-2 text-sm font-medium text-text-primary hover:bg-dark-border transition-colors"
          >
            Erneut versuchen
          </button>
        </div>
      )}

      {/* Idle / Loading state — Drop zone */}
      {(state.status === 'idle' || state.status === 'loading') && (
        <div
          role="button"
          tabIndex={0}
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleClick();
            }
          }}
          className={`
            group relative cursor-pointer rounded-2xl border-2 border-dashed p-12
            transition-all duration-300 ease-out
            bg-dark-surface/80 backdrop-blur-sm
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-dark-bg
            ${
              isDragOver
                ? 'animate-pulse-border border-primary bg-primary/5 scale-[1.01]'
                : 'border-dark-border hover:border-primary/50 hover:bg-dark-elevated/50'
            }
            ${state.status === 'loading' ? 'pointer-events-none opacity-70' : ''}
          `}
        >
          {/* Subtle gradient overlay on hover */}
          <div
            className={`
              absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300
              bg-gradient-to-b from-primary/5 to-transparent
              ${isDragOver ? 'opacity-100' : 'group-hover:opacity-100'}
            `}
          />

          <div className="relative flex flex-col items-center gap-4 text-center">
            {/* Icon */}
            <div
              className={`
                flex h-20 w-20 items-center justify-center rounded-2xl transition-all duration-300
                ${
                  isDragOver
                    ? 'bg-primary/20 scale-110'
                    : 'bg-dark-elevated group-hover:bg-primary/10'
                }
              `}
            >
              {state.status === 'loading' ? (
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              ) : (
                <Upload
                  className={`
                    h-8 w-8 transition-all duration-300
                    ${
                      isDragOver
                        ? 'text-primary -translate-y-1'
                        : 'text-text-muted group-hover:text-primary-light'
                    }
                  `}
                />
              )}
            </div>

            {/* Text */}
            {state.status === 'loading' ? (
              <div>
                <p className="text-lg font-semibold text-text-primary">
                  Datei wird verarbeitet…
                </p>
                <p className="mt-1 text-sm text-text-muted">
                  Bitte warten
                </p>
              </div>
            ) : (
              <div>
                <p className="text-lg font-semibold text-text-primary">
                  {isDragOver
                    ? 'Datei hier ablegen'
                    : 'Excel-Datei hierher ziehen'}
                </p>
                <p className="mt-1 text-sm text-text-muted">
                  oder{' '}
                  <span className="text-primary font-medium underline underline-offset-2">
                    Datei auswählen
                  </span>
                </p>
                <p className="mt-3 text-xs text-text-muted/60">
                  Unterstütztes Format: .xlsx
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
