export const revalidate = 0;

import { DashboardHeader } from "@/components/dashboard-header";
import { ConnectedHero } from "@/components/connected-hero";
import { MondayPriorities } from "@/components/monday-priorities";
import { AgentTrendsTable } from "@/components/agent-trends-table";
import { TeamSnapshot } from "@/components/team-snapshot";
import { TopPerformers } from "@/components/top-performers";
import {
  getAgentTrends,
  getConnectedCallsLast7Days,
  getMondayPriorities,
  getTeamRollupsLast7,
  getWeeklyDigest,
} from "@/lib/reporting";

export default function Page() {
  const connectedLast7 = getConnectedCallsLast7Days();
  const priorities = getMondayPriorities();
  const trends = getAgentTrends();
  const teams = getTeamRollupsLast7();
  const { top_agents } = getWeeklyDigest();

  return (
    <>
      <DashboardHeader />
      <main className="mx-auto max-w-content px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Good morning, Dana
          </h1>
          <p className="mt-1 text-sm text-muted">
            Week-over-week dialer health — who&apos;s improving, who needs you first.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
          <div className="lg:col-span-2">
            <ConnectedHero connectedLast7={connectedLast7} />
          </div>
          <TopPerformers topAgents={top_agents} />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:mt-6 lg:gap-6">
          <MondayPriorities priorities={priorities} />
          <TeamSnapshot teams={teams} />
        </div>

        <div className="mt-4 lg:mt-6">
          <AgentTrendsTable trends={trends} />
        </div>
      </main>
    </>
  );
}
