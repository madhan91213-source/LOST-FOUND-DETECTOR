/**
 * Strips confidential finder/owner fields before rendering items in public views.
 * Private distinguishing details are reserved strictly for verification and admin review.
 */
export function sanitizePublicItem(item) {
  if (!item) return null;
  const { privateDetails: _hiddenPrivate, reporterId: _hiddenId, ...publicFields } = item;
  return publicFields;
}

export function filterAndSortItems(items, filters = {}) {
  const {
    query = '',
    type = 'all',
    category = 'all',
    location = '',
    date = '',
    sort = 'latest',
  } = filters;

  const q = query.trim().toLowerCase();
  const loc = location.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (type !== 'all' && item.type !== type) return false;
    if (category !== 'all' && item.category !== category) return false;
    if (loc && !item.location.toLowerCase().includes(loc)) return false;
    if (date) {
      const itemDate = new Date(item.dateTime).toISOString().slice(0, 10);
      if (itemDate < date) return false;
    }
    if (q) {
      const haystack = [
        item.name,
        item.category,
        item.description,
        item.location,
        item.color,
        item.brand,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    const timeA = new Date(a.createdAt || a.dateTime).getTime();
    const timeB = new Date(b.createdAt || b.dateTime).getTime();
    return sort === 'oldest' ? timeA - timeB : timeB - timeA;
  });
}
