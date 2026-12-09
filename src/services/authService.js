import { USER_ROLES } from '../utils/constants';
import { DEMO_USERS } from '../utils/demoData';

const AUTH_STORAGE_KEY = 'lfd_demo_session';

/**
 * Role-aware authentication service interface.
 * Phase 2 will swap these methods with Supabase Authentication (`supabase.auth.*`)
 * and server-verified JWT role claims.
 */
export const authService = {
  getStoredSession() {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  persistSession(user) {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  },

  async login({ email, password }) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!normalizedEmail || !password) {
      throw new Error('Email and password are required.');
    }

    // Match built-in demo accounts or a registered local demo user
    const matched = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );

    if (matched) {
      return { ...matched };
    }

    // For newly created demo accounts in Phase 1, default strictly to standard USER role
    return {
      id: `usr-${Date.now()}`,
      fullName: normalizedEmail.split('@')[0].replace(/[._-]/g, ' '),
      email: normalizedEmail,
      role: USER_ROLES.USER,
      city: 'Public Member',
      joinedAt: new Date().toISOString(),
      status: 'active',
      reportsCount: 0,
    };
  },

  async register({ fullName, email, password }) {
    if (!fullName?.trim() || !email?.trim() || !password) {
      throw new Error('All registration fields are required.');
    }

    // Security invariant: public registration NEVER grants administrator privileges.
    return {
      id: `usr-${Date.now()}`,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      role: USER_ROLES.USER,
      city: 'Community Member',
      joinedAt: new Date().toISOString(),
      status: 'active',
      reportsCount: 0,
    };
  },

  async requestPasswordReset(email) {
    if (!email?.trim()) {
      throw new Error('Please enter your account email address.');
    }
    return {
      sent: true,
      message: 'If an account matches this email, reset instructions will be dispatched once email delivery is connected.',
    };
  },

  async resetPassword({ token, newPassword }) {
    if (!newPassword || newPassword.length < 8) {
      throw new Error('Please choose a valid password of at least 8 characters.');
    }
    return {
      reset: true,
      tokenUsed: Boolean(token),
      message: 'Password updated for demonstration session.',
    };
  },
};
