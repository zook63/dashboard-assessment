import { jsonResponse } from "@/lib/api";
import { getAgentScorecard } from "@/lib/reporting";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const scorecard = getAgentScorecard(id);
  if (!scorecard) {
    return jsonResponse({ error: "agent_not_found", id }, 404);
  }
  return jsonResponse(scorecard);
}
