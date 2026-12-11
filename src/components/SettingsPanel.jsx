import React, { useRef, useState } from 'react';
import { downloadExport, parseImport, resetProgress } from '../lib/storage.js';

export default function SettingsPanel({ data, update, replaceData, onBack, onSignOut }) {
  const fileRef = useRef(null);
  const [pendingImport, setPendingImport] = useState(null);
  const [message, setMessage] = useState('');
  const [resetStep, setResetStep] = useState(0);

  async function onFile(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const res = parseImport(await file.text());
    if (!res.ok) {
      setPendingImport(null);
      setMessage(res.error);
    } else {
      setMessage('');
      setPendingImport(res.data);
    }
  }

  function confirmImport() {
    replaceData(pendingImport);
    setPendingImport(null);
    setMessage('Backup imported.');
  }

  function doReset() {
    update((d) => resetProgress(d));
    setResetStep(0);
    setMessage('Progress reset. Your profile and settings were kept.');
  }

  return (
    <main className="page narrow">
      <div className="page-head">
        <h1 className="app-title">Settings</h1>
        <button className="btn" onClick={onBack}>Back</button>
      </div>

      <section className="card" aria-labelledby="backup-title">
        <h2 id="backup-title" className="section-title">Backup</h2>
        <p className="muted">Data lives only in this browser. Export a backup before clearing browser data.</p>
        <div className="row-actions">
          <button className="btn btn-primary" onClick={() => downloadExport(data)}>Export data</button>
          <button className="btn" onClick={() => fileRef.current.click()}>Import data</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} aria-label="Import JSON file" />
        </div>
        {pendingImport && (
          <div className="confirm" role="alertdialog" aria-label="Confirm import">
            <p>Replace all current data with this backup? This cannot be undone.</p>
            <div className="row-actions">
              <button className="btn btn-danger" onClick={confirmImport}>Replace data</button>
              <button className="btn" onClick={() => setPendingImport(null)}>Cancel</button>
            </div>
          </div>
        )}
      </section>

      <section className="card" aria-labelledby="pref-title">
        <h2 id="pref-title" className="section-title">Preferences</h2>
        <label className="field">
          <span>Placement drive date (optional)</span>
          <input
            type="date" value={data.settings.driveDate}
            onChange={(e) => update((d) => ({ ...d, settings: { ...d.settings, driveDate: e.target.value } }))}
          />
        </label>
        <label className="radio">
          <input
            type="checkbox" checked={data.settings.darkMode}
            onChange={(e) => update((d) => ({ ...d, settings: { ...d.settings, darkMode: e.target.checked } }))}
          />
          <span>Dark mode</span>
        </label>
      </section>

      <section className="card" aria-labelledby="reset-title">
        <h2 id="reset-title" className="section-title">Reset progress</h2>
        <p className="muted">Clears ticks, skips, carries, notes, topics, revisions and the mock log. Keeps your profile and settings.</p>
        {resetStep === 0 && <button className="btn btn-danger" onClick={() => setResetStep(1)}>Reset progress</button>}
        {resetStep === 1 && (
          <div className="confirm" role="alertdialog" aria-label="Confirm reset">
            <p>Clear all progress and notes?</p>
            <div className="row-actions">
              <button className="btn btn-danger" onClick={() => setResetStep(2)}>Continue</button>
              <button className="btn" onClick={() => setResetStep(0)}>Cancel</button>
            </div>
          </div>
        )}
        {resetStep === 2 && (
          <div className="confirm" role="alertdialog" aria-label="Final confirmation">
            <p>Are you sure? This cannot be undone.</p>
            <div className="row-actions">
              <button className="btn btn-danger" onClick={doReset}>Yes, reset everything</button>
              <button className="btn" onClick={() => setResetStep(0)}>Cancel</button>
            </div>
          </div>
        )}
      </section>

      <section className="card" aria-labelledby="session-title">
        <h2 id="session-title" className="section-title">Session</h2>
        <p className="muted">Signing out keeps your data in this browser.</p>
        <button className="btn" onClick={onSignOut}>Sign out</button>
      </section>

      {message && <p className="status-msg" role="status">{message}</p>}
    </main>
  );
}
