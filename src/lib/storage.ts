import { ScanRecord, BinStation, Category } from './types';
import { demoBinStations } from './bin-data';

const SCANS_KEY = 'recycleright_scans';
const BINS_KEY = 'recycleright_bins';
const MODE_KEY = 'recycleright_mode';

export function getScanRecords(): ScanRecord[] {
  try {
    const data = localStorage.getItem(SCANS_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export function saveScanRecord(record: ScanRecord): void {
  const records = getScanRecords();
  records.unshift(record);
  localStorage.setItem(SCANS_KEY, JSON.stringify(records));
}

export function clearScanRecords(): void {
  localStorage.removeItem(SCANS_KEY);
}

export function getBinStations(): BinStation[] {
  try {
    const data = localStorage.getItem(BINS_KEY);
    return data ? JSON.parse(data) : demoBinStations;
  } catch { return demoBinStations; }
}

export function setBinStations(stations: BinStation[]): void {
  localStorage.setItem(BINS_KEY, JSON.stringify(stations));
}

export function getMode(): string {
  return localStorage.getItem(MODE_KEY) || 'osu';
}

export function setMode(mode: string): void {
  localStorage.setItem(MODE_KEY, mode);
}

export function exportHistory(format: 'json' | 'csv'): string {
  const records = getScanRecords();
  if (format === 'json') return JSON.stringify(records, null, 2);
  const header = 'id,created_at,category,confidence,label,explanation,mode';
  const rows = records.map(r =>
    `${r.id},${r.created_at},${r.category},${r.confidence},"${r.label}","${r.explanation}",${r.mode}`
  );
  return [header, ...rows].join('\n');
}

export function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
