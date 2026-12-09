import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sanitizePublicItem } from '../services/itemService';
import { sanitizeVerificationForClaimant } from '../services/verificationService';
import { USER_ROLES } from '../utils/constants';
import { INITIAL_ITEMS, INITIAL_VERIFICATIONS } from '../utils/demoData';

vi.mock('../services/supabaseClient', () => ({
  isSupabaseConfigured: false,
  supabase: null,
}));

import { authService } from '../services/authService';

describe('Security & Privacy Invariants', () => {
  beforeEach(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
    }
  });

  it('strips privateDetails and reporterId from public item listings', () => {
    const foundItem = INITIAL_ITEMS.find((i) => i.type === 'found' && i.privateDetails);
    expect(foundItem).toBeDefined();

    const publicItem = sanitizePublicItem(foundItem);
    expect(publicItem.name).toBe(foundItem.name);
    expect(publicItem.privateDetails).toBeUndefined();
    expect(publicItem.reporterId).toBeUndefined();
  });

  it('never exposes adminReferenceNote to claimants in verification forms', () => {
    const rawVerification = INITIAL_VERIFICATIONS[0];
    expect(rawVerification.questions[0].adminReferenceNote).toBeDefined();

    const safeForClaimant = sanitizeVerificationForClaimant(rawVerification);
    safeForClaimant.questions.forEach((q) => {
      expect(q.adminReferenceNote).toBeUndefined();
      expect(q.prompt).toBeTruthy();
    });
  });

  it('never grants administrator privileges during public registration', async () => {
    const user = await authService.register({
      fullName: 'Alex Rivera',
      email: 'alex.rivera.unique@example.com',
      password: 'Password123',
      role: USER_ROLES.ADMIN,
    });

    expect(user.role).toBe(USER_ROLES.USER);
    expect(user.role).not.toBe(USER_ROLES.ADMIN);
  });

  it('enforces unique email per user and rejects duplicate registrations', async () => {
    await authService.register({
      fullName: 'Priya Sharma',
      email: 'priya.unique@example.com',
      password: 'Password123',
    });

    await expect(
      authService.register({
        fullName: 'Priya Duplicate',
        email: 'PRIYA.UNIQUE@example.com',
        password: 'Password123',
      })
    ).rejects.toThrow(/unique email|already exists/i);
  });
});
