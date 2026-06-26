import type { Difficulty, LeaderboardEntry } from './types';

const KEY = 'summit-troubleshooting-leaderboard-v1';

function readAll(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LeaderboardEntry[]) : [];
  } catch {
    return [];
  }
}

function writeAll(entries: LeaderboardEntry[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
  } catch {
    /* storage may be unavailable; scores simply won't persist */
  }
}

export function addEntry(entry: LeaderboardEntry): void {
  const all = readAll();
  all.push(entry);
  writeAll(all);
}

/** Entries for a difficulty, fastest first. */
export function getBoard(difficulty: Difficulty): LeaderboardEntry[] {
  return readAll()
    .filter((e) => e.difficulty === difficulty)
    .sort((a, b) => a.timeMs - b.timeMs);
}

export function clearBoard(difficulty: Difficulty): void {
  writeAll(readAll().filter((e) => e.difficulty !== difficulty));
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Export a difficulty's board as a CSV string. */
export function toCsv(difficulty: Difficulty): string {
  const rows = getBoard(difficulty);
  const header = ['rank', 'nickname', 'difficulty', 'scenario', 'time_ms', 'time', 'recorded_at'];
  const lines = [header.join(',')];
  rows.forEach((e, i) => {
    lines.push(
      [
        i + 1,
        csvCell(e.nickname),
        e.difficulty,
        e.scenarioId,
        e.timeMs,
        formatTime(e.timeMs),
        new Date(e.recordedAt).toISOString(),
      ].join(','),
    );
  });
  return lines.join('\n');
}

/** Trigger a CSV file download in the browser (works offline). */
export function downloadCsv(difficulty: Difficulty): void {
  const blob = new Blob(['\ufeff' + toCsv(difficulty)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `leaderboard-${difficulty}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** mm:ss.d formatting of a duration in ms. */
export function formatTime(ms: number): string {
  const totalSec = ms / 1000;
  const m = Math.floor(totalSec / 60);
  const s = Math.floor(totalSec % 60);
  const d = Math.floor((ms % 1000) / 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${d}`;
}
