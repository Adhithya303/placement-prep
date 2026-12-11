import React, { useEffect, useState } from 'react';
import {
  MAX_ATTEMPTS, clearFailures, createProfile, isValidPin, lockRemainingMs, registerFailure, verifyPin,
} from '../lib/auth.js';

const NOTICE = 'Data is stored only in this browser. The PIN is a personal lock, not real security.';

export default function Login({ profile, onCreate, onLogin }) {
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [lockMs, setLockMs] = useState(lockRemainingMs());

  useEffect(() => {
    if (lockMs <= 0) return undefined;
    const t = setInterval(() => setLockMs(lockRemainingMs()), 250);
    return () => clearInterval(t);
  }, [lockMs > 0]);

  const locked = lockMs > 0;
  const digits = (v) => v.replace(/\D/g, '').slice(0, 6);

  async function submitCreate(e) {
    e.preventDefault();
    if (!name.trim()) return setError('Enter your name.');
    if (!isValidPin(pin)) return setError('PIN must be 4 to 6 digits.');
    if (pin !== confirm) return setError('PINs do not match.');
    setBusy(true);
    try {
      onCreate(await createProfile(name, pin));
    } catch {
      setError('Could not create the profile in this browser.');
      setBusy(false);
    }
  }

  async function submitLogin(e) {
    e.preventDefault();
    if (locked) return;
    setBusy(true);
    const ok = isValidPin(pin) && (await verifyPin(profile, pin));
    setBusy(false);
    if (ok) {
      clearFailures();
      onLogin();
      return;
    }
    const left = registerFailure();
    setPin('');
    if (left === 0) {
      setLockMs(lockRemainingMs());
      setError('');
    } else {
      setError(`Wrong PIN. ${left} ${left === 1 ? 'attempt' : 'attempts'} left.`);
    }
  }

  return (
    <main className="login-wrap">
      <section className="card login-card" aria-labelledby="login-title">
        <h1 id="login-title" className="app-title">Bootcamp Tracker</h1>
        {!profile ? (
          <form onSubmit={submitCreate} noValidate>
            <h2 className="section-title">Create your profile</h2>
            <label className="field">
              <span>Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" maxLength={40} />
            </label>
            <label className="field">
              <span>PIN (4 to 6 digits)</span>
              <input type="password" inputMode="numeric" autoComplete="new-password" value={pin} onChange={(e) => setPin(digits(e.target.value))} />
            </label>
            <label className="field">
              <span>Confirm PIN</span>
              <input type="password" inputMode="numeric" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(digits(e.target.value))} />
            </label>
            {error && <p className="error" role="alert">{error}</p>}
            <button className="btn btn-primary btn-block" disabled={busy}>Create profile</button>
          </form>
        ) : (
          <form onSubmit={submitLogin} noValidate>
            <h2 className="section-title">Welcome back, {profile.name}</h2>
            <label className="field">
              <span>PIN</span>
              <input
                type="password" inputMode="numeric" autoComplete="current-password" autoFocus
                value={pin} disabled={locked || busy} onChange={(e) => setPin(digits(e.target.value))}
              />
            </label>
            {locked && (
              <p className="error" role="alert">Too many attempts. Try again in {Math.ceil(lockMs / 1000)}s.</p>
            )}
            {!locked && error && <p className="error" role="alert">{error}</p>}
            <button className="btn btn-primary btn-block" disabled={locked || busy}>Log in</button>
            <p className="muted small">{MAX_ATTEMPTS} wrong attempts lock input for 30 seconds.</p>
          </form>
        )}
        <p className="muted small notice">{NOTICE}</p>
      </section>
    </main>
  );
}
