import { headers } from "next/headers";

interface RateLimitBucket {
  timestamps: number[];
}

// In-memory sliding window store per serverless instance
const buckets = new Map<string, RateLimitBucket>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

/**
 * Extracts best-effort client IP from request headers.
 */
export async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return hdrs.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Simple sliding-window rate limiter to protect public form submissions from spam.
 */
export async function checkRateLimit(
  namespace: string,
  maxRequests = 5,
  windowMs = 15 * 60 * 1000
): Promise<RateLimitResult> {
  const ip = await getClientIp();
  const key = `${namespace}:${ip}`;
  const now = Date.now();
  const cutoff = now - windowMs;

  const existing = buckets.get(key);
  const recent = existing
    ? existing.timestamps.filter((ts) => ts > cutoff)
    : [];

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, { timestamps: recent });
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent });
  return { allowed: true, retryAfterSeconds: 0 };
}
