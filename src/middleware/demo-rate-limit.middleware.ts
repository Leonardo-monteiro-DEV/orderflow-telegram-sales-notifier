
import type { Request, Response, NextFunction } from "express";

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 5;

const requests = new Map<string, {
  count: number;
  resetAt: number;
}>();

export function demoRateLimit(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (process.env.DEMO_MODE !== "true") {
    res.status(404).json({
      success: false,
      message: "Demo endpoint is disabled"
    });
    return;
  }

  const now = Date.now();
  const clientIp = req.ip ?? "unknown";

  // Remove expired entries to keep the map small.
  for (const [ip, entry] of requests) {
    if (entry.resetAt <= now) {
      requests.delete(ip);
    }
  }

  const current = requests.get(clientIp);

  if (!current || current.resetAt <= now) {
    requests.set(clientIp, {
      count: 1,
      resetAt: now + WINDOW_MS
    });

    next();
    return;
  }

  if (current.count >= MAX_REQUESTS) {
    res.setHeader(
      "Retry-After",
      String(Math.ceil((current.resetAt - now) / 1000))
    );

    res.status(429).json({
      success: false,
      message: "Demo rate limit exceeded. Try again later."
    });
    return;
  }

  current.count += 1;
  next();
}
