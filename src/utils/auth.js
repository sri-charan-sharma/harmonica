// LocalStorage-backed authentication for Harmonica MVP.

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

export function getSessionUser() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function registerUser({ name, email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (!cleanName || !cleanEmail || password.length < 4) {
    return { ok: false, error: 'Please enter your name, a valid email, and a password (4+ chars).' };
  }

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
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, user: session };
}

export function loginUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const users = readUsers();
  const found = users.find((u) => u.email === cleanEmail && u.password === password);
  if (!found) {
    return { ok: false, error: 'Invalid email or password.' };
  }
  const session = { id: found.id, name: found.name, email: found.email };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, user: session };
}

export function logoutUser() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

