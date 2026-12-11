import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DayBody, STATUS_LABEL } from './DayDetail.jsx';
import { plan } from '../lib/plan.js';
import { allEntries, describe, dayStatus, isStudy } from '../lib/weeks.js';
import { formatShort } from '../lib/dates.js';

const has = (s, q) => String(s || '').toLowerCase().includes(q);

function buildResults(q) {
  const out = [];
  for (const e of allEntries()) {
    const info = describe(e);
    if (isStudy(e)) {
      for (const c of e.core) if (has(c.title, q) || has(c.num, q)) out.push({ key: c.id, date: e.date, text: c.title, kind: `Core, ${info.label}` });
      for (const s of e.stretch) if (has(s.title, q) || has(s.num, q)) out.push({ key: s.id, date: e.date, text: s.title, kind: `Stretch, ${info.label}` });
    }
    for (const t of [info.subject, info.dbms, info.apt]) {
      if (t && has(t, q)) out.push({ key: `${e.date}-${t}`, date: e.date, text: t, kind: `Topic, ${info.label}` });
    }
  }
  for (const w of plan.pools) {
    for (const p of w.problems) {
      if (has(p.title, q) || has(p.num, q)) out.push({ key: p.id, date: w.from, text: p.title, kind: `Pool week ${w.week}` });
    }
  }
  return out;
}

export default function PlanView({ nav, done, today, update, onOpenDay, focusSearch, onSearchFocused }) {
  const [phase, setPhase] = useState('');
  const [status, setStatus] = useState('');
  const [kw, setKw] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(() => new Set());
  const [jump, setJump] = useState(null);
  const searchRef = useRef(null);

  useEffect(() => {
    if (focusSearch && searchRef.current) {
      searchRef.current.focus();
      onSearchFocused();
    }
  }, [focusSearch]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!jump) return;
    const el = document.getElementById(`plan-row-${jump}`);
    if (el) el.scrollIntoView({ block: 'start' });
    setJump(null);
  }, [jump, phase, status, kw]);

  const total = allEntries().length;
  const entries = useMemo(() => {
    const k = kw.trim().toLowerCase();
    return allEntries().filter((e) => {
      const info = describe(e);
      if (phase && info.phase.id !== phase) return false;
      if (status && dayStatus(e, done, today) !== status) return false;
      if (k && ![info.subject, info.dbms, info.apt].some((t) => has(t, k))) return false;
      return true;
    });
  }, [phase, status, kw, done, today]);

  const query = q.trim().toLowerCase();
  const results = useMemo(() => (query ? buildResults(query) : []), [query]);

  const toggle = (date) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(date)) n.delete(date); else n.add(date);
      return n;
    });

  function goTo(date) {
    setPhase(''); setStatus(''); setKw('');
    setOpen((s) => new Set(s).add(date));
    setJump(date);
  }

  return (
    <div className="page">
      <header className="header">
        <h1 className="app-title">Plan</h1>
        {nav}
      </header>

      <section className="card" aria-label="Search and filters">
        <label className="field">
          <span>Search problems and topics (press / to focus)</span>
          <input id="plan-search" ref={searchRef} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Two Sum, polymorphism, 283" />
        </label>
        {query && (
          results.length === 0 ? <p className="muted">No matches.</p> : (
            <ul className="list results" aria-label="Search results">
              {results.slice(0, 30).map((r) => (
                <li key={r.key} className="row">
                  <button className="link-btn" onClick={() => goTo(r.date)}>{r.text}</button>
                  <span className="muted small">{r.kind} · {formatShort(r.date)}</span>
                </li>
              ))}
              {results.length > 30 && <li className="muted small">{results.length - 30} more. Refine the search.</li>}
            </ul>
          )
        )}
        <div className="filters">
          <label className="field"><span>Phase</span>
            <select value={phase} onChange={(e) => setPhase(e.target.value)}>
              <option value="">All phases</option>
              {plan.phases.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label className="field"><span>Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All</option>
              {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <label className="field"><span>Topic keyword</span>
            <input value={kw} onChange={(e) => setKw(e.target.value)} />
          </label>
        </div>
        <p className="muted small">Showing {entries.length} of {total} entries.</p>
      </section>

      <ul className="list plan-list">
        {entries.map((e) => {
          const info = describe(e);
          const st = dayStatus(e, done, today);
          const isOpen = open.has(e.date);
          return (
            <li key={e.date} id={`plan-row-${e.date}`} className="card plan-row">
              <div className="plan-head">
                <button className="plan-toggle" aria-expanded={isOpen} aria-controls={`plan-body-${e.date}`} onClick={() => toggle(e.date)}>
                  <span className="plan-title">{info.label} · {formatShort(e.date)} <span className={`tag${st === 'done' ? ' tag-accent' : ''}`}>{STATUS_LABEL[st]}</span></span>
                  <span className="muted small">{info.phase.name}</span>
                  <span className="small">{info.subjectLabel}: {info.subject}</span>
                  {info.dbms && <span className="small">DBMS/CN: {info.dbms}</span>}
                  {info.apt && <span className="small">Aptitude: {info.apt}</span>}
                </button>
                <button className="btn btn-small" onClick={() => onOpenDay(e.date)}>Details</button>
              </div>
              {isOpen && (
                <div id={`plan-body-${e.date}`}>
                  <DayBody entry={e} done={done} today={today} update={update} interactive={false} />
                </div>
              )}
            </li>
          );
        })}
        {entries.length === 0 && <li className="muted">No days match.</li>}
      </ul>
    </div>
  );
}
