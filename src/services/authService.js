import { USER_ROLES } from '../utils/constants';
import { DEMO_USERS } from '../utils/demoData';
import { isSupabaseConfigured, supabase } from './supabaseClient';

const AUTH_STORAGE_KEY = 'lfd_demo_session';

async function fetchProfileRole(userId, fallbackEmail, fallbackName) {
  if (!supabase) return { role: USER_ROLES.USER, fullName: fallbackName, city: 'Community Member' };
  const { data } = await supabase
    .from('profiles')
    .select('full_name, role, city, status, created_at')
    .eq('id', userId)
    .maybeSingle();

  return {
    fullName: data?.full_name || fallbackName || fallbackEmail.split('@')[0],
    role: data?.role === USER_ROLES.ADMIN ? USER_ROLES.ADMIN : USER_ROLES.USER,
    city: data?.city || 'Community Member',
    status: data?.status || 'active',
    joinedAt: data?.created_at || new Date().toISOString(),
  };
}

/**
 * Role-aware authentication service supporting both live Supabase Auth
 * and zero-config Phase 1 local demonstration sessions.
 */
export const authService = {
  isLiveAuth: isSupabaseConfigured,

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
      // Ignore storage quota errors
    }
  },

  async login({ email, password }) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!normalizedEmail || !password) {
      throw new Error('Email and password are required.');
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (error) throw new Error(error.message);

      const profile = await fetchProfileRole(
        data.user.id,
        data.user.email,
        data.user.user_metadata?.full_name
      );

      return {
        id: data.user.id,
        email: data.user.email,
        ...profile,
      };
    }

    const matched = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );
    if (matched) return { ...matched };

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

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: { full_name: fullName.trim() },
        },
      });
      if (error) throw new Error(error.message);
      if (!data.user) {
        throw new Error('Check your email to confirm your registration.');
      }

      const profile = await fetchProfileRole(
        data.user.id,
        data.user.email,
        fullName.trim()
      );

      return {
        id: data.user.id,
        email: email.trim().toLowerCase(),
        requiresEmailConfirmation: !data.session,
        ...profile,
        role: USER_ROLES.USER, // Enforced in Supabase trigger + client
      };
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

  async logout() {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    this.persistSession(null);
  },

  async requestPasswordReset(email) {
    if (!email?.trim()) {
      throw new Error('Please enter your account email address.');
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw new Error(error.message);
      return {
        sent: true,
        message: 'Password reset link sent to your email address.',
      };
    }

    return {
      sent: true,
      message: 'If an account matches this email, reset instructions will be dispatched once email delivery is connected.',
    };
  },

  async resetPassword({ newPassword }) {
    if (!newPassword || newPassword.length < 8) {
      throw new Error('Please choose a valid password of at least 8 characters.');
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message);
      return { reset: true, message: 'Your password has been updated.' };
    }

    return {
      reset: true,
      message: 'Password updated for demonstration session.',
    };
  },
};
