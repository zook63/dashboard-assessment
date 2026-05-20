import { jsonResponse } from "@/lib/api";
import { getTeamSummary } from "@/lib/reporting";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ name: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { name: encoded } = await params;
  const name = decodeURIComponent(encoded);
  const summary = getTeamSummary(name);
  if (!summary) {
    return jsonResponse({ error: "team_not_found", name }, 404);
  }
  return jsonResponse(summary);
}
