/**
 * Pure metric helpers — safe to unit test without SQLite / Vite.
 * SQL-backed reporting composes these in reporting.ts.
 */

export function connectRate(connected: number, total: number): number {
  return total > 0 ? connected / total : 0;
}
