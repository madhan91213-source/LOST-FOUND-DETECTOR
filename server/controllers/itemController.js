import { sendNotImplemented } from '../utils/response.js';

export async function listPublicItems(_req, res) {
  return sendNotImplemented(
    res,
    'Public item persistence connects in Phase 2/3 with Supabase PostgreSQL.'
  );
}

export async function createItemReport(_req, res) {
  return sendNotImplemented(
    res,
    'Report creation and image storage connect in Phase 3 with Supabase Storage.'
  );
}
