// Supabase-backed authentication for Harmonica, with LocalStorage session cache & offline fallback.
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const USERS_KEY = 'harmonia_users_v1';
const SESSION_KEY = 'harmonia_session_v1';

function readUsers() {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage errors
  }
}

function cacheSession(session) {
  try {
    if (session) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore
  }
}

function mapSupabaseUser(sbUser, profileName) {
  if (!sbUser) return null;
  const fallbackName = sbUser.email ? sbUser.email.split('@')[0] : 'Musician';
  const metaName = sbUser.user_metadata?.full_name || sbUser.user_metadata?.name;
  return {
    id: sbUser.id,
    name: profileName || metaName || fallbackName,
    email: sbUser.email || '',
  };
}

export function getSessionUser() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function initAuthSession(onSessionChange) {
  if (!isSupabaseConfigured || !supabase) return getSessionUser();

  try {
    const { data } = await supabase.auth.getSession();
    if (data?.session?.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('name')
        .eq('id', data.session.user.id)
        .maybeSingle();
      const mapped = mapSupabaseUser(data.session.user, profile?.name);
      cacheSession(mapped);
      onSessionChange?.(mapped);
    }
  } catch {
    // Ignore network error on init; cached session remains usable
  }

  const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT' || !session?.user) {
      cacheSession(null);
      onSessionChange?.(null);
      return;
    }
    const mapped = mapSupabaseUser(session.user);
    cacheSession(mapped);
    onSessionChange?.(mapped);
  });

  return () => listener?.subscription?.unsubscribe();
}

export async function registerUser({ name, email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (!cleanName || !cleanEmail || password.length < 6) {
    return {
      ok: false,
      error: 'Please enter your name, a valid email, and a password (6+ characters).',
    };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { name: cleanName },
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (!data.session) {
      return {
        ok: false,
        error: 'Account created! Please check your email to confirm, or disable "Confirm email" in Supabase Auth settings.',
      };
    }

    const sessionUser = mapSupabaseUser(data.user, cleanName);
    await supabase.from('profiles').upsert({
      id: sessionUser.id,
      name: cleanName,
    });
    cacheSession(sessionUser);
    return { ok: true, user: sessionUser };
  }

  // Fallback to localStorage if Supabase env vars are not set
  const users = readUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists. Try logging in.' };
  }

  const newUser = {
    id: Date.now().toString(),
    name: cleanName,
    email: cleanEmail,
    password,
  };
  writeUsers([...users, newUser]);
  const session = { id: newUser.id, name: newUser.name, email: newUser.email };
  cacheSession(session);
  return { ok: true, user: session };
}

export async function loginUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', data.user.id)
      .maybeSingle();

    const sessionUser = mapSupabaseUser(data.user, profile?.name);
    cacheSession(sessionUser);
    return { ok: true, user: sessionUser };
  }

  const users = readUsers();
  const found = users.find((u) => u.email === cleanEmail && u.password === password);
  if (!found) {
    return { ok: false, error: 'Invalid email or password.' };
  }
  const session = { id: found.id, name: found.name, email: found.email };
  cacheSession(session);
  return { ok: true, user: session };
}

export async function loginWithProvider(provider) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error: 'Social login requires Supabase configuration.',
    };
  }

  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Unable to start social login. Please try again.' };
  }
}

export async function logoutUser() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        return { ok: false, error: error.message || 'Unable to sign out. Please try again.' };
      }
    } catch {
      return { ok: false, error: 'Network error while signing out. Please try again.' };
    }
  }
  cacheSession(null);
  return { ok: true };
}
