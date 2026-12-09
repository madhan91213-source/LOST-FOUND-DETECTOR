import { describe, expect, it } from 'vitest';
import {
  haversineDistanceKm,
  runDetectiveAssistantQuery,
  runMultiAgentInvestigation,
} from '../services/agentWorkflowService';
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
});
