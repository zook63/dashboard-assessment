import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  connectedLast7: number;
};

/** Dana's Monday number — rolling 7-day connected calls, live from SQLite. */
export function ConnectedHero({ connectedLast7 }: Props) {
  return (
    <Card className="border-accent/30 bg-gradient-to-br from-accent/10 to-transparent">
      <CardHeader className="pb-2">
        <CardDescription>Last 7 days (rolling)</CardDescription>
        <CardTitle className="text-base font-medium text-muted">
          Connected calls
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="font-mono text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {connectedLast7.toLocaleString()}
        </p>
        <p className="mt-2 text-xs text-muted">
          Outcome = connected, started within the last 168 hours from now.
        </p>
      </CardContent>
    </Card>
  );
}
