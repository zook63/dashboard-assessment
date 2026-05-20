import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AgentTrend } from "@/lib/reporting";
import { formatDelta, formatPercent } from "@/lib/format";

type Props = {
  priorities: AgentTrend[];
};

export function MondayPriorities({ priorities }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Monday morning</CardTitle>
        <CardDescription>
          Agents whose connect rate slipped most vs. the prior 7 days — start here.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {priorities.length === 0 ? (
          <p className="text-sm text-muted">No call activity in the last week.</p>
        ) : (
          priorities.map((agent, i) => (
            <div
              key={agent.id}
              className="flex items-start justify-between gap-3 rounded-md border border-border bg-background/40 px-3 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  <span className="font-mono text-muted">{i + 1}.</span> {agent.name}
                </p>
                <p className="truncate text-xs text-muted">{agent.team}</p>
              </div>
              <div className="shrink-0 text-right text-xs">
                <p className="font-mono text-warning">
                  {formatDelta(Math.round(agent.rate_delta * 1000) / 10, " pts")}
                </p>
                <p className="text-muted">
                  {formatPercent(agent.connect_rate_last_7)} now
                </p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
