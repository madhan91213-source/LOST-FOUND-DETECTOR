import { describe, expect, it } from 'vitest';
import { matchingService } from '../services/matchingService';
import { runMultiAgentInvestigation } from '../services/agentWorkflowService';
import { validateItemReport } from '../utils/validators';
import { INITIAL_ITEMS } from '../utils/demoData';

describe('Matching Filtering, Chat Validation & Returned Exclusion', () => {
  it('validates match chat messages cleanly against empty strings and length caps', () => {
    expect(matchingService.validateChatMessage('   ').valid).toBe(false);
    expect(matchingService.validateChatMessage('x'.repeat(1001)).valid).toBe(false);
    expect(matchingService.validateChatMessage('  Hello, what engraving is inside?  ')).toEqual({
      valid: true,
      value: 'Hello, what engraving is inside?',
    });
  });

  it('separates active matches from returned history matches using enrichMatchesWithItems options', () => {
    const sampleMatches = [
      { id: 'm-active', lostItemId: 'item-1', foundItemId: 'item-2', verificationStatus: 'verified' },
      { id: 'm-done', lostItemId: 'item-3', foundItemId: 'item-4', verificationStatus: 'returned' },
      { id: 'm-dismissed', lostItemId: 'item-5', foundItemId: 'item-6', verificationStatus: 'dismissed' },
    ];
    const items = [
      { id: 'item-1', name: 'Lost Item 1' },
      { id: 'item-2', name: 'Found Item 2' },
      { id: 'item-3', name: 'Lost Item 3' },
      { id: 'item-4', name: 'Found Item 4' },
      { id: 'item-5', name: 'Lost Item 5' },
      { id: 'item-6', name: 'Found Item 6' },
    ];

    const activeOnly = matchingService.enrichMatchesWithItems(sampleMatches, items, {
      includeDismissed: false,
      includeReturned: false,
    });
    expect(activeOnly.map((m) => m.id)).toEqual(['m-active']);

    const withHistory = matchingService.enrichMatchesWithItems(sampleMatches, items, {
      includeDismissed: false,
      includeReturned: true,
    });
    expect(withHistory.map((m) => m.id)).toEqual(['m-active', 'm-done']);
  });

  it('never re-matches items already closed or involved in a completed returned handover', () => {
    const lostEarring = {
      id: 'lost-earring-1',
      type: 'lost',
      name: 'Gold Hoop Earring',
      category: 'Jewelry & Watches',
      description: 'Small textured 18k gold hoop earring lost near main library.',
      color: 'Gold',
      dateTime: '2026-12-08T10:00:00Z',
      location: 'Central Library',
      reporterId: 'usr-lost',
      reporterName: 'Lost User',
    };

    const completedFound = {
      ...lostEarring,
      id: 'found-earring-completed',
      type: 'found',
      status: 'returned',
      reporterId: 'usr-finder',
      reporterName: 'Finder User',
    };

    const existingReturnedMatch = [
      {
        id: 'match-completed',
        lostItemId: 'other-lost',
        foundItemId: 'found-earring-active-id',
        verificationStatus: 'returned',
      },
    ];

    const activeIdInReturnedMatch = {
      ...completedFound,
      id: 'found-earring-active-id',
      status: 'open',
    };

    const results = runMultiAgentInvestigation(
      lostEarring,
      [...INITIAL_ITEMS, completedFound, activeIdInReturnedMatch],
      existingReturnedMatch
    );

    const pairedFoundIds = results.map((r) => r.match.foundItemId);
    expect(pairedFoundIds).not.toContain('found-earring-completed');
    expect(pairedFoundIds).not.toContain('found-earring-active-id');
  });

  it('validates lost distinguishingFeatures and found privateDetails separately', () => {
    const baseLost = {
      name: 'Silver Laptop',
      category: 'Electronics',
      description: '14-inch aluminum ultrabook in grey neoprene sleeve',
      color: 'Silver',
      dateTime: '2026-12-08T12:00',
      location: 'Engineering Block',
      distinguishingFeatures: '',
    };

    expect(validateItemReport(baseLost, 'lost').distinguishingFeatures).toBeDefined();
    expect(
      validateItemReport({ ...baseLost, distinguishingFeatures: 'Sticker on hinge' }, 'lost')
    ).toEqual({});

    expect(validateItemReport(baseLost, 'found')).toMatchObject({
      condition: expect.any(String),
      privateDetails: expect.any(String),
    });
  });
});
