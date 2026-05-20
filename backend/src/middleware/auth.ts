import { Request, Response, NextFunction } from 'express';

const LOOPBACK_ADDRS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

/** True for loopback and RFC 1918 / Docker bridge addresses. */
function isPrivateAddress(addr: string): boolean {
  if (LOOPBACK_ADDRS.has(addr)) return true;
  if (/^127\./.test(addr)) return true;
  if (/^10\./.test(addr)) return true;
  if (/^192\.168\./.test(addr)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(addr)) return true; // Docker bridge 172.16-31.x
  return false;
}

/**
 * Authentication middleware — two modes:
 *
 * TOKEN MODE (API_SECRET_TOKEN is set):
 *   Every request must include  Authorization: Bearer <token>
 *   Use this when the backend is reachable from outside your machine.
 *
 * LOCAL MODE (API_SECRET_TOKEN is not set, default):
 *   - Browser requests (Origin header present) → Origin must be in ALLOWED_ORIGINS.
 *     This blocks cross-origin browser attacks while letting the UI work through
 *     Docker's bridge network without any manual token configuration.
 *   - Non-browser requests (no Origin header, e.g. curl / health checks) → must
 *     come from a loopback or private/Docker-bridge address.
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const token = process.env.API_SECRET_TOKEN?.trim();

  // ── Token mode ────────────────────────────────────────────────────────────
  if (token) {
    const authHeader = req.headers.authorization ?? '';
    const provided   = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (provided !== token) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }
    return next();
  }

  // ── Local mode ────────────────────────────────────────────────────────────
  const origin = req.headers.origin as string | undefined;

  if (origin) {
    // Browser request: verify Origin against the ALLOWED_ORIGINS allowlist.
    // Browsers always send Origin for cross-origin requests; same-origin page
    // requests may omit it — those are handled by the non-browser path below.
    const allowed = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
      .split(',')
      .map(o => o.trim())
      .filter(Boolean);

    if (!allowed.includes(origin)) {
      res.status(401).json({
        error: `Origin "${origin}" is not allowed. Add it to ALLOWED_ORIGINS or set API_SECRET_TOKEN.`,
      });
      return;
    }
    return next();
  }

  // Non-browser request (curl, health checks, server-to-server): restrict to
  // loopback and Docker-internal addresses.
  const remote = req.socket?.remoteAddress ?? '';
  if (!isPrivateAddress(remote)) {
    res.status(401).json({
      error:
        'Remote access requires an API_SECRET_TOKEN. ' +
        'Set it in .env and include it as a Bearer token.',
    });
    return;
  }

  next();
}
