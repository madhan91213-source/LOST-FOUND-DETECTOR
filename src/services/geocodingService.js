/**
 * Lightweight OpenStreetMap Nominatim geocoding helpers.
 * Generalizes reverse-geocoded addresses to neighborhood/city level to preserve user privacy.
 */
export function formatGeneralArea(address = {}, displayName = '') {
  const area =
    address.neighbourhood ||
    address.suburb ||
    address.quarter ||
    address.road ||
    address.amenity;
  const city = address.city || address.town || address.village || address.state_district;
  const state = address.state;

  const parts = [area, city, state].filter(Boolean);
  if (parts.length > 0) {
    return [...new Set(parts)].slice(0, 3).join(', ');
  }
  return displayName.split(',').slice(0, 2).join(',').trim() || 'Current GPS Area';
}

export async function reverseGeocodeCoords(lat, lng) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
    lat
  )}&lon=${encodeURIComponent(lng)}`;

  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error('Unable to look up area name.');
  }
  const data = await res.json();
  return formatGeneralArea(data.address, data.display_name);
}

export async function searchLocationCoords(query) {
  const trimmed = String(query || '').trim();
  if (!trimmed) return null;

  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&q=${encodeURIComponent(
    trimmed
  )}`;

  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error('Unable to search map location.');
  }
  const results = await res.json();
  if (!Array.isArray(results) || results.length === 0) {
    return null;
  }

  const top = results[0];
  return {
    coordinates: [Number(Number(top.lat).toFixed(5)), Number(Number(top.lon).toFixed(5))],
    label: formatGeneralArea(top.address, top.display_name),
  };
}
