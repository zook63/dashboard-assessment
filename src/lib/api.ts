/** Shared response helpers for reporting routes. */

export const NO_STORE = { "Cache-Control": "no-store" } as const;

export function jsonResponse(body: unknown, status = 200) {
  return Response.json(body, { status, headers: NO_STORE });
}
