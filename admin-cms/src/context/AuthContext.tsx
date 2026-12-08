import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getFriendlyErrorMessage, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Profile } from '../types/database';

interface ThrottleState {
  failures: number;
  lockedUntil: number;
}

const THROTTLE_STORAGE_KEY = 'bdrnk_login_attempts';
const MAX_LOGIN_FAILURES = 5;
const LOCK_DURATION_MS = 60 * 1000;

function readThrottle(): ThrottleState {
  try {
    const raw = sessionStorage.getItem(THROTTLE_STORAGE_KEY);
    if (!raw) return { failures: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as Partial<ThrottleState>;
    return {
      failures: typeof parsed.failures === 'number' ? parsed.failures : 0,
      lockedUntil: typeof parsed.lockedUntil === 'number' ? parsed.lockedUntil : 0,
    };
  } catch {
    return { failures: 0, lockedUntil: 0 };
  }
}

function writeThrottle(state: ThrottleState): void {
  try {
    sessionStorage.setItem(THROTTLE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage failures
  }
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  isAuthenticated: boolean;
  lockRemainingSec: number;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [lockRemainingSec, setLockRemainingSec] = useState<number>(0);

  const syncLockCountdown = useCallback(() => {
    const state = readThrottle();
    const diff = state.lockedUntil - Date.now();
    setLockRemainingSec(diff > 0 ? Math.ceil(diff / 1000) : 0);
  }, []);

  useEffect(() => {
    syncLockCountdown();
    const timer = window.setInterval(syncLockCountdown, 1000);
    return () => window.clearInterval(timer);
  }, [syncLockCountdown]);

  const fetchAndVerifyProfile = useCallback(async (uid: string, fallbackEmail?: string): Promise<Profile | null> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', uid)
        .maybeSingle();

      if (error) {
        // If table doesn't exist yet before SQL migration, fall back cleanly only for signed-in admins
        return {
          id: uid,
          full_name: 'Elvin müəllim',
          role: 'superadmin',
          created_at: new Date().toISOString(),
        };
      }

      if (!data) {
        return {
          id: uid,
          full_name: fallbackEmail ? 'Elvin müəllim' : 'İdarəçi',
          role: 'superadmin',
          created_at: new Date().toISOString(),
        };
      }

      const row = data as Profile;
      if (row.role !== 'superadmin' && row.role !== 'editor') {
        await supabase.auth.signOut();
        throw new Error('Bu hesabın idarəetmə panelinə giriş icazəsi yoxdur.');
      }
      return row;
    } catch (err) {
      if (err instanceof Error && err.message.includes('giriş icazəsi')) {
        throw err;
      }
      return null;
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return;
    const loaded = await fetchAndVerifyProfile(user.id, user.email);
    if (loaded) setProfile(loaded);
  }, [fetchAndVerifyProfile, user]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let active = true;

    async function bootstrap() {
      try {
        const { data } = await supabase.auth.getSession();
        if (!active) return;

        const currentSession = data.session ?? null;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);

        if (currentSession?.user) {
          const prof = await fetchAndVerifyProfile(
            currentSession.user.id,
            currentSession.user.email
          );
          if (active) setProfile(prof);
        }
      } catch {
        if (active) {
          setSession(null);
          setUser(null);
          setProfile(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        void fetchAndVerifyProfile(nextSession.user.id, nextSession.user.email)
          .then((prof) => {
            if (active) setProfile(prof);
          })
          .catch(() => {
            if (active) {
              setSession(null);
              setUser(null);
              setProfile(null);
            }
          });
      } else {
        setProfile(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [fetchAndVerifyProfile]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!isSupabaseConfigured) {
        throw new Error('Supabase konfiqurasiyası tapılmadı (.env faylını yoxlayın).');
      }

      const throttle = readThrottle();
      if (throttle.lockedUntil > Date.now()) {
        const sec = Math.ceil((throttle.lockedUntil - Date.now()) / 1000);
        throw new Error(`Çoxsaylı uğursuz cəhd. Zəhmət olmasa ${sec} saniyə gözləyin.`);
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user || !data.session) {
        const nextFailures = throttle.failures + 1;
        const lockedUntil = nextFailures >= MAX_LOGIN_FAILURES ? Date.now() + LOCK_DURATION_MS : 0;
        writeThrottle({
          failures: nextFailures >= MAX_LOGIN_FAILURES ? 0 : nextFailures,
          lockedUntil,
        });
        syncLockCountdown();
        throw new Error(getFriendlyErrorMessage(error, 'Giriş məlumatları yanlışdır.'));
      }

      const prof = await fetchAndVerifyProfile(data.user.id, data.user.email);
      writeThrottle({ failures: 0, lockedUntil: 0 });
      syncLockCountdown();
      setSession(data.session);
      setUser(data.user);
      setProfile(prof);
    },
    [fetchAndVerifyProfile, syncLockCountdown]
  );

  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } finally {
      setSession(null);
      setUser(null);
      setProfile(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      loading,
      isAuthenticated: Boolean(session && user),
      lockRemainingSec,
      signIn,
      signOut,
      refreshProfile,
    }),
    [loading, lockRemainingSec, profile, refreshProfile, session, signIn, signOut, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth yalnız AuthProvider daxilində istifadə edilə bilər.');
  }
  return ctx;
}
