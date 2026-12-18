import { afterEach, describe, expect, it, vi } from "vitest";
import { consumeUpstashRateLimit, fixedWindowRateLimitKey } from "./upstash";

afterEach(() => vi.restoreAllMocks());
const options = { url: "https://redis.example.upstash.io", token: "test-token", key: "tokenwise:rate:test", limit: 4, windowSeconds: 60 };

describe("Upstash rate limiting", () => {
  it("uses an atomic Redis EVAL and accepts an in-limit request", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ result: 1 }), { status: 200 }));
    await expect(consumeUpstashRateLimit({ ...options, fetcher })).resolves.toBe("allowed");
    const command = JSON.parse(fetcher.mock.calls[0][1].body as string);
    expect(command[0]).toBe("EVAL");
    expect(command[3]).toBe(options.key);
  });

  it("returns limited when the atomic counter exceeds the configured limit", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ result: 0 }), { status: 200 }));
    await expect(consumeUpstashRateLimit({ ...options, fetcher })).resolves.toBe("limited");
  });

  it("fails closed when credentials or Redis are unavailable", async () => {
    await expect(consumeUpstashRateLimit({ ...options, token: undefined })).resolves.toBe("unavailable");
    const fetcher = vi.fn().mockRejectedValue(new Error("network"));
    await expect(consumeUpstashRateLimit({ ...options, fetcher })).resolves.toBe("unavailable");
  });

  it("separates scopes and fixed windows without embedding raw IPs", () => {
    expect(fixedWindowRateLimitKey("ai", "sha256", 60_000, 60)).toBe("tokenwise:rate:ai:sha256:1");
    expect(fixedWindowRateLimitKey("report", "sha256", 60_000, 60)).not.toBe(fixedWindowRateLimitKey("ai", "sha256", 60_000, 60));
  });
});
