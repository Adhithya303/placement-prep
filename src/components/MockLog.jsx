import React, { useState } from 'react';
import { formatShort } from '../lib/dates.js';

export const MOCK_TYPES = ['DSA OA', 'Aptitude', 'Core MCQ', 'Mock interview'];

// mode "latest": last 3 entries, read-only. mode "full": add form and all entries.
export default function MockLog({ data, update, today, mode = 'full', onMore }) {
  const [type, setType] = useState(MOCK_TYPES[0]);
  const [date, setDate] = useState(today);
  const [result, setResult] = useState('');
  const [note, setNote] = useState('');

  const sorted = [...data.mockLog].sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : a.date < b.date ? 1 : -1));
  const shown = mode === 'latest' ? sorted.slice(0, 3) : sorted;

  function add(e) {
    e.preventDefault();
    if (!result.trim()) return;
    const entry = {
      id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      date, type, result: result.trim(), note: note.trim(),
    };
    update((d) => ({ ...d, mockLog: [...d.mockLog, entry] }));
    setResult('');
    setNote('');
  }

  return (
    <section className="card mock-card" aria-labelledby="mock-title">
      <h2 id="mock-title" className="section-title">Mock and score log</h2>
      {mode === 'full' && (
        <form onSubmit={add} className="mock-form">
          <label className="field"><span>Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label className="field"><span>Type</span>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {MOCK_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="field"><span>Score or result</span>
            <input value={result} maxLength={80} onChange={(e) => setResult(e.target.value)} />
          </label>
          <label className="field"><span>Note ({note.length} / 300)</span>
            <textarea rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <button className="btn btn-primary" disabled={!result.trim() || !date}>Add entry</button>
        </form>
      )}
      {shown.length === 0 ? (
        <p className="muted">No mock results yet.</p>
      ) : (
        <ul className="list">
          {shown.map((m) => (
            <li key={m.id} className="row">
              <span className="row-title">
                {m.type}: {m.result} <span className="muted small">· {formatShort(m.date)}</span>
                {m.note && <span className="muted small"> · {m.note}</span>}
              </span>
              {mode === 'full' && (
                <button className="btn btn-small" aria-label={`Delete ${m.type} entry`}
                  onClick={() => update((d) => ({ ...d, mockLog: d.mockLog.filter((x) => x.id !== m.id) }))}>
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {mode === 'latest' && onMore && (
        <button className="toggle" onClick={onMore}>Open log in Weeks</button>
      )}
    </section>
  );
}
