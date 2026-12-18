
export type RateLimitOutcome = "allowed" | "limited" | "unavailable";

const consumeScript = [
  "local count = redis.call('INCR', KEYS[1])",
  "if count == 1 then redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1])) end",
  "if count > tonumber(ARGV[2]) then return 0 end",
  "return 1",
].join("\n");

export async function consumeUpstashRateLimit(input: {
  url?: string;
  token?: string;
  key: string;
  limit: number;
  windowSeconds: number;
  fetcher?: typeof fetch;
}): Promise<RateLimitOutcome> {
  if (!input.url || !input.token || !Number.isSafeInteger(input.limit) || input.limit < 1 || !Number.isSafeInteger(input.windowSeconds) || input.windowSeconds < 1) return "unavailable";
  let endpoint: URL;
  try { endpoint = new URL(input.url); } catch { return "unavailable"; }
  if (endpoint.protocol !== "https:") return "unavailable";
  try {
    const response = await (input.fetcher ?? fetch)(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${input.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["EVAL", consumeScript, "1", input.key, String(input.windowSeconds), String(input.limit)]),
      cache: "no-store",
      signal: AbortSignal.timeout(2_000),
    });
    if (!response.ok) return "unavailable";
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object" || !("result" in payload)) return "unavailable";
    const result = (payload as { result?: unknown }).result;
    return result === 1 ? "allowed" : result === 0 ? "limited" : "unavailable";
  } catch {
    return "unavailable";
  }
}

export function fixedWindowRateLimitKey(scope: string, ipHash: string, now = Date.now(), windowSeconds = 60): string {
  const window = Math.floor(now / (windowSeconds * 1_000));
  return `tokenwise:rate:${scope}:${ipHash}:${window}`;
}
