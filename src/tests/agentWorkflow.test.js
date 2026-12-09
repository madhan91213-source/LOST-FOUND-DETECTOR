import { describe, expect, it } from 'vitest';
import {
  haversineDistanceKm,
  runDetectiveAssistantQuery,
  runMultiAgentInvestigation,
} from '../services/agentWorkflowService';
import { matchingService } from '../services/matchingService';
import { INITIAL_ITEMS } from '../utils/demoData';

describe('Multi-Agent Investigation Workflow', () => {
  it('computes realistic Haversine distance between nearby coordinates', () => {
    const grandCentral = [40.7527, -73.9772];
    const midtownHub = [40.7534, -73.9765];
    const dist = haversineDistanceKm(grandCentral, midtownHub);
    expect(dist).toBeGreaterThan(0);
    expect(dist).toBeLessThan(0.5);
  });

  it('discovers a high-confidence match and generates verification questions when a matching lost report is filed', () => {
    const newLostBackpack = {
      id: 'rep-test-1',
      type: 'lost',
      name: 'Dark Blue Peak Design Backpack',
      category: 'Bags & Luggage',
      description: 'Water-resistant dark navy travel backpack misplaced near Midtown concourse.',
      color: 'Dark Navy',
      brand: 'Peak Design',
      dateTime: '2026-12-07T19:00:00Z',
      location: 'Midtown Transit Hub, New York',
      coordinates: [40.7534, -73.9765],
      distinguishingFeatures: 'Silver thermos inside',
      reporterId: 'usr-999',
      reporterName: 'Test User',
    };

    const results = runMultiAgentInvestigation(newLostBackpack, INITIAL_ITEMS);
    expect(results.length).toBeGreaterThan(0);

    const top = results[0];
    expect(top.match.overallConfidence).toBeGreaterThanOrEqual(70);
    expect(top.match.isLiveAgentMatch).toBe(true);
    expect(top.match.agentTrace.length).toBe(4);
    expect(top.verification.matchId).toBe(top.match.id);
    expect(top.verification.questions.length).toBeGreaterThanOrEqual(2);
  });

  it('classifies natural-language Detective Assistant queries and returns ranked candidates', () => {
    const response = runDetectiveAssistantQuery(
      'I lost my black Sony wireless headphones at Union Station',
      INITIAL_ITEMS
    );

    expect(response.intent).toBe('lost_inquiry');
    expect(response.trace.length).toBe(4);
    expect(response.candidates.length).toBeGreaterThan(0);
    expect(response.candidates[0].item.type).toBe('found');
    expect(response.candidates[0].item.name.toLowerCase()).toContain('headphones');
  });

  it('excludes dismissed matches from user view and skips dismissed pairs on re-investigation', () => {
    const newLostBackpack = {
      id: 'rep-test-2',
      type: 'lost',
      name: 'Dark Blue Peak Design Backpack',
      category: 'Bags & Luggage',
      description: 'Water-resistant dark navy travel backpack misplaced near Midtown concourse.',
      color: 'Dark Navy',
      brand: 'Peak Design',
      dateTime: '2026-12-07T19:00:00Z',
      location: 'Midtown Transit Hub, New York',
      coordinates: [40.7534, -73.9765],
      distinguishingFeatures: 'Silver thermos inside',
      reporterId: 'usr-999',
      reporterName: 'Test User',
    };

    const initialMatches = runMultiAgentInvestigation(newLostBackpack, INITIAL_ITEMS);
    expect(initialMatches.length).toBeGreaterThan(0);

    const dismissedMatch = {
      ...initialMatches[0].match,
      verificationStatus: 'dismissed',
    };

    const visibleForUser = matchingService.enrichMatchesWithItems(
      [dismissedMatch],
      [newLostBackpack, ...INITIAL_ITEMS],
      { includeDismissed: false }
    );
    expect(visibleForUser).toHaveLength(0);

    const rerunWithActive = runMultiAgentInvestigation(newLostBackpack, INITIAL_ITEMS, [
      initialMatches[0].match,
    ]);
    expect(
      rerunWithActive.some(
        (r) =>
          r.match.lostItemId === initialMatches[0].match.lostItemId &&
          r.match.foundItemId === initialMatches[0].match.foundItemId
      )
    ).toBe(false);

    const rerunResults = runMultiAgentInvestigation(newLostBackpack, INITIAL_ITEMS, [dismissedMatch]);
    expect(
      rerunResults.some(
        (r) =>
          r.match.lostItemId === dismissedMatch.lostItemId &&
          r.match.foundItemId === dismissedMatch.foundItemId
      )
    ).toBe(false);
  });

  it('validates recovery chat messages cleanly', () => {
    expect(matchingService.validateChatMessage('   ').valid).toBe(false);
    expect(matchingService.validateChatMessage('x'.repeat(1001)).valid).toBe(false);
    const ok = matchingService.validateChatMessage('  Hi! Is this item still at the desk?  ');
    expect(ok.valid).toBe(true);
    expect(ok.value).toBe('Hi! Is this item still at the desk?');
  });

  it('excludes returned items from new investigations and active potential matches', () => {
    const newLost = {
      id: 'rep-test-ret',
      type: 'lost',
      name: 'Dark Blue Travel Backpack',
      category: 'Bags & Luggage',
      description: 'Backpack near Midtown',
      color: 'Dark Navy',
      brand: 'Peak Design',
      dateTime: '2026-12-07T19:00:00Z',
      location: 'Midtown Transit Hub, New York',
      coordinates: [40.7534, -73.9765],
      reporterId: 'usr-999',
      reporterName: 'Test User',
    };

    const returnedCatalog = INITIAL_ITEMS.map((item) =>
      item.type === 'found' ? { ...item, status: 'returned' } : item
    );
    expect(runMultiAgentInvestigation(newLost, returnedCatalog)).toHaveLength(0);
    expect(runMultiAgentInvestigation({ ...newLost, status: 'returned' }, INITIAL_ITEMS)).toHaveLength(0);
    expect(
      runMultiAgentInvestigation(newLost, INITIAL_ITEMS, [
        {
          id: 'match-ret-lock',
          lostItemId: newLost.id,
          foundItemId: INITIAL_ITEMS[1].id,
          verificationStatus: 'returned',
        },
      ])
    ).toHaveLength(0);

    const activeView = matchingService.enrichMatchesWithItems(
      [
        {
          id: 'match-ret-1',
          lostItemId: 'rep-test-ret',
          foundItemId: INITIAL_ITEMS[1].id,
          verificationStatus: 'returned',
        },
      ],
      [newLost, ...INITIAL_ITEMS],
      { includeDismissed: false, includeReturned: false }
    );
    expect(activeView).toHaveLength(0);
  });
});
