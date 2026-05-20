import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPercent } from "@/lib/format";

type TeamRow = {
  team: string;
  connected_count: number;
  total_count: number;
};

type Props = {
  teams: TeamRow[];
};

export function TeamSnapshot({ teams }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">By team</CardTitle>
        <CardDescription>Connected calls in the rolling last 7 days.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {teams.map((t) => {
          const rate = t.total_count > 0 ? t.connected_count / t.total_count : 0;
          return (
            <div
              key={t.team}
              className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
            >
              <span className="min-w-0 truncate font-medium">{t.team}</span>
              <span className="shrink-0 font-mono text-xs text-muted">
                {t.connected_count} · {formatPercent(rate)}
              </span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
