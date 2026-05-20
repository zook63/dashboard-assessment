import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { TopAgent } from "@/lib/reporting";

type Props = {
  topAgents: TopAgent[];
};

export function TopPerformers({ topAgents }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Top connectors</CardTitle>
        <CardDescription>Most connected calls in the last 7 days.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {topAgents.map((agent, i) => (
          <div
            key={agent.name}
            className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                <span className="font-mono text-muted">{i + 1}.</span> {agent.name}
              </p>
              <p className="truncate text-xs text-muted">{agent.team}</p>
            </div>
            <p className="shrink-0 font-mono text-sm text-success">
              {agent.connected_count}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
