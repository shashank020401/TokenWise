import { createHmac } from "node:crypto";

export interface LimitDecision { allowed: boolean; retryAfter: number }
export interface RequestLimiter {
  check(scope: string, client: string, max: number, seconds: number): Promise<LimitDecision>;
}
function keyFor(scope: string, client: string, secret: string): string {
  return "tokenwise:b10:rl:" + scope + ":" + createHmac("sha256", secret).update(client).digest("hex");
}
export function createMemoryLimiter(secret: string, now = Date.now, maxKeys = 10_000): RequestLimiter {
  const records = new Map<string, { count: number; expires: number }>();
  return {
    async check(scope, client, max, seconds) {
      const key = keyFor(scope, client, secret);
      const time = now();
      let item = records.get(key);
      if (item && item.expires <= time) { records.delete(key); item = undefined; }
      if (!item) {
        if (records.size >= maxKeys) {
          for (const [id, entry] of records) if (entry.expires <= time) records.delete(id);
          if (records.size >= maxKeys) return { allowed: false, retryAfter: seconds };
        }
        item = { count: 0, expires: time + seconds * 1000 };
        records.set(key, item);
      }
      if (item.count < max) { item.count++; return { allowed: true, retryAfter: 0 }; }
      return { allowed: false, retryAfter: Math.max(1, Math.ceil((item.expires - time) / 1000)) };
    },
  };
}

export const LIMIT_SCRIPT = `
local count = tonumber(redis.call('GET', KEYS[1]) or '0')
local ttl = redis.call('TTL', KEYS[1])
if count >= tonumber(ARGV[1]) and ttl >= 0 then
  return {0, math.max(1, ttl)}
end
if ttl < 0 then
  redis.call('SET', KEYS[1], 1, 'EX', ARGV[2])
else
  redis.call('INCR', KEYS[1])
end
return {1, 0}
`;
export type RedisEval = (script: string, keys: string[], args: unknown[]) => Promise<unknown>;
export function createRedisLimiter(evalScript: RedisEval, secret: string, timeoutMs = 2500): RequestLimiter {
  return {
    async check(scope, client, max, seconds) {
      let timeout: ReturnType<typeof setTimeout> | undefined;
      try {
        const value = await Promise.race([
          evalScript(LIMIT_SCRIPT, [keyFor(scope, client, secret)], [max, seconds]),
          new Promise<never>((_, reject) => { timeout = setTimeout(() => reject(new Error("Rate limiter timeout")), timeoutMs); }),
        ]);
        if (!Array.isArray(value) || value.length !== 2 ||
            (value[0] !== 0 && value[0] !== 1) ||
            !Number.isSafeInteger(value[1]) || value[1] < 0 ||
            (value[0] === 0 && value[1] < 1)) throw new Error("Invalid rate limiter response");
        return { allowed: value[0] === 1, retryAfter: value[1] };
      } finally {
        if (timeout !== undefined) clearTimeout(timeout);
      }
    },
  };
}
