import { USER_ROLES } from '../utils/constants';
import { DEMO_USERS } from '../utils/demoData';
import { isSupabaseConfigured, supabase } from './supabaseClient';

const AUTH_STORAGE_KEY = 'lfd_demo_session';
const LOCAL_USERS_KEY = 'lfd_local_registered_users';
let memoryRegisteredUsers = [];

function getLocalRegisteredUsers() {
  try {
    if (typeof localStorage === 'undefined') return memoryRegisteredUsers;
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return memoryRegisteredUsers;
  }
}

function saveLocalRegisteredUsers(users) {
  memoryRegisteredUsers = users;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
    }
  } catch {
    // Ignore storage quota errors
  }
}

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
 * and zero-config local demonstration sessions, strictly enforcing unique emails.
 */
export const authService = {
  isLiveAuth: isSupabaseConfigured,

  getStoredSession() {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      // Never reuse non-UUID demo accounts when live Supabase is active
      if (isSupabaseConfigured && parsed?.id && !/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(parsed.id)) {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  },

  async syncLiveSession() {
    if (!isSupabaseConfigured || !supabase) return this.getStoredSession();
    const { data } = await supabase.auth.getSession();
    const sessionUser = data?.session?.user;
    if (!sessionUser) {
      this.persistSession(null);
      return null;
    }
    const profile = await fetchProfileRole(
      sessionUser.id,
      sessionUser.email,
      sessionUser.user_metadata?.full_name
    );
    const hydrated = {
      id: sessionUser.id,
      email: sessionUser.email,
      ...profile,
    };
    this.persistSession(hydrated);
    return hydrated;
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

    const allLocalUsers = [...DEMO_USERS, ...getLocalRegisteredUsers()];
    const matched = allLocalUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );
    if (matched) return { ...matched };

    throw new Error('No account found with this email. Please create an account first.');
  },

  async register({ fullName, email, password }) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!fullName?.trim() || !normalizedEmail || !password) {
      throw new Error('All registration fields are required.');
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: { full_name: fullName.trim() },
        },
      });
      if (error) {
        if (/already registered|already exists/i.test(error.message)) {
          throw new Error('An account with this email already exists. Each user must use a unique email.');
        }
        throw new Error(error.message);
      }

      // Supabase returns empty identities array when email is already registered (enumeration protection)
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw new Error('An account with this email already exists. Each user must use a unique email.');
      }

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
        email: normalizedEmail,
        requiresEmailConfirmation: !data.session,
        ...profile,
        role: USER_ROLES.USER, // Enforced in Supabase trigger + client
      };
    }

    // Local / demo mode: strictly enforce unique email across all users
    const existingUsers = [...DEMO_USERS, ...getLocalRegisteredUsers()];
    const emailTaken = existingUsers.some(
      (u) => u.email.toLowerCase() === normalizedEmail
    );
    if (emailTaken) {
      throw new Error('An account with this email already exists. Each user must use a unique email.');
    }

    // Security invariant: public registration NEVER grants administrator privileges.
    const createdUser = {
      id: `usr-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      role: USER_ROLES.USER,
      city: 'Community Member',
      joinedAt: new Date().toISOString(),
      status: 'active',
      reportsCount: 0,
    };

    saveLocalRegisteredUsers([...getLocalRegisteredUsers(), createdUser]);
    return createdUser;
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
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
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
