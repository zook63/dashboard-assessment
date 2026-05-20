import { jsonResponse } from "@/lib/api";
import { getWeeklyDigest } from "@/lib/reporting";

export const dynamic = "force-dynamic";

export async function GET() {
  return jsonResponse(getWeeklyDigest());
}
