import * as XLSX from 'xlsx';
import type { AppData, Participant, Disziplin, EventInfo, RiegeInfo, UrkundenTyp, Geschlecht } from '../../shared/types';

export function parseXlsx(buffer: ArrayBuffer): AppData {
  const workbook = XLSX.read(buffer, { type: 'array' });

  const event = parseEventInfo(workbook);
  const participants = parseParticipants(workbook);

  return { event, participants };
}

function parseEventInfo(workbook: XLSX.WorkBook): EventInfo {
  const sheet = workbook.Sheets['Veranstaltungsübersicht'];
  if (!sheet) {
    return { name: 'Bundesjugendspiele', typ: 'Wettkampf Leichtathletik', riegen: [] };
  }

  const data = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1 });
  const name = (data[2]?.[1] as string) || 'Bundesjugendspiele';
  const typ = (data[3]?.[1] as string) || 'Wettkampf Leichtathletik';

  const riegen: RiegeInfo[] = [];
  for (let i = 7; i < data.length; i++) {
    const row = data[i];
    if (row && row[0] && row[1]) {
      riegen.push({
        name: String(row[0]),
        anzahl: Number(row[1]) || 0,
      });
    }
  }

  return { name, typ, riegen };
}

function parseParticipants(workbook: XLSX.WorkBook): Participant[] {
  const sheet = workbook.Sheets['Auswertungsübersicht'];
  if (!sheet) {
    throw new Error('Sheet "Auswertungsübersicht" nicht gefunden');
  }

  const data = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1 });
  const participants: Participant[] = [];

  // Data starts at row index 3 (0-based), header is at index 2
  for (let i = 3; i < data.length; i++) {
    const row = data[i];
    if (!row || !row[0]) continue;

    const disziplinen: Disziplin[] = [];

    // Sprint (cols 8-10)
    if (row[8] && row[8] !== '-') {
      disziplinen.push({
        name: String(row[8]),
        punkte: row[9] && row[9] !== '-' ? Number(row[9]) : null,
        ergebnis: String(row[10] || '-'),
      });
    }

    // Sprung (cols 11-13)
    if (row[11] && row[11] !== '-') {
      disziplinen.push({
        name: String(row[11]) === 'weit' ? 'Weitsprung' : String(row[11]),
        punkte: row[12] && row[12] !== '-' ? Number(row[12]) : null,
        ergebnis: String(row[13] || '-'),
      });
    }

    // Wurf/Stoß (cols 14-16)
    if (row[14] && row[14] !== '-') {
      disziplinen.push({
        name: String(row[14]),
        punkte: row[15] && row[15] !== '-' ? Number(row[15]) : null,
        ergebnis: String(row[16] || '-'),
      });
    }

    // Lauf (cols 17-19)
    if (row[17] && row[17] !== '-') {
      disziplinen.push({
        name: String(row[17]),
        punkte: row[18] && row[18] !== '-' ? Number(row[18]) : null,
        ergebnis: String(row[19] || '-'),
      });
    }

    const urkundeRaw = String(row[6] || '');
    const urkunde: UrkundenTyp =
      urkundeRaw === 'Ehrenurkunde' || urkundeRaw === 'Siegerurkunde' || urkundeRaw === 'Teilnahmeurkunde'
        ? urkundeRaw
        : 'nicht ermittelbar';

    const participant: Participant = {
      id: i,
      vorname: String(row[0]),
      nachname: String(row[1]),
      alter: Number(row[2]) || 0,
      klasse: String(row[3]),
      riege: String(row[4]),
      geschlecht: String(row[5]) as Geschlecht,
      urkunde,
      gesamtpunkte: row[7] && row[7] !== '-' ? Number(row[7]) : null,
      disziplinen,
    };

    participants.push(participant);
  }

  return participants;
}
