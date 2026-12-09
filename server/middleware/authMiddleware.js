/**
 * Phase 2 will validate Supabase JWTs and attach verified role claims to `req.user`.
 */
export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      ok: false,
      message: 'Authentication required. Connect Supabase Auth in Phase 2.',
    });
  }
  return next();
}
