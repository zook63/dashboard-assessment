import { NO_STORE } from "@/lib/api";
import { formatDigestCsv } from "@/lib/csv";
import { getWeeklyDigestCsvRows } from "@/lib/reporting";

export const dynamic = "force-dynamic";

export async function GET() {
  const csv = formatDigestCsv(getWeeklyDigestCsvRows());
  return new Response(csv, {
    headers: {
      ...NO_STORE,
      "Content-Type": "text/csv",
    },
  });
}
