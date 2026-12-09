const SENSITIVE_RECORD_FIELDS = [
  'privateDetails',
  'adminReferenceNote',
  'reporterEmail',
  'email',
  'password',
  'token',
  'phone',
  'secret',
];

const MAX_LIST_SIZE = 100;
const MAX_QUERY_LENGTH = 1000;
const VALID_ITEM_TYPES = new Set(['lost', 'found']);

/**
 * Strips confidential fields so server responses never leak private ownership details or PII.
 */
export function sanitizePublicRecord(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return null;
  const safe = { ...record };
  for (const field of SENSITIVE_RECORD_FIELDS) {
    delete safe[field];
  }
  return safe;
}

/**
 * Validates and bounds candidate investigation payloads against malformed types and oversized arrays.
 */
export function validateInvestigatePayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, status: 400, error: 'Request payload must be a JSON object.' };
  }

  const { item, candidates = [] } = body;
  if (!item || typeof item !== 'object' || !String(item.name || '').trim()) {
    return {
      ok: false,
      status: 400,
      error: 'Valid item payload (name and type) is required.',
    };
  }

  const normalizedType = String(item.type || '').trim().toLowerCase();
  if (!VALID_ITEM_TYPES.has(normalizedType)) {
    return {
      ok: false,
      status: 400,
      error: 'Item type must be either "lost" or "found".',
    };
  }

  if (!Array.isArray(candidates)) {
    return {
      ok: false,
      status: 400,
      error: 'Candidates must be provided as an array.',
    };
  }

  const safeItem = sanitizePublicRecord({ ...item, type: normalizedType });
  const safeCandidates = candidates
    .slice(0, MAX_LIST_SIZE)
    .map(sanitizePublicRecord)
    .filter(Boolean);

  return { ok: true, item: safeItem, candidates: safeCandidates };
}

/**
 * Validates and bounds detective assistant query payloads.
 */
export function validateAssistantPayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, status: 400, error: 'Request payload must be a JSON object.' };
  }

  const { query, items = [] } = body;
  const trimmedQuery = typeof query === 'string' || typeof query === 'number' ? String(query).trim() : '';

  if (!trimmedQuery) {
    return { ok: false, status: 400, error: 'Query text is required.' };
  }

  if (trimmedQuery.length > MAX_QUERY_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: `Query text must be ${MAX_QUERY_LENGTH} characters or fewer.`,
    };
  }

  if (!Array.isArray(items)) {
    return { ok: false, status: 400, error: 'Items context must be provided as an array.' };
  }

  const safeItems = items.slice(0, MAX_LIST_SIZE).map(sanitizePublicRecord).filter(Boolean);

  return { ok: true, query: trimmedQuery, items: safeItems };
}

/**
 * Applies hardened security response headers to Express or Vercel serverless responses.
 */
export function applySecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
}

/**
 * Creates a lightweight sliding-window IP rate limiter with zero external dependencies.
 */
export function createRateLimiter({ windowMs = 60_000, maxRequests = 60 } = {}) {
  const hits = new Map();

  function pruneExpired(now) {
    if (hits.size < 1000) return;
    for (const [key, entry] of hits.entries()) {
      if (now >= entry.resetAt) hits.delete(key);
    }
  }

  function check(clientKey = 'anonymous', now = Date.now()) {
    pruneExpired(now);
    const existing = hits.get(clientKey);
    if (!existing || now >= existing.resetAt) {
      const fresh = { count: 1, resetAt: now + windowMs };
      hits.set(clientKey, fresh);
      return { allowed: true, remaining: Math.max(0, maxRequests - 1), resetAt: fresh.resetAt };
    }

    existing.count += 1;
    const allowed = existing.count <= maxRequests;
    return {
      allowed,
      remaining: Math.max(0, maxRequests - existing.count),
      resetAt: existing.resetAt,
    };
  }

  function middleware(req, res, next) {
    const forwarded = req.headers?.['x-forwarded-for'];
    const clientIp =
      (typeof forwarded === 'string' && forwarded.split(',')[0].trim()) ||
      req.ip ||
      req.socket?.remoteAddress ||
      'local';

    const result = check(clientIp);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(result.remaining));

    if (!result.allowed) {
      const retrySeconds = Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000));
      res.setHeader('Retry-After', String(retrySeconds));
      return res.status(429).json({
        ok: false,
        message: 'Too many requests. Please wait a moment before trying again.',
      });
    }

    return next();
  }

  return { check, middleware, reset: () => hits.clear() };
}

/**
 * Shared serverless rate-limit guard for Vercel API route handlers.
 */
export function enforceServerlessRateLimit(limiter, req, res) {
  let passed = false;
  limiter.middleware(req, res, () => {
    passed = true;
  });
  return passed;
}
