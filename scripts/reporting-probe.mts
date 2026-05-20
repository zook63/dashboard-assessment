/**
 * Child-process entry for vitest DB checks (keeps node:sqlite out of Vite).
 * Usage: node --import tsx scripts/reporting-probe.mts <fn> [json-args...]
 */
import { getConnectedCallsLast7Days, getWeeklyDigest } from "../src/lib/reporting.ts";

const fns: Record<string, (...args: unknown[]) => unknown> = {
  getConnectedCallsLast7Days,
  getWeeklyDigest,
};

const name = process.argv[2];
const fn = fns[name];
if (!fn) {
  console.error(`Unknown probe: ${name}`);
  process.exit(1);
}
const args = process.argv.slice(3).map((a) => JSON.parse(a));
console.log(JSON.stringify(fn(...args)));
