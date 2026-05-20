export type DigestDay = {
  date: string;
  connected_count: number;
  total_count: number;
  by_team: Record<string, number>;
};

export type DigestCsvRow = {
  date: string;
  connected_count: number;
  total_count: number;
  top_team: string;
  top_team_connects: number;
};

export function digestDaysToCsvRows(data: DigestDay[]): DigestCsvRow[] {
  return data.map((day) => {
    const teams = Object.entries(day.by_team);
    if (teams.length === 0) {
      return { date: day.date, connected_count: day.connected_count, total_count: day.total_count, top_team: "", top_team_connects: 0 };
    }
    const [top_team, top_team_connects] = teams.reduce((best, cur) =>
      cur[1] > best[1] ? cur : best,
    );
    return {
      date: day.date,
      connected_count: day.connected_count,
      total_count: day.total_count,
      top_team,
      top_team_connects,
    };
  });
}

export function formatDigestCsv(rows: DigestCsvRow[]): string {
  const header = "date,connected_count,total_count,top_team,top_team_connects";
  const escape = (v: string | number) => {
    const s = String(v);
    if (/[",\n ]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = rows.map(
    (r) =>
      [r.date, r.connected_count, r.total_count, r.top_team, r.top_team_connects]
        .map(escape)
        .join(","),
  );
  return [header, ...lines].join("\n");
}
