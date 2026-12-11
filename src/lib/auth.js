// PIN hashing (salted SHA-256 via SubtleCrypto), cooldown and session flag.
const LOCK_KEY = 'bootcamp-tracker.lock';
const SESSION_KEY = 'bootcamp-tracker.session';
export const MAX_ATTEMPTS = 3;
export const LOCK_MS = 30000;

const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export function randomSalt() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

export async function hashPin(pin, salt) {
  const bytes = new TextEncoder().encode(`${salt}:${pin}`);
  return toHex(await crypto.subtle.digest('SHA-256', bytes));
}

export const isValidPin = (pin) => /^\d{4,6}$/.test(pin);

export async function createProfile(name, pin) {
  const pinSalt = randomSalt();
  return { name: name.trim(), pinSalt, pinHash: await hashPin(pin, pinSalt), createdAt: new Date().toISOString() };
}

export async function verifyPin(profile, pin) {
  return (await hashPin(pin, profile.pinSalt)) === profile.pinHash;
}

// ---- Cooldown ----
function readLock() {
  try {
    return JSON.parse(localStorage.getItem(LOCK_KEY)) || { fails: 0, until: 0 };
  } catch {
    return { fails: 0, until: 0 };
  }
}
const writeLock = (l) => {
  try { localStorage.setItem(LOCK_KEY, JSON.stringify(l)); } catch { /* ignore */ }
};

export function lockRemainingMs(now = Date.now()) {
  return Math.max(0, readLock().until - now);
}

// Returns the number of attempts left (0 means now locked).
export function registerFailure(now = Date.now()) {
  const l = readLock();
  const fails = l.fails + 1;
  if (fails >= MAX_ATTEMPTS) {
    writeLock({ fails: 0, until: now + LOCK_MS });
    return 0;
  }
  writeLock({ fails, until: 0 });
  return MAX_ATTEMPTS - fails;
}

export function clearFailures() {
  writeLock({ fails: 0, until: 0 });
}

// ---- Session (cleared when the tab closes or on sign out) ----
export const isSignedIn = () => {
  try { return sessionStorage.getItem(SESSION_KEY) === '1'; } catch { return false; }
};
export const setSignedIn = (v) => {
  try {
    if (v) sessionStorage.setItem(SESSION_KEY, '1');
    else sessionStorage.removeItem(SESSION_KEY);
  } catch { /* ignore */ }
};
