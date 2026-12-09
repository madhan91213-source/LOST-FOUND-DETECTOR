import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { databaseService } from '../services/databaseService';
import { supabase } from '../services/supabaseClient';
import { USER_ROLES } from '../utils/constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getStoredSession());
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (!authService.isLiveAuth) return;
    let active = true;

    authService
      .syncLiveSession()
      .then((synced) => {
        if (active) setUser(synced);
      })
      .catch(() => {
        // Keep current state gracefully
      });

    const subscription = supabase?.auth?.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        if (active) setUser(null);
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        authService
          .syncLiveSession()
          .then((synced) => {
            if (active) setUser(synced);
          })
          .catch(() => {});
      }
    });

    return () => {
      active = false;
      subscription?.data?.subscription?.unsubscribe?.();
    };
  }, []);

  const login = async (credentials) => {
    setAuthLoading(true);
    try {
      const authenticatedUser = await authService.login(credentials);
      setUser(authenticatedUser);
      authService.persistSession(authenticatedUser);
      return authenticatedUser;
    } finally {
      setAuthLoading(false);
    }
  };

  const register = async (details) => {
    setAuthLoading(true);
    try {
      const createdUser = await authService.register(details);
      if (!createdUser.requiresEmailConfirmation) {
        setUser(createdUser);
        authService.persistSession(createdUser);
      }
      return createdUser;
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    authService.logout();
  };

  const updateProfile = (updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      // Prevent client-side privilege escalation via profile updates
      const { role: _ignoredRole, email: _ignoredEmail, ...safeUpdates } = updates;
      const updated = { ...prev, ...safeUpdates };
      authService.persistSession(updated);
      if (databaseService.isConnected && prev.id) {
        databaseService
          .updateUserProfile(prev.id, {
            fullName: updated.fullName,
            city: updated.city,
          })
          .catch(() => {});
      }
      return updated;
    });
  };

  const role = user?.role || USER_ROLES.GUEST;

  const value = useMemo(
    () => ({
      user,
      role,
      isAuthenticated: Boolean(user),
      isAdmin: role === USER_ROLES.ADMIN,
      isLiveAuth: authService.isLiveAuth,
      authLoading,
      login,
      register,
      logout,
      updateProfile,
    }),
    [user, role, authLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
