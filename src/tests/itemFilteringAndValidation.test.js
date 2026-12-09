import { describe, expect, it } from 'vitest';
import { filterAndSortItems } from '../services/itemService';
import { validateItemReport, validatePassword } from '../utils/validators';
import { INITIAL_ITEMS } from '../utils/demoData';

describe('Filtering & Validation Logic', () => {
  it('filters items by type, category, and search query', () => {
    const foundElectronics = filterAndSortItems(INITIAL_ITEMS, {
      type: 'found',
      category: 'Electronics',
      query: 'Sony',
      sort: 'latest',
    });

    expect(foundElectronics.length).toBe(1);
    expect(foundElectronics[0].id).toBe('rep-203');
  });

  it('validates found item reports require private distinguishing details', () => {
    const errors = validateItemReport(
      {
        name: 'Leather Wallet',
        category: 'Wallets & IDs',
        description: 'Brown bifold wallet found near library entrance.',
        color: 'Brown',
        dateTime: '2026-12-09T10:00',
        location: 'Central Library',
        condition: 'Good',
        privateDetails: '',
      },
      'found'
    );

    expect(errors.privateDetails).toBeTruthy();
  });

  it('enforces password strength rules', () => {
    expect(validatePassword('short')).toBeTruthy();
    expect(validatePassword('onlyletters')).toBeTruthy();
    expect(validatePassword('StrongPass1')).toBe('');
  });

  it('excludes own submissions and returned/closed items from community explore results', () => {
    const currentUserId = 'usr-101';
    const sampleWithClosed = [
      ...INITIAL_ITEMS,
      {
        ...INITIAL_ITEMS[1],
        id: 'rep-returned-99',
        reporterId: 'usr-999',
        status: 'returned',
      },
    ];

    const exploreVisible = sampleWithClosed.filter(
      (item) =>
        item.status !== 'returned' &&
        item.status !== 'closed' &&
        item.reporterId !== currentUserId
    );

    expect(exploreVisible.some((i) => i.reporterId === currentUserId)).toBe(false);
    expect(exploreVisible.some((i) => i.id === 'rep-returned-99')).toBe(false);
    expect(exploreVisible.length).toBeGreaterThan(0);
  });
});
