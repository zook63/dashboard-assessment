/**
 * Single data layer for the dashboard and reporting API.
 * All SQL goes through getDb() from db.ts — routes and pages stay thin.
 */

import { getDb } from "@/lib/db";
import {
  dateRangeInclusive,
  reportMeta,
  rollingWindowIso,
  startOfUtcDay,
  toDateString,
} from "@/lib/dates";
import { digestDaysToCsvRows, formatDigestCsv, type DigestDay } from "@/lib/csv";
import { connectRate } from "@/lib/metrics";

// ----- Shared types ----------------------------------------------------------

export type { DigestDay } from "@/lib/csv";

export type TopAgent = {
  name: string;
  team: string;
  connected_count: number;
};

export type AgentScorecardDay = {
  date: string;
  connected_count: number;
  total_count: number;
};

export type TeamAgentRow = {
  id: string;
  name: string;
  connected_count: number;
  total_count: number;
};

export type AgentTrend = {
  id: string;
  name: string;
  team: string;
  connected_last_7: number;
  connected_prior_7: number;
  total_last_7: number;
  total_prior_7: number;
  connect_rate_last_7: number;
  connect_rate_prior_7: number;
  /** Positive = more connects than prior week; negative = slipping. */
  connect_delta: number;
  rate_delta: number;
};

// ----- Dana's Monday number --------------------------------------------------

function rollingBounds(days: number, now: Date) {
  return { since: rollingWindowIso(days, now), until: now.toISOString() };
}

/** Connected calls whose started_at falls in the rolling last 7 days from now. */
export function getConnectedCallsLast7Days(now = new Date()): number {
  const db = getDb();
  const { since, until } = rollingBounds(7, now);
  const row = db
    .prepare(
      `SELECT COUNT(*) AS n FROM calls
       WHERE outcome = 'connected' AND started_at >= ? AND started_at <= ?`,
    )
    .get(since, until) as { n: number };
  return row.n;
}

// ----- 28-day digest ---------------------------------------------------------

export function getWeeklyDigest(now = new Date()) {
  const end = toDateString(now);
  const startDate = startOfUtcDay(now);
  startDate.setUTCDate(startDate.getUTCDate() - 27);
  const start = toDateString(startDate);
  const dates = dateRangeInclusive(start, end);

  const db = getDb();
  const windowStartIso = `${start}T00:00:00.000Z`;
  const windowEndIso = new Date(
    startOfUtcDay(now).getTime() + 86_400_000,
  ).toISOString();

  const dailyRows = db
    .prepare(
      `SELECT date(started_at) AS day,
              SUM(CASE WHEN outcome = 'connected' THEN 1 ELSE 0 END) AS connected_count,
              COUNT(*) AS total_count
       FROM calls
       WHERE started_at >= ? AND started_at < ?
       GROUP BY day
       ORDER BY day`,
    )
    .all(windowStartIso, windowEndIso) as Array<{
    day: string;
    connected_count: number;
    total_count: number;
  }>;

  const teamRows = db
    .prepare(
      `SELECT date(c.started_at) AS day, a.team,
              SUM(CASE WHEN c.outcome = 'connected' THEN 1 ELSE 0 END) AS connected_count
       FROM calls c
       JOIN agents a ON a.id = c.agent_id
       WHERE c.started_at >= ? AND c.started_at < ?
       GROUP BY day, a.team
       ORDER BY day`,
    )
    .all(windowStartIso, windowEndIso) as Array<{
    day: string;
    team: string;
    connected_count: number;
  }>;

  const dailyMap = new Map(dailyRows.map((r) => [r.day, r]));
  const teamByDay = new Map<string, Record<string, number>>();
  for (const r of teamRows) {
    if (!teamByDay.has(r.day)) teamByDay.set(r.day, {});
    teamByDay.get(r.day)![r.team] = r.connected_count;
  }

  const data: DigestDay[] = dates.map((date) => {
    const row = dailyMap.get(date);
    return {
      date,
      connected_count: row?.connected_count ?? 0,
      total_count: row?.total_count ?? 0,
      by_team: teamByDay.get(date) ?? {},
    };
  });

  const { since: since7, until } = rollingBounds(7, now);
  const topAgents = db
    .prepare(
      `SELECT a.name, a.team, COUNT(*) AS connected_count
       FROM calls c
       JOIN agents a ON a.id = c.agent_id
       WHERE c.outcome = 'connected' AND c.started_at >= ? AND c.started_at <= ?
       GROUP BY c.agent_id
       ORDER BY connected_count DESC
       LIMIT 3`,
    )
    .all(since7, until) as TopAgent[];

  return {
    data,
    top_agents: topAgents,
    meta: reportMeta(start, end, now),
  };
}

/** Daily rows plus top team per day for CSV export. */
export function getWeeklyDigestCsvRows(now = new Date()) {
  return digestDaysToCsvRows(getWeeklyDigest(now).data);
}

export { formatDigestCsv };

// ----- Agent scorecard -------------------------------------------------------

export function getAgentById(id: string) {
  const db = getDb();
  return db
    .prepare(`SELECT id, name, team, hire_date FROM agents WHERE id = ?`)
    .get(id) as { id: string; name: string; team: string; hire_date: string } | undefined;
}

export function getAgentScorecard(id: string, now = new Date()) {
  const agent = getAgentById(id);
  if (!agent) return null;

  const end = toDateString(now);
  const startDate = startOfUtcDay(now);
  startDate.setUTCDate(startDate.getUTCDate() - 13);
  const start = toDateString(startDate);
  const dates = dateRangeInclusive(start, end);

  const db = getDb();
  const windowStartIso = `${start}T00:00:00.000Z`;
  const windowEndIso = new Date(
    startOfUtcDay(now).getTime() + 86_400_000,
  ).toISOString();

  const dailyRows = db
    .prepare(
      `SELECT date(started_at) AS day,
              SUM(CASE WHEN outcome = 'connected' THEN 1 ELSE 0 END) AS connected_count,
              COUNT(*) AS total_count
       FROM calls
       WHERE agent_id = ? AND started_at >= ? AND started_at < ?
       GROUP BY day`,
    )
    .all(id, windowStartIso, windowEndIso) as Array<{
    day: string;
    connected_count: number;
    total_count: number;
  }>;

  const dayMap = new Map(dailyRows.map((r) => [r.day, r]));
  const last_14_days = dates.map((date) => {
    const row = dayMap.get(date);
    return {
      date,
      connected_count: row?.connected_count ?? 0,
      total_count: row?.total_count ?? 0,
    };
  });

  const { since: since7, until } = rollingBounds(7, now);
  const since14 = rollingWindowIso(14, now);
  const totalsRow = db
    .prepare(
      `SELECT
         SUM(CASE WHEN started_at >= ? AND started_at <= ? AND outcome = 'connected' THEN 1 ELSE 0 END) AS connected_last_7,
         SUM(CASE WHEN started_at >= ? AND started_at < ? AND outcome = 'connected' THEN 1 ELSE 0 END) AS connected_prior_7,
         SUM(CASE WHEN started_at >= ? AND started_at <= ? THEN 1 ELSE 0 END) AS total_last_7
       FROM calls WHERE agent_id = ?`,
    )
    .get(since7, until, since14, since7, since7, until, id) as {
    connected_last_7: number;
    connected_prior_7: number;
    total_last_7: number;
  };

  const connect_rate_last_7 = connectRate(
    totalsRow.connected_last_7,
    totalsRow.total_last_7,
  );

  return {
    agent,
    last_14_days,
    totals: {
      connected_last_7: totalsRow.connected_last_7,
      connected_prior_7: totalsRow.connected_prior_7,
      connect_rate_last_7,
    },
    meta: reportMeta(start, end, now),
  };
}

// ----- Team summary ----------------------------------------------------------

export function getTeamNames(): string[] {
  const db = getDb();
  const rows = db.prepare(`SELECT DISTINCT team FROM agents ORDER BY team`).all() as Array<{
    team: string;
  }>;
  return rows.map((r) => r.team);
}

export function getTeamSummary(name: string, now = new Date()) {
  const db = getDb();
  const agentCount = db
    .prepare(`SELECT COUNT(*) AS n FROM agents WHERE team = ?`)
    .get(name) as { n: number };
  if (agentCount.n === 0) return null;

  const { since: since7, until } = rollingBounds(7, now);
  const end = toDateString(now);
  const startDate = startOfUtcDay(now);
  startDate.setUTCDate(startDate.getUTCDate() - 6);
  const start = toDateString(startDate);

  const rollup = db
    .prepare(
      `SELECT
         SUM(CASE WHEN c.outcome = 'connected' THEN 1 ELSE 0 END) AS connected_count,
         COUNT(*) AS total_count
       FROM calls c
       JOIN agents a ON a.id = c.agent_id
       WHERE a.team = ? AND c.started_at >= ? AND c.started_at <= ?`,
    )
    .get(name, since7, until) as { connected_count: number; total_count: number };

  const agents = db
    .prepare(
      `SELECT a.id, a.name,
              SUM(CASE WHEN c.outcome = 'connected' THEN 1 ELSE 0 END) AS connected_count,
              COUNT(c.id) AS total_count
       FROM agents a
       LEFT JOIN calls c ON c.agent_id = a.id AND c.started_at >= ? AND c.started_at <= ?
       WHERE a.team = ?
       GROUP BY a.id
       ORDER BY connected_count DESC`,
    )
    .all(since7, until, name) as TeamAgentRow[];

  const connect_rate = connectRate(rollup.connected_count, rollup.total_count);

  return {
    team: { name, agent_count: agentCount.n },
    last_7_days: { ...rollup, connect_rate },
    agents,
    meta: reportMeta(start, end, now),
  };
}

// ----- Dashboard: week-over-week agent trends --------------------------------

export function getAgentTrends(now = new Date()): AgentTrend[] {
  const db = getDb();
  const { since: since7, until } = rollingBounds(7, now);
  const since14 = rollingWindowIso(14, now);

  const rows = db
    .prepare(
      `SELECT a.id, a.name, a.team,
         SUM(CASE WHEN c.started_at >= ? AND c.started_at <= ? AND c.outcome = 'connected' THEN 1 ELSE 0 END) AS connected_last_7,
         SUM(CASE WHEN c.started_at >= ? AND c.started_at < ? AND c.outcome = 'connected' THEN 1 ELSE 0 END) AS connected_prior_7,
         SUM(CASE WHEN c.started_at >= ? AND c.started_at <= ? THEN 1 ELSE 0 END) AS total_last_7,
         SUM(CASE WHEN c.started_at >= ? AND c.started_at < ? THEN 1 ELSE 0 END) AS total_prior_7
       FROM agents a
       LEFT JOIN calls c ON c.agent_id = a.id
       GROUP BY a.id
       ORDER BY a.name`,
    )
    .all(since7, until, since14, since7, since7, until, since14, since7) as Array<{
    id: string;
    name: string;
    team: string;
    connected_last_7: number;
    connected_prior_7: number;
    total_last_7: number;
    total_prior_7: number;
  }>;

  return rows.map((r) => {
    const connect_rate_last_7 = connectRate(r.connected_last_7, r.total_last_7);
    const connect_rate_prior_7 = connectRate(r.connected_prior_7, r.total_prior_7);
    return {
      ...r,
      connect_rate_last_7,
      connect_rate_prior_7,
      connect_delta: r.connected_last_7 - r.connected_prior_7,
      rate_delta: connect_rate_last_7 - connect_rate_prior_7,
    };
  });
}

/** Agents Dana should prioritize Monday — biggest week-over-week slips first. */
export function getMondayPriorities(now = new Date(), limit = 5) {
  const trends = getAgentTrends(now);
  return [...trends]
    .filter((a) => a.total_last_7 > 0)
    .sort((a, b) => {
      if (a.rate_delta !== b.rate_delta) return a.rate_delta - b.rate_delta;
      return a.connect_delta - b.connect_delta;
    })
    .slice(0, limit);
}

export function getTeamRollupsLast7(now = new Date()) {
  const db = getDb();
  const { since: since7, until } = rollingBounds(7, now);
  return db
    .prepare(
      `SELECT a.team,
              SUM(CASE WHEN c.outcome = 'connected' THEN 1 ELSE 0 END) AS connected_count,
              COUNT(c.id) AS total_count
       FROM agents a
       LEFT JOIN calls c ON c.agent_id = a.id AND c.started_at >= ? AND c.started_at <= ?
       GROUP BY a.team
       ORDER BY connected_count DESC`,
    )
    .all(since7, until) as Array<{
    team: string;
    connected_count: number;
    total_count: number;
  }>;
}
