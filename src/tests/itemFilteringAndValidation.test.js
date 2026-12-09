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
});
