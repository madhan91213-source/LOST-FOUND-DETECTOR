export const USER_ROLES = {
  GUEST: 'guest',
  USER: 'user',
  ADMIN: 'admin',
};

export const REPORT_TYPES = {
  LOST: 'lost',
  FOUND: 'found',
};

export const ITEM_CATEGORIES = [
  'Electronics',
  'Bags & Luggage',
  'Wallets & IDs',
  'Keys & Access Cards',
  'Jewelry & Watches',
  'Documents',
  'Clothing & Accessories',
  'Other',
];

export const ITEM_CONDITIONS = [
  'Like New',
  'Good',
  'Fair',
  'Damaged',
];

export const REPORT_STATUSES = {
  OPEN: 'open',
  MATCH_FOUND: 'match_found',
  VERIFICATION_PENDING: 'verification_pending',
  VERIFIED: 'verified',
  HANDOVER_APPROVED: 'handover_approved',
  RETURNED: 'returned',
  CLOSED: 'closed',
};

export const RECOVERY_STAGES = [
  { key: 'reported', label: 'Item Reported', description: 'Report submitted and indexed for matching.' },
  { key: 'match_found', label: 'Potential Match Found', description: 'Candidate item identified for review.' },
  { key: 'verification', label: 'Ownership Verification', description: 'Claimant answers confidential ownership questions.' },
  { key: 'handover', label: 'Handover Approval', description: 'Administrator approves safe handover coordination.' },
  { key: 'returned', label: 'Item Returned', description: 'Belonging successfully returned to rightful owner.' },
];

export const DEFAULT_MAP_CENTER = [40.758, -73.9855]; // Midtown Manhattan default public demo coordinates
