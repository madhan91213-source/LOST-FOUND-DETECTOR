import { describe, expect, it } from 'vitest';
import { formatGeneralArea } from '../services/geocodingService';

describe('Geocoding Privacy Formatting', () => {
  it('generalizes address objects to neighborhood, city, and state without house numbers', () => {
    const label = formatGeneralArea({
      house_number: '123',
      suburb: 'Madhapur',
      city: 'Hyderabad',
      state: 'Telangana',
      postcode: '500081',
    });

    expect(label).toBe('Madhapur, Hyderabad, Telangana');
    expect(label).not.toContain('123');
    expect(label).not.toContain('500081');
  });

  it('falls back cleanly when structured address fields are missing', () => {
    const label = formatGeneralArea({}, 'Central Library Plaza, Downtown, New York, USA');
    expect(label).toBe('Central Library Plaza, Downtown');
  });
});
