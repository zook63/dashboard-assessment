import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AgentTrend } from "@/lib/reporting";
import { formatDelta, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = {
  trends: AgentTrend[];
};

function trendLabel(agent: AgentTrend): { text: string; className: string } {
  if (agent.total_last_7 === 0 && agent.total_prior_7 === 0) {
    return { text: "—", className: "text-muted" };
  }
  if (agent.rate_delta > 0.005) {
    return { text: "Improving", className: "text-success" };
  }
  if (agent.rate_delta < -0.005) {
    return { text: "Slipping", className: "text-warning" };
  }
  return { text: "Steady", className: "text-muted" };
}

export function AgentTrendsTable({ trends }: Props) {
  const active = trends.filter((a) => a.total_last_7 > 0 || a.total_prior_7 > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Agent trends</CardTitle>
        <CardDescription>
          Last 7 days vs. the 7 days before — connects and connect rate.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0 sm:px-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Agent</TableHead>
              <TableHead className="hidden sm:table-cell">Team</TableHead>
              <TableHead className="text-right">Connects</TableHead>
              <TableHead className="text-right">Rate</TableHead>
              <TableHead className="text-right">Trend</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {active.map((agent) => {
              const trend = trendLabel(agent);
              return (
                <TableRow key={agent.id}>
                  <TableCell className="max-w-[9rem] truncate font-medium sm:max-w-none">
                    {agent.name}
                  </TableCell>
                  <TableCell className="hidden max-w-[6rem] truncate text-muted sm:table-cell">
                    {agent.team}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs">
                    {agent.connected_last_7}
                    <span className="text-muted">
                      {" "}
                      ({formatDelta(agent.connect_delta)})
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs">
                    {formatPercent(agent.connect_rate_last_7)}
                  </TableCell>
                  <TableCell className={cn("text-right text-xs font-medium", trend.className)}>
                    {trend.text}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
