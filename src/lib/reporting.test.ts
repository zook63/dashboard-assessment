import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { dateRangeInclusive } from "@/lib/dates";
import { formatDigestCsv } from "@/lib/csv";
import { connectRate } from "@/lib/metrics";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** Run reporting queries in a child Node process (avoids Vite + node:sqlite). */
function runReportingProbe(fn: string, args: unknown[] = []): unknown {
  const out = execFileSync(
    process.execPath,
    [
      "--import",
      "tsx",
      path.join(ROOT, "scripts/reporting-probe.mts"),
      fn,
      ...args.map((a) => JSON.stringify(a)),
    ],
    { cwd: ROOT, encoding: "utf8" },
  );
  return JSON.parse(out.trim());
}

describe("connectRate", () => {
  it("returns 0 when there are no calls", () => {
    expect(connectRate(0, 0)).toBe(0);
  });

  it("returns connected / total otherwise", () => {
    expect(connectRate(3, 10)).toBeCloseTo(0.3);
  });
});

describe("formatDigestCsv", () => {
  it("quotes team names that contain spaces", () => {
    const csv = formatDigestCsv([
      {
        date: "2026-05-01",
        connected_count: 10,
        total_count: 40,
        top_team: "West Coast",
        top_team_connects: 6,
      },
    ]);
    expect(csv).toContain('"West Coast"');
    expect(csv.split("\n")).toHaveLength(2);
  });
});

describe("dateRangeInclusive", () => {
  it("includes both endpoints", () => {
    expect(dateRangeInclusive("2026-05-18", "2026-05-20")).toEqual([
      "2026-05-18",
      "2026-05-19",
      "2026-05-20",
    ]);
  });
});

describe("database metrics (live data.db)", () => {
  it("getConnectedCallsLast7Days returns a positive live count", () => {
    const count = runReportingProbe("getConnectedCallsLast7Days") as number;
    expect(count).toBeGreaterThan(0);
    expect(Number.isInteger(count)).toBe(true);
  });

  it("getWeeklyDigest returns 28 days oldest-first", () => {
    const digest = runReportingProbe("getWeeklyDigest") as {
      data: Array<{ date: string }>;
      meta: { window_end: string };
    };
    expect(digest.data).toHaveLength(28);
    expect(digest.data[0].date <= digest.data[27].date).toBe(true);
    expect(digest.meta.window_end).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
