import { describe, expect, it, vi } from 'vitest';
import {
  applySecurityHeaders,
  createRateLimiter,
  enforceServerlessRateLimit,
  sanitizePublicRecord,
  validateAssistantPayload,
  validateInvestigatePayload,
} from '../../server/utils/security.js';

describe('Backend Security, Validation & Rate Limiting', () => {
  it('strips privateDetails, adminReferenceNote, and sensitive PII from records', () => {
    const cleaned = sanitizePublicRecord({
      id: 'item-1',
      name: 'Leather Wallet',
      type: 'found',
      privateDetails: 'Has $45 cash and library card inside',
      adminReferenceNote: 'Internal answer key',
      reporterEmail: 'finder@example.com',
      email: 'finder@example.com',
      phone: '+1-555-0199',
      token: 'secret-jwt',
    });

    expect(cleaned).toEqual({ id: 'item-1', name: 'Leather Wallet', type: 'found' });
  });

  it('validates investigate payloads and bounds candidate array size cleanly', () => {
    expect(validateInvestigatePayload(null).ok).toBe(false);
    expect(validateInvestigatePayload({ item: { name: 'Keys', type: 'other' } }).ok).toBe(false);
    expect(
      validateInvestigatePayload({
        item: { name: 'Keys', type: 'lost' },
        candidates: 'invalid',
      }).ok
    ).toBe(false);

    const oversized = Array.from({ length: 130 }, (_, idx) => ({
      id: `cand-${idx}`,
      name: `Candidate ${idx}`,
      privateDetails: 'hidden',
    }));

    const valid = validateInvestigatePayload({
      item: { name: 'Keys', type: 'LOST', email: 'owner@example.com' },
      candidates: oversized,
    });

    expect(valid.ok).toBe(true);
    expect(valid.item.type).toBe('lost');
    expect(valid.item.email).toBeUndefined();
    expect(valid.candidates).toHaveLength(100);
    expect(valid.candidates[0].privateDetails).toBeUndefined();
  });

  it('validates detective assistant query length and strips sensitive fields from context items', () => {
    expect(validateAssistantPayload({ query: '   ', items: [] }).ok).toBe(false);
    expect(validateAssistantPayload({ query: 'a'.repeat(1001), items: [] }).ok).toBe(false);
    expect(validateAssistantPayload({ query: 'Find blue bag', items: {} }).ok).toBe(false);

    const valid = validateAssistantPayload({
      query: '  Find silver earring  ',
      items: [{ id: 'it-1', name: 'Silver Earring', privateDetails: 'Engraved K' }],
    });

    expect(valid.ok).toBe(true);
    expect(valid.query).toBe('Find silver earring');
    expect(valid.items[0].privateDetails).toBeUndefined();
  });

  it('enforces per-IP rate limits and resets after window expires', () => {
    const limiter = createRateLimiter({ windowMs: 1000, maxRequests: 2 });

    expect(limiter.check('10.0.0.1', 100)).toMatchObject({ allowed: true, remaining: 1 });
    expect(limiter.check('10.0.0.1', 200)).toMatchObject({ allowed: true, remaining: 0 });
    expect(limiter.check('10.0.0.1', 300)).toMatchObject({ allowed: false, remaining: 0 });

    // Separate client stays independent
    expect(limiter.check('10.0.0.2', 300).allowed).toBe(true);

    // Original client allowed after window elapses
    expect(limiter.check('10.0.0.1', 1200)).toMatchObject({ allowed: true, remaining: 1 });

    // Express middleware returns HTTP 429 on excess requests
    const req = { headers: { 'x-forwarded-for': '203.0.113.5' } };
    const headers = {};
    const statusJson = vi.fn();
    const res = {
      setHeader: (k, v) => {
        headers[k] = v;
      },
      status: () => ({ json: statusJson }),
    };
    const next = vi.fn();

    limiter.middleware(req, res, next);
    limiter.middleware(req, res, next);
    limiter.middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(2);
    expect(statusJson).toHaveBeenCalledWith(
      expect.objectContaining({ ok: false })
    );
    expect(headers['X-RateLimit-Limit']).toBe('2');
    expect(headers['Retry-After']).toBeDefined();

    // Shared serverless guard mirrors middleware block cleanly
    const slLimiter = createRateLimiter({ windowMs: 1000, maxRequests: 1 });
    const slRes = { setHeader: () => {}, status: () => ({ json: () => {} }) };
    expect(enforceServerlessRateLimit(slLimiter, { headers: {} }, slRes)).toBe(true);
    expect(enforceServerlessRateLimit(slLimiter, { headers: {} }, slRes)).toBe(false);
  });

  it('applies mandatory HTTP security hardening headers', () => {
    const headers = {};
    applySecurityHeaders({
      setHeader: (k, v) => {
        headers[k] = v;
      },
    });

    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['Permissions-Policy']).toContain('geolocation=(self)');
    expect(headers['Cross-Origin-Opener-Policy']).toBe('same-origin');
  });
});
