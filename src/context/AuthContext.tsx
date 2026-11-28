import React, { createContext, useContext, useEffect, useState } from 'react';
import { db, SessionRecord } from '../services/databaseService';
import { apiClient } from '../services/apiClient';

interface AuthContextValue {
  session: SessionRecord | null;
  isHydrating: boolean;
  sessionExpiredNotice: boolean;
  clearSessionExpiredNotice: () => void;
  refreshSession: () => Promise<SessionRecord | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<SessionRecord | null>(() => db.getActiveSession());
  const [isHydrating, setIsHydrating] = useState<boolean>(() => typeof window !== 'undefined' && typeof fetch === 'function');
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);

  const refreshSession = async (): Promise<SessionRecord | null> => {
    const hydrated = await apiClient.hydrateSession();
    setSession(hydrated);
    return hydrated;
  };

  useEffect(() => {
    let active = true;

    const unsubscribe = db.subscribe((nextSession, eventType) => {
      if (!active) return;
      setSession(nextSession);
      if (eventType === 'expired') {
        setSessionExpiredNotice(true);
      } else if (eventType === 'login') {
        setSessionExpiredNotice(false);
      } else if (eventType === 'sync') {
        void apiClient.hydrateSession().then(synced => {
          if (active) setSession(synced);
        });
      }
    });

    void apiClient.hydrateSession()
      .then(hydrated => {
        if (active) setSession(hydrated);
      })
      .finally(() => {
        if (active) setIsHydrating(false);
      });

    // Periodic expiry guard so idle tabs log out promptly when TTL passes.
    const interval = window.setInterval(() => {
      const current = db.getActiveSession();
      if (!current && session) {
        setSession(null);
      }
    }, 30_000);

    return () => {
      active = false;
      unsubscribe();
      window.clearInterval(interval);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        isHydrating,
        sessionExpiredNotice,
        clearSessionExpiredNotice: () => setSessionExpiredNotice(false),
        refreshSession
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuthSession(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    return {
      session: db.getActiveSession(),
      isHydrating: false,
      sessionExpiredNotice: false,
      clearSessionExpiredNotice: () => {},
      refreshSession: () => apiClient.hydrateSession()
    };
  }
  return context;
}
